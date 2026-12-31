const { getPool } = require("../../../shared/clients/mysqlClient");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

/**
 * AWS Cognito Post-Confirmation Lambda Trigger
 * Syncs newly verified Cognito users into Amazon RDS (MySQL).
 */
exports.handler = async (event) => {
  const { userAttributes } = event.request || {};
  const userId = userAttributes?.sub;
  const email = userAttributes?.email;
  const fullName =
    userAttributes?.name || email?.split("@")[0] || "ShopSphere User";

  if (!userId || !email) {
    logger.warn("syncCognitoUser: Missing sub or email in Cognito event", event);
    return event;
  }

  const pool = getPool();

  try {
    await pool.execute(
      `INSERT INTO users (user_id, full_name, email)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         full_name = VALUES(full_name),
         email = VALUES(email)`,
      [userId, fullName, email],
    );

    logger.info("Synced Cognito user to RDS MySQL", event, { userId, email });
    return event; // Cognito requires returning the original event object
  } catch (err) {
    logger.error("syncCognitoUser RDS error", err, event, { userId });
    throw err;
  }
};
