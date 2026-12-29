const { GetCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { success, error } = require("../../../shared/utils/response");

exports.handler = async (event) => {
  try {
    const { id } = event.pathParameters || {};
    if (!id) return error(400, "Product ID is required");

    const result = await docClient.send(
      new GetCommand({
        TableName: process.env.PRODUCTS_TABLE,
        Key: { productId: id },
      })
    );

    if (!result.Item) return error(404, "Product not found");
    return success(200, result.Item);
  } catch (err) {
    console.error("getProductById error:", err);
    return error(500, "Failed to fetch product details");
  }
};