const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { sendSQSMessage } = require("../../../shared/clients/sqsClient");
const { success, error } = require("../../../shared/utils/response");
const {
  parseBody,
  validateRequiredFields,
} = require("../../../shared/utils/validator");
const { getUserId } = require("../../../shared/utils/auth");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Missing user ID");

    const body = parseBody(event);
    const validationError = validateRequiredFields(body, [
      "productId",
      "title",
      "price",
      "quantity",
    ]);
    if (validationError) return error(400, validationError);

    const cartItem = {
      userId,
      productId: body.productId,
      title: body.title,
      price: Number(body.price),
      quantity: Number(body.quantity),
      expiresAt: Math.floor(Date.now() / 1000) + 15 * 60, // 15-minute hold (DynamoDB TTL)
    };

    await docClient.send(
      new PutCommand({ TableName: process.env.CART_TABLE, Item: cartItem }),
    );

    // Notify Catalog Service asynchronously via SQS to reserve stock
    await sendSQSMessage(process.env.INVENTORY_SQS_URL, {
      productId: body.productId,
      quantity: body.quantity,
      action: "RESERVE",
    });

    return success(201, cartItem);
  } catch (err) {
    console.error("addToCart error:", err);
    return error(500, "Failed to add item to cart");
  }
};
