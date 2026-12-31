const { DeleteCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { sendSQSMessage } = require("../../../shared/clients/sqsClient");
const { success, error } = require("../../../shared/utils/response");
const { getUserId } = require("../../../shared/utils/auth");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("cart-service");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    const { itemId: productId } = event.pathParameters || {};
    if (!userId || !productId)
      return error(400, "User ID and Product ID are required");

    const deleted = await docClient.send(
      new DeleteCommand({
        TableName: process.env.CART_TABLE,
        Key: { userId, productId },
        ReturnValues: "ALL_OLD",
      }),
    );

    if (deleted.Attributes) {
      await sendSQSMessage(process.env.INVENTORY_SQS_URL, {
        productId,
        quantity: deleted.Attributes.quantity,
        action: "RELEASE",
      });
    }

    return success(200, { message: "Item removed from cart" });
  } catch (err) {
    logger.error("removeFromCart error", err, event, { status: 500 });
    return error(500, "Failed to remove item");
  }
};
