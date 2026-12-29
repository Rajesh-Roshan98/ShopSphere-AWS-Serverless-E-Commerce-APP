// services/order-service/handlers/getOrders.js
const { getPool } = require("../../../shared/clients/mysqlClient");
const { success, error } = require("../../../shared/utils/response");
const { getUserId } = require("../../../shared/utils/auth");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Missing user ID");

    const [rows] = await getPool().execute(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
    );
    return success(200, rows);
  } catch (err) {
    console.error("getOrders error:", err);
    return error(500, "Failed to fetch orders");
  }
};
