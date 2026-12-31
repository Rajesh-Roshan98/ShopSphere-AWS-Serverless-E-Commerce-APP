const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("catalog-service");

exports.handler = async (event) => {
  const batchItemFailures = [];

  for (const record of event.Records) {
    try {
      const { productId, quantity, action } = JSON.parse(record.body);
      const delta = action === "RESERVE" ? -Number(quantity) : Number(quantity);

      await docClient.send(
        new UpdateCommand({
          TableName: process.env.PRODUCTS_TABLE,
          Key: { productId },
          UpdateExpression: "SET stock = stock + :delta",
          ConditionExpression: action === "RESERVE" ? "stock >= :qty" : undefined,
          ExpressionAttributeValues: {
            ":delta": delta,
            ...(action === "RESERVE" && { ":qty": Number(quantity) }),
          },
        })
      );
    } catch (err) {
      logger.error("Failed SQS inventory message", err, {}, { messageId: record.messageId });
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }

  return { batchItemFailures };
};