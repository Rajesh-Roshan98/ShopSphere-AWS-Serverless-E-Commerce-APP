// shared/clients/sqsClient.js
const { SQSClient, SendMessageCommand } = require("@aws-sdk/client-sqs");

const sqs = new SQSClient({ region: process.env.AWS_REGION || "us-east-1" });

const sendSQSMessage = async (queueUrl, payload) => {
  const command = new SendMessageCommand({
    QueueUrl: queueUrl,
    MessageBody: JSON.stringify(payload),
  });
  return sqs.send(command);
};

module.exports = { sendSQSMessage };
