const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { success, error } = require("../../../shared/utils/response");
const { getUserId } = require("../../../shared/utils/auth");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("cart-service");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event); // In production, read from Cognito JWT claims
    if (!userId) return error(401, "Missing user ID");

    const result = await docClient.send(
      new QueryCommand({
        TableName: process.env.CART_TABLE,
        KeyConditionExpression: "userId = :uid",
        ExpressionAttributeValues: { ":uid": userId },
      }),
    );

    return success(200, result.Items || []);
  } catch (err) {
    logger.error("getCart error", err, event, { status: 500 });
    return error(500, "Failed to fetch cart");
  }
};
