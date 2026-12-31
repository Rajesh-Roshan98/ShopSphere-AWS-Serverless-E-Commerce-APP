const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { success, error } = require("../../../shared/utils/response");
const { parseBody, validateRequiredFields } = require("../../../shared/utils/validator");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("catalog-service");

exports.handler = async (event) => {
  try {
    let body;
    try {
      body = parseBody(event);
    } catch {
      return error(400, "Invalid JSON payload");
    }

    const validationError = validateRequiredFields(body, [
      "title",
      "brand",
      "price",
      "stock",
    ]);
    if (validationError) return error(400, validationError);

    const price = Number(body.price);
    const stock = Number(body.stock);
    if (!Number.isFinite(price) || price <= 0) {
      return error(400, "Price must be a positive number");
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return error(400, "Stock must be a non-negative integer");
    }

    const newProduct = {
      productId: `prod-${uuidv4()}`,
      title: body.title,
      brand: body.brand,
      category: body.category || "General",
      description: body.description || "",
      price,
      stock,
      imageUrl: body.imageUrl || "",
      createdAt: new Date().toISOString(),
    };

    await docClient.send(
      new PutCommand({
        TableName: process.env.PRODUCTS_TABLE,
        Item: newProduct,
      })
    );

    return success(201, newProduct);
  } catch (err) {
    logger.error("createProduct error", err, event, { status: 500 });
    return error(500, "Failed to create product");
  }
};