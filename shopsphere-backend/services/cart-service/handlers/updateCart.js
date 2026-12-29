const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { getUserId } = require("../../../shared/utils/auth");
const { success, error } = require("../../../shared/utils/response");
const { parseBody, validateRequiredFields } = require("../../../shared/utils/validator");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Unauthorized");

    const body = parseBody(event);
    const validationError = validateRequiredFields(body, ["productId", "quantity"]);
    if (validationError) return error(400, validationError);

    const quantity = Number(body.quantity);
    if (quantity < 1 || quantity > 10) {
      return error(400, "Quantity must be between 1 and 10");
    }

    const result = await docClient.send(
      new UpdateCommand({
        TableName: process.env.CART_TABLE,
        Key: { userId, productId: body.productId },
        UpdateExpression: "SET quantity = :qty, expiresAt = :exp",
        ExpressionAttributeValues: {
          ":qty": quantity,
          ":exp": Math.floor(Date.now() / 1000) + 15 * 60,
        },
        ReturnValues: "ALL_NEW",
      })
    );

    return success(200, result.Attributes);
  } catch (err) {
    console.error("updateCart error:", err);
    return error(500, "Failed to update cart quantity");
  }
};