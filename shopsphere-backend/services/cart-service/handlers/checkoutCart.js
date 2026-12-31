const { QueryCommand, BatchWriteCommand } = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { publishEvent } = require("../../../shared/clients/eventBridgeClient");
const { getUserId } = require("../../../shared/utils/auth");
const { success, error } = require("../../../shared/utils/response");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("cart-service");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Unauthorized");

    const cartResult = await docClient.send(
      new QueryCommand({
        TableName: process.env.CART_TABLE,
        KeyConditionExpression: "userId = :uid",
        ExpressionAttributeValues: { ":uid": userId },
      })
    );

    const items = cartResult.Items || [];
    if (items.length === 0) return error(400, "Cart is empty");

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const idempotencyKey =
      event.headers?.["idempotency-key"] ||
      event.headers?.["Idempotency-Key"] ||
      uuidv4();

    // 1. Publish checkout event to EventBridge with idempotencyKey
    await publishEvent("shopsphere.cart", "CheckoutCompleted", {
      idempotencyKey,
      userId,
      items,
      totalAmount,
      checkedOutAt: new Date().toISOString(),
    });

    // 2. Clear user's cart in DynamoDB (single clean batch delete)
    const deleteRequests = items.map((item) => ({
      DeleteRequest: { Key: { userId, productId: item.productId } },
    }));

    await docClient.send(
      new BatchWriteCommand({
        RequestItems: { [process.env.CART_TABLE]: deleteRequests },
      })
    );

    return success(202, { message: "Checkout initiated", idempotencyKey, totalAmount });
  } catch (err) {
    logger.error("checkoutCart error", err, event, { status: 500 });
    return error(500, "Checkout failed");
  }
};