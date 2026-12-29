const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");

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
      console.error(`Failed SQS message ${record.messageId}:`, err);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }

  return { batchItemFailures };
};