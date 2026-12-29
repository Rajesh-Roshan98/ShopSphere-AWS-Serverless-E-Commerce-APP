require("dotenv").config();
const express = require("express");
const cors = require("cors");

// Catalog handlers
const getProducts = require("./services/catalog-service/handlers/getProducts");
const getProductById = require("./services/catalog-service/handlers/getProductById");
const createProduct = require("./services/catalog-service/handlers/createProduct");
const searchProducts = require("./services/catalog-service/handlers/searchProducts");

// Cart handlers
const getCart = require("./services/cart-service/handlers/getCart");
const addToCart = require("./services/cart-service/handlers/addToCart");
const updateCart = require("./services/cart-service/handlers/updateCart");
const removeFromCart = require("./services/cart-service/handlers/removeFromCart");
const checkoutCart = require("./services/cart-service/handlers/checkoutCart");

// Order handlers
const getOrders = require("./services/order-service/handlers/getOrders");
const getUserProfile = require("./services/order-service/handlers/getUserProfile");

const app = express();
const PORT = Number(process.env.LOCAL_PORT || 4000);

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

const lambdaAdapter = (handler) => async (req, res) => {
  const event = {
    httpMethod: req.method,
    path: req.path,
    headers: req.headers,
    pathParameters: req.params,
    queryStringParameters: req.query,
    body: req.body && Object.keys(req.body).length ? JSON.stringify(req.body) : null,
  };

  try {
    const response = await handler(event);
    res
      .status(response.statusCode || 200)
      .set(response.headers || {})
      .send(response.body);
  } catch (err) {
    console.error(`Local handler error [${req.method} ${req.path}]:`, err);
    res.status(500).json({ success: false, error: { message: err.message } });
  }
};

app.get("/products/search", lambdaAdapter(searchProducts.handler));
app.get("/products", lambdaAdapter(getProducts.handler));
app.get("/products/:id", lambdaAdapter(getProductById.handler));
app.post("/products", lambdaAdapter(createProduct.handler));

// Cart routes
app.get("/cart", lambdaAdapter(getCart.handler));
app.post("/cart", lambdaAdapter(addToCart.handler));
app.put("/cart", lambdaAdapter(updateCart.handler));
app.delete("/cart/:itemId", lambdaAdapter(removeFromCart.handler));
app.post("/cart/checkout", lambdaAdapter(checkoutCart.handler));

// Order & Profile routes
app.get("/orders", lambdaAdapter(getOrders.handler));
app.get("/profile", lambdaAdapter(getUserProfile.handler));

app.listen(PORT, () => {
  console.log(`ShopSphere local API Gateway running at http://localhost:${PORT}`);
});