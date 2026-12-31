const { handler: getProducts } = require("./getProducts");
const { handler: getProductById } = require("./getProductById");
const { handler: createProduct } = require("./createProduct");
const { handler: searchProducts } = require("./searchProducts");
const { success, error } = require("../../../shared/utils/response");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("catalog-service");

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const CORS_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "Content-Type,Authorization,x-user-id,Idempotency-Key",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
};

const normalizeEvent = (event) => {
  const method = (
    event.requestContext?.http?.method ||
    event.httpMethod ||
    ""
  ).toUpperCase();

  let rawPath =
    event.rawPath || event.path || event.requestContext?.http?.path || "/";

  // Strip API Gateway stage prefix if present (e.g., /dev/products -> /products)
  const stage = event.requestContext?.stage;
  if (stage && stage !== "$default" && rawPath.startsWith(`/${stage}/`)) {
    rawPath = rawPath.slice(stage.length + 1);
  } else if (stage && stage !== "$default" && rawPath === `/${stage}`) {
    rawPath = "/";
  }

  // Remove trailing slashes except for root "/"
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : rawPath;

  const requestId =
    event.requestContext?.requestId ||
    event.headers?.["x-request-id"] ||
    event.headers?.["X-Request-Id"] ||
    "unknown";

  return { method, path, requestId };
};

const withHeaders = (response, extraHeaders) => ({
  ...response,
  headers: { ...(response?.headers || {}), ...extraHeaders },
});

const methodNotAllowed = (allowedMethods) => {
  const allow = allowedMethods.join(", ");
  return withHeaders(error(405, `Method not allowed. Allowed: ${allow}`), {
    Allow: allow,
  });
};

exports.handler = async (event = {}, context) => {
  const { method, path, requestId } = normalizeEvent(event);

  try {
    if (method === "OPTIONS") {
      return {
        statusCode: 204,
        headers: CORS_HEADERS,
        body: "",
      };
    }

    // 1. Static routes first
    if (path === "/health") {
      if (method === "GET") {
        return success(200, {
          status: "ok",
          service: "catalog-service",
          timestamp: new Date().toISOString(),
        });
      }
      return methodNotAllowed(["GET", "OPTIONS"]);
    }

    if (path === "/products") {
      if (method === "GET") return await getProducts(event, context);
      if (method === "POST") return await createProduct(event, context);
      return methodNotAllowed(["GET", "POST", "OPTIONS"]);
    }

    if (path === "/products/search") {
      if (method === "GET") return await searchProducts(event, context);
      return methodNotAllowed(["GET", "OPTIONS"]);
    }

    // 2. Parameterized routes after static routes
    const productByIdMatch = path.match(/^\/products\/([^/]+)$/);
    if (productByIdMatch) {
      if (method === "GET") {
        const id = decodeURIComponent(productByIdMatch[1]);
        const normalizedEvent = {
          ...event,
          pathParameters: { ...(event.pathParameters || {}), id },
        };
        return await getProductById(normalizedEvent, context);
      }
      return methodNotAllowed(["GET", "OPTIONS"]);
    }

    return error(404, `Route not found: ${method} ${path}`);
  } catch (err) {
    logger.error("Unhandled router error", err, event, { status: 500 });
    return error(500, "Internal server error");
  }
};
