const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { sendSQSMessage } = require("../../../shared/clients/sqsClient");
const { success, error } = require("../../../shared/utils/response");
const {
  parseBody,
  validateRequiredFields,
} = require("../../../shared/utils/validator");
const { getUserId } = require("../../../shared/utils/auth");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("cart-service");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Missing user ID");

    let body;
    try {
      body = parseBody(event);
    } catch {
      return error(400, "Invalid JSON payload");
    }

    const validationError = validateRequiredFields(body, [
      "productId",
      "title",
      "price",
      "quantity",
    ]);
    if (validationError) return error(400, validationError);

    const price = Number(body.price);
    const quantity = Number(body.quantity);
    if (!Number.isFinite(price) || price <= 0) {
      return error(400, "Price must be a positive number");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return error(400, "Quantity must be a positive integer");
    }

    const expiresAt = Math.floor(Date.now() / 1000) + 15 * 60; // 15-minute hold (DynamoDB TTL)

    // Increment quantity if item already exists in cart instead of overwriting
    const result = await docClient.send(
      new UpdateCommand({
        TableName: process.env.CART_TABLE,
        Key: { userId, productId: body.productId },
        UpdateExpression:
          "SET title = :title, price = :price, imageUrl = :img, expiresAt = :exp ADD quantity :qty",
        ExpressionAttributeValues: {
          ":title": body.title,
          ":price": price,
          ":img": body.imageUrl || "",
          ":exp": expiresAt,
          ":qty": quantity,
        },
        ReturnValues: "ALL_NEW",
      }),
    );

    // Notify Catalog Service asynchronously via SQS to reserve the added delta
    await sendSQSMessage(process.env.INVENTORY_SQS_URL, {
      productId: body.productId,
      quantity,
      action: "RESERVE",
    });

    return success(201, result.Attributes);
  } catch (err) {
    logger.error("addToCart error", err, event, { status: 500 });
    return error(500, "Failed to add item to cart");
  }
};
