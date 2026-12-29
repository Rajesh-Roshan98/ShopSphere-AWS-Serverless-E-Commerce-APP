const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { success, error } = require("../../../shared/utils/response");
const { parseBody, validateRequiredFields } = require("../../../shared/utils/validator");

exports.handler = async (event) => {
  try {
    const body = parseBody(event);
    const validationError = validateRequiredFields(body, [
      "title",
      "brand",
      "price",
      "stock",
    ]);
    if (validationError) return error(400, validationError);

    const newProduct = {
      productId: `prod-${uuidv4()}`,
      title: body.title,
      brand: body.brand,
      category: body.category || "General",
      description: body.description || "",
      price: Number(body.price),
      stock: Number(body.stock),
      imageUrl: body.imageUrl || "",
      createdAt: new Date().toISOString(),
    };

    await docClient.send(
      new PutCommand({
        TableName: process.env.PRODUCTS_TABLE,
        Item: newProduct,
      })
    );

    return success(201, newProduct);
  } catch (err) {
    console.error("createProduct error:", err);
    return error(500, err.message || "Failed to create product");
  }
};