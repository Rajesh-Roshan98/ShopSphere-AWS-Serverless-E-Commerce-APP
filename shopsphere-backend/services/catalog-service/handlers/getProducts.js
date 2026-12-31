const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { success, error } = require("../../../shared/utils/response");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("catalog-service");

exports.handler = async (event = {}) => {
  try {
    const result = await docClient.send(
      new ScanCommand({ TableName: process.env.PRODUCTS_TABLE })
    );
    return success(200, result.Items || []);
  } catch (err) {
    logger.error("getProducts error", err, event, { status: 500 });
    return error(500, "Failed to fetch products");
  }
};