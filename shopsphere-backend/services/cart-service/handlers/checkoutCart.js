const { QueryCommand, BatchWriteCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { publishEvent } = require("../../../shared/clients/eventBridgeClient");
const { getUserId } = require("../../../shared/utils/auth");
const { success, error } = require("../../../shared/utils/response");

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

    // 1. Publish checkout event to EventBridge
    await publishEvent("shopsphere.cart", "CheckoutCompleted", {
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

    return success(202, { message: "Checkout initiated", totalAmount });
  } catch (err) {
    console.error("checkoutCart error:", err);
    return error(500, "Checkout failed");
  }
};