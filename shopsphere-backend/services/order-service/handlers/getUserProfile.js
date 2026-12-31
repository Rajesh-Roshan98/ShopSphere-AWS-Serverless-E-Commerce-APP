// services/order-service/handlers/getUserProfile.js
const { getPool } = require("../../../shared/clients/mysqlClient");
const { success, error } = require("../../../shared/utils/response");
const { getUserId } = require("../../../shared/utils/auth");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

exports.handler = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Missing user ID");

    const [rows] = await getPool().execute(
      "SELECT user_id, full_name, email, created_at FROM users WHERE user_id = ?",
      [userId],
    );
    if (rows.length === 0) return error(404, "User not found");
    return success(200, rows[0]);
  } catch (err) {
    logger.error("getUserProfile error", err, event, { status: 500 });
    return error(500, "Failed to fetch profile");
  }
};
