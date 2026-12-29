const { handler: getCart } = require("./getCart");
const { handler: addToCart } = require("./addToCart");
const { handler: updateCart } = require("./updateCart");
const { handler: removeFromCart } = require("./removeFromCart");
const { error } = require("../../../shared/utils/response");

exports.handler = async (event, context) => {
  const method = event.requestContext?.http?.method;
  const path = event.rawPath || event.requestContext?.http?.path || "";

  if (method === "GET" && path === "/cart") {
    return getCart(event, context);
  }
  if (method === "POST" && path === "/cart") {
    return addToCart(event, context);
  }
  if (method === "PUT" && path.startsWith("/cart/")) {
    return updateCart(event, context);
  }
  if (method === "DELETE" && path.startsWith("/cart/")) {
    return removeFromCart(event, context);
  }

  return error(404, `Route not found: ${method} ${path}`);
};