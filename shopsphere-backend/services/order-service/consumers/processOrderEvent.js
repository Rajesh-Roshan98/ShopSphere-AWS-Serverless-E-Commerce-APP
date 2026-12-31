const { getPool } = require("../../../shared/clients/mysqlClient");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

exports.handler = async (event) => {
  logger.info("processOrderEvent received event", {}, { recordCount: event.Records?.length });

  const raw = Array.isArray(event) ? event[0] : (event.Records ? event.Records[0] : event);
  const parsed = typeof raw.body === "string" ? JSON.parse(raw.body) : raw;
  const detail = parsed.detail
    ? (typeof parsed.detail === "string" ? JSON.parse(parsed.detail) : parsed.detail)
    : parsed;

  const { userId, items, totalAmount, email, idempotencyKey } = detail;

  if (!userId || !Array.isArray(items) || items.length === 0 || totalAmount === undefined) {
    logger.warn("Skipping non-order event", {}, { detail });
    return;
  }

  const connection = await getPool().getConnection();

  try {
    await connection.beginTransaction();

    await connection.execute(
      `INSERT INTO users (user_id, email)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE email = VALUES(email)`,
      [userId, email || `${userId}@placeholder.local`],
    );

    const [orderRes] = await connection.execute(
      "INSERT INTO orders (user_id, idempotency_key, total_amount, status) VALUES (?, ?, ?, 'CONFIRMED')",
      [userId, idempotencyKey || null, totalAmount],
    );
    const orderId = orderRes.insertId;

    for (const item of items) {
      await connection.execute(
        "INSERT INTO order_items (order_id, product_id, title, quantity, price) VALUES (?, ?, ?, ?, ?)",
        [orderId, item.productId, item.title, item.quantity, item.price],
      );
    }

    await connection.commit();
    logger.info("Order confirmed", {}, { orderId, userId, idempotencyKey });
  } catch (err) {
    await connection.rollback();
    // Duplicate idempotency_key means this checkout event was already processed
    if (err?.code === "ER_DUP_ENTRY" && idempotencyKey) {
      logger.warn("Duplicate order event skipped (idempotent)", {}, { userId, idempotencyKey });
      return;
    }
    logger.error("processOrderEvent failed", err, {}, { userId, idempotencyKey });
    throw err; // Forces EventBridge/SQS to retry or send to Dead Letter Queue
  } finally {
    connection.release();
  }
};
