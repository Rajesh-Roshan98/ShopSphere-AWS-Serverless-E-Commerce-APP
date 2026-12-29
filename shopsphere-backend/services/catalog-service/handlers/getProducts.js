const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { success, error } = require("../../../shared/utils/response");

exports.handler = async () => {
  try {
    const result = await docClient.send(
      new ScanCommand({ TableName: process.env.PRODUCTS_TABLE })
    );
    return success(200, result.Items || []);
  } catch (err) {
    console.error("getProducts error:", err);
    return error(500, "Failed to fetch products");
  }
};