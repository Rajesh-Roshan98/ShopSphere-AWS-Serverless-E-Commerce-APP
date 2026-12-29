"use strict";

const fs = require("fs");
const path = require("path");

// Load .env before importing dynamoClient so AWS_REGION is set at client init time.
// Wrapped safely because dotenv is a devDependency and may not be installed in prod.
const envPath = path.resolve(__dirname, "../.env");
try {
  if (fs.existsSync(envPath)) {
    require("dotenv").config({ path: envPath });
  }
} catch (err) {
  if (err.code !== "MODULE_NOT_FOUND") throw err;
}

const { BatchWriteCommand, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../shared/clients/dynamoClient");

const BATCH_SIZE = 25; // DynamoDB BatchWriteItem hard limit
const MAX_ITEM_BYTES = 390 * 1024; // Safety buffer below DynamoDB's 400 KB item limit
const MAX_RETRIES = 5;
const BASE_BACKOFF_MS = 200;
const MAX_BACKOFF_MS = 5000;

const RETRYABLE_ERRORS = new Set([
  "ProvisionedThroughputExceededException",
  "ThrottlingException",
  "RequestLimitExceeded",
  "InternalServerError",
  "ServiceUnavailable",
]);

let interrupted = false;
process.on("SIGINT", () => {
  interrupted = true;
  console.warn("\nInterrupt received — stopping after the current request...");
});

function parseArgs(argv) {
  const options = {
    file: path.resolve(__dirname, "products.json"),
    table: process.env.PRODUCTS_TABLE || "",
    dryRun: false,
    skipExisting: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--skip-existing") {
      options.skipExisting = true;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg.startsWith("--file=")) {
      options.file = path.resolve(process.cwd(), arg.slice("--file=".length));
    } else if (arg === "--file") {
      if (!argv[i + 1]) throw new Error("Missing path after --file");
      options.file = path.resolve(process.cwd(), argv[++i]);
    } else if (arg.startsWith("--table=")) {
      options.table = arg.slice("--table=".length).trim();
    } else if (arg === "--table") {
      if (!argv[i + 1]) throw new Error("Missing table name after --table");
      options.table = argv[++i].trim();
    } else {
      throw new Error(`Unknown flag: ${arg} (run with --help for usage)`);
    }
  }

  return options;
}

function printHelp() {
  console.log(`
Usage: node seed/seedProducts.js [options]

Options:
  --file <path>      Path to JSON seed file (default: seed/products.json)
  --table <name>     DynamoDB table name (default: PRODUCTS_TABLE env var)
  --skip-existing    Insert only new productIds (preserves live stock & data)
  --dry-run          Validate JSON and print plan without writing to AWS
  -h, --help         Show this help message
`.trim());
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffDelay(attempt) {
  const exp = Math.min(BASE_BACKOFF_MS * 2 ** attempt, MAX_BACKOFF_MS);
  const jitter = Math.floor(Math.random() * 150);
  return exp + jitter;
}

function toFiniteNumber(value) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    typeof value === "boolean"
  ) {
    return NaN;
  }
  return Number(value);
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function loadAndValidateProducts(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Seed file not found: ${filePath}`);
  }

  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    throw new Error(`Invalid JSON in ${filePath}: ${err.message}`);
  }

  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error(`Seed file must contain a non-empty JSON array: ${filePath}`);
  }

  const now = new Date().toISOString();
  const seenIds = new Set();
  const errors = [];
  const normalized = [];

  raw.forEach((item, index) => {
    const label = `Item [${index}]`;

    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${label}: must be a JSON object`);
      return;
    }

    const productId = typeof item.productId === "string" ? item.productId.trim() : "";
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const brand = typeof item.brand === "string" ? item.brand.trim() : "";
    const category =
      typeof item.category === "string" && item.category.trim()
        ? item.category.trim()
        : "General";
    const description =
      typeof item.description === "string" ? item.description.trim() : "";
    const imageUrl =
      typeof item.imageUrl === "string" ? item.imageUrl.trim() : "";
    const price = toFiniteNumber(item.price);
    const stock = toFiniteNumber(item.stock);

    if (!productId) errors.push(`${label}: missing or invalid 'productId'`);
    if (productId && seenIds.has(productId)) {
      errors.push(`${label}: duplicate productId '${productId}'`);
    }
    if (!title) errors.push(`${label} (${productId || "no-id"}): missing 'title'`);
    if (!brand) errors.push(`${label} (${productId || "no-id"}): missing 'brand'`);
    if (!Number.isFinite(price) || price < 0) {
      errors.push(`${label} (${productId || "no-id"}): 'price' must be a number >= 0`);
    }
    if (!Number.isInteger(stock) || stock < 0) {
      errors.push(`${label} (${productId || "no-id"}): 'stock' must be an integer >= 0`);
    }
    if (imageUrl && !isValidHttpUrl(imageUrl)) {
      errors.push(
        `${label} (${productId || "no-id"}): 'imageUrl' must be a valid http(s) URL`
      );
    }

    if (productId) seenIds.add(productId);

    const record = {
      productId,
      title,
      brand,
      category,
      description,
      price,
      stock,
      imageUrl,
      createdAt:
        typeof item.createdAt === "string" && item.createdAt.trim()
          ? item.createdAt.trim()
          : now,
    };

    const bytes = Buffer.byteLength(JSON.stringify(record), "utf8");
    if (bytes > MAX_ITEM_BYTES) {
      errors.push(
        `${label} (${productId || "no-id"}): item size (${bytes} bytes) exceeds safe limit`
      );
    }

    normalized.push(record);
  });

  if (errors.length > 0) {
    throw new Error(`Validation failed:\n  - ${errors.join("\n  - ")}`);
  }

  return normalized;
}

function chunkArray(items, size) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

async function writeBatchWithRetry(tableName, items, batchLabel) {
  let pending = items.map((item) => ({ PutRequest: { Item: item } }));

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await docClient.send(
        new BatchWriteCommand({
          RequestItems: { [tableName]: pending },
        })
      );

      const unprocessed = response.UnprocessedItems?.[tableName] || [];
      if (unprocessed.length === 0) {
        return items.length;
      }

      if (attempt === MAX_RETRIES) {
        throw new Error(
          `${batchLabel}: ${unprocessed.length} item(s) remained unprocessed after ${MAX_RETRIES} retries`
        );
      }

      const waitMs = backoffDelay(attempt);
      console.warn(
        `${batchLabel}: ${unprocessed.length} unprocessed item(s), retrying in ${waitMs}ms...`
      );
      pending = unprocessed;
      await sleep(waitMs);
    } catch (err) {
      const isRetryable = RETRYABLE_ERRORS.has(err?.name);
      if (!isRetryable || attempt === MAX_RETRIES) {
        throw err;
      }

      const waitMs = backoffDelay(attempt);
      console.warn(
        `${batchLabel}: transient error (${err.name}), retrying in ${waitMs}ms...`
      );
      await sleep(waitMs);
    }
  }

  return 0;
}

async function putIfNotExistsWithRetry(tableName, item) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await docClient.send(
        new PutCommand({
          TableName: tableName,
          Item: item,
          ConditionExpression: "attribute_not_exists(productId)",
        })
      );
      return "inserted";
    } catch (err) {
      if (err?.name === "ConditionalCheckFailedException") {
        return "skipped";
      }

      const isRetryable = RETRYABLE_ERRORS.has(err?.name);
      if (!isRetryable || attempt === MAX_RETRIES) {
        throw err;
      }

      const waitMs = backoffDelay(attempt);
      console.warn(
        `${item.productId}: transient error (${err.name}), retrying in ${waitMs}ms...`
      );
      await sleep(waitMs);
    }
  }

  return "skipped";
}

function formatErrorHint(err, tableName) {
  switch (err?.name) {
    case "ResourceNotFoundException":
      return `Table '${tableName}' was not found in region '${process.env.AWS_REGION || "us-east-1"}'. Create it first or check --table / PRODUCTS_TABLE.`;
    case "UnrecognizedClientException":
    case "ExpiredTokenException":
    case "CredentialsProviderError":
      return "AWS credentials are missing, expired, or invalid. Check %USERPROFILE%\\.aws\\credentials and run 'aws sts get-caller-identity'.";
    case "AccessDeniedException":
      return `IAM identity lacks permission to write to '${tableName}'. Ensure dynamodb:BatchWriteItem (and dynamodb:PutItem for --skip-existing) is allowed.`;
    default:
      return null;
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const startMs = Date.now();
  const region = process.env.AWS_REGION || "us-east-1";

  console.log(`Loading seed file: ${options.file}`);
  const products = loadAndValidateProducts(options.file);
  console.log(`Validated ${products.length} product(s).`);

  if (options.dryRun) {
    console.log(
      `[DRY RUN] Target table: ${options.table || "(not set)"} | Region: ${region} | Mode: ${
        options.skipExisting ? "skip-existing" : "upsert (BatchWriteItem)"
      }`
    );
    products.forEach((p) => {
      console.log(
        `  - ${p.productId} | ${p.title} | ${p.brand} | ${p.category} | INR ${p.price} | stock=${p.stock}`
      );
    });
    console.log("[DRY RUN] No writes sent to DynamoDB.");
    return;
  }

  if (!options.table) {
    throw new Error(
      "PRODUCTS_TABLE is not set. Define PRODUCTS_TABLE in .env or pass --table <name>."
    );
  }

  console.log(
    `Seeding table '${options.table}' in '${region}' (${
      options.skipExisting ? "skip-existing mode" : "upsert mode"
    })...`
  );

  let written = 0;
  let skipped = 0;

  try {
    if (options.skipExisting) {
      // Sequential conditional writes avoid overwriting live stock counts and burst throttling.
      for (const product of products) {
        if (interrupted) break;
        const outcome = await putIfNotExistsWithRetry(options.table, product);
        if (outcome === "inserted") {
          written += 1;
          console.log(`  + Inserted ${product.productId}`);
        } else {
          skipped += 1;
          console.log(`  = Skipped ${product.productId} (already exists)`);
        }
      }
    } else {
      const chunks = chunkArray(products, BATCH_SIZE);
      for (let i = 0; i < chunks.length; i += 1) {
        if (interrupted) break;
        const batchLabel = `Batch ${i + 1}/${chunks.length}`;
        const count = await writeBatchWithRetry(options.table, chunks[i], batchLabel);
        written += count;
        console.log(`  ✓ ${batchLabel}: wrote ${count} item(s)`);
      }
    }
  } catch (err) {
    const hint = formatErrorHint(err, options.table);
    console.error(`Seed failed: ${err.name || "Error"}: ${err.message}`);
    if (hint) console.error(`Hint: ${hint}`);
    process.exitCode = 1;
    return;
  }

  const elapsed = ((Date.now() - startMs) / 1000).toFixed(2);
  if (interrupted) {
    console.warn(
      `Aborted by user after ${elapsed}s (written: ${written}, skipped: ${skipped}).`
    );
    process.exitCode = 130;
    return;
  }

  console.log(
    `Done in ${elapsed}s — written: ${written}, skipped: ${skipped}, total validated: ${products.length}.`
  );
}

main().catch((err) => {
  console.error(`Seed error: ${err.message}`);
  process.exitCode = 1;
});