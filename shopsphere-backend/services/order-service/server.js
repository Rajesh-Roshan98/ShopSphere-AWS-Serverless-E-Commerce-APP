const express = require("express");
const cors = require("cors");
const { getPool } = require("../../shared/clients/mysqlClient");
const getOrders = require("./handlers/getOrders");
const getUserProfile = require("./handlers/getUserProfile");

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json());

// Converts Express req/res into AWS API Gateway event format
const wrapHandler = (lambdaHandler) => async (req, res) => {
  const event = {
    httpMethod: req.method,
    path: req.path,
    headers: req.headers,
    pathParameters: req.params,
    queryStringParameters: req.query,
    body:
      req.body && Object.keys(req.body).length
        ? JSON.stringify(req.body)
        : null,
  };

  try {
    const result = await lambdaHandler(event);
    res
      .status(result.statusCode || 200)
      .set(result.headers || {})
      .send(result.body);
  } catch (err) {
    console.error("Unhandled order-service error:", err);
    res
      .status(500)
      .json({ success: false, error: { message: "Internal Server Error" } });
  }
};

// ALB Target Group Health Check
app.get("/health", async (_req, res) => {
  try {
    await getPool().query("SELECT 1");
    res.status(200).json({ status: "healthy", service: "order-service" });
  } catch (err) {
    console.error("Health check failed:", err.message);
    res
      .status(503)
      .json({ status: "unhealthy", error: "Database unreachable" });
  }
});

app.get("/orders", wrapHandler(getOrders.handler));
app.get("/profile", wrapHandler(getUserProfile.handler));

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`ShopSphere order-service listening on port ${PORT}`);
});

// Graceful shutdown for EC2 Auto Scaling Group scale-in / Fargate stop
const shutdown = async (signal) => {
  console.log(`Received ${signal}. Closing HTTP server and DB pool...`);
  server.close(async () => {
    try {
      await getPool().end();
      process.exit(0);
    } catch (err) {
      console.error("Error closing DB pool:", err);
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
