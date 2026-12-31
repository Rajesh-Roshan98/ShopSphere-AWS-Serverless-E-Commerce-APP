// services/order-service/handlers/getOrders.js
const { getPool } = require("../../../shared/clients/mysqlClient");
const { success, error } = require("../../../shared/utils/response");
const { getUserId } = require("../../../shared/utils/auth");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Missing user ID");

    const pool = getPool();
    const [orders] = await pool.execute(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    if (orders.length === 0) {
      return success(200, []);
    }

    const orderIds = orders.map((o) => o.order_id);
    const placeholders = orderIds.map(() => "?").join(",");
    const [items] = await pool.execute(
      `SELECT order_id, product_id, title, quantity, price
       FROM order_items
       WHERE order_id IN (${placeholders})`,
      orderIds
    );

    const itemsByOrder = new Map();
    for (const item of items) {
      const list = itemsByOrder.get(item.order_id) || [];
      list.push(item);
      itemsByOrder.set(item.order_id, list);
    }

    const enriched = orders.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.order_id) || [],
    }));

    return success(200, enriched);
  } catch (err) {
    logger.error("getOrders error", err, event, { status: 500 });
    return error(500, "Failed to fetch orders");
  }
};
