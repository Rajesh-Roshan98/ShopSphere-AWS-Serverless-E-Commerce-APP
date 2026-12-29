const { getPool } = require("../../../shared/clients/mysqlClient");

exports.handler = async (event) => {
  console.log("RECEIVED EVENT:", JSON.stringify(event));

  const raw = Array.isArray(event) ? event[0] : (event.Records ? event.Records[0] : event);
  const parsed = typeof raw.body === "string" ? JSON.parse(raw.body) : raw;
  const detail = parsed.detail
    ? (typeof parsed.detail === "string" ? JSON.parse(parsed.detail) : parsed.detail)
    : parsed;

  const { userId, items, totalAmount, email } = detail;

  if (!userId || !Array.isArray(items) || items.length === 0 || totalAmount === undefined) {
    console.warn("Skipping non-order event:", JSON.stringify(detail));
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
      "INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, 'CONFIRMED')",
      [userId, totalAmount],
    );
    const orderId = orderRes.insertId;

    for (const item of items) {
      await connection.execute(
        "INSERT INTO order_items (order_id, product_id, title, quantity, price) VALUES (?, ?, ?, ?, ?)",
        [orderId, item.productId, item.title, item.quantity, item.price],
      );
    }

    await connection.commit();
    console.log(`Order ${orderId} confirmed for user ${userId}`);
  } catch (err) {
    await connection.rollback();
    console.error("processOrderEvent failed:", err);
    throw err; // Forces EventBridge to retry or send to Dead Letter Queue
  } finally {
    connection.release();
  }
};
