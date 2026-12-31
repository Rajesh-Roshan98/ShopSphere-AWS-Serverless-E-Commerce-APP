const { success, error } = require("../../../shared/utils/response");
const { getUserId } = require("../../../shared/utils/auth");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

exports.handler = async (event = {}) => {
  try {
    const userId = getUserId(event);
    logger.info("User logged out", event, { userId: userId || "anonymous", status: 200 });
    return success(200, { message: "Logged out successfully" });
  } catch (err) {
    logger.error("logoutUser error", err, event, { status: 500 });
    return error(500, "Failed to logout");
  }
};
