// shared/clients/eventBridgeClient.js
const { EventBridgeClient, PutEventsCommand } = require("@aws-sdk/client-eventbridge");

const eb = new EventBridgeClient({ region: process.env.AWS_REGION || "us-east-1" });

const publishEvent = async (source, detailType, detail) => {
  const command = new PutEventsCommand({
    Entries: [
      {
        EventBusName: process.env.EVENT_BUS_NAME || "default",
        Source: source,
        DetailType: detailType,
        Detail: JSON.stringify(detail),
      },
    ],
  });
  return eb.send(command);
};

module.exports = { publishEvent };