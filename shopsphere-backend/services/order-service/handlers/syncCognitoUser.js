const { getPool } = require("../../../shared/clients/mysqlClient");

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
    console.error(
      "syncCognitoUser: Missing sub or email in Cognito event",
      event,
    );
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

    console.log(`Synced Cognito user ${userId} (${email}) to RDS MySQL`);
    return event; // Cognito requires returning the original event object
  } catch (err) {
    console.error("syncCognitoUser RDS error:", err);
    throw err;
  }
};
