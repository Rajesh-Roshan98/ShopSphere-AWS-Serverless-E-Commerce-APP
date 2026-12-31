const { getPool } = require("../../../shared/clients/mysqlClient");
const { success, error } = require("../../../shared/utils/response");
const { getUserId } = require("../../../shared/utils/auth");
const { parseBody } = require("../../../shared/utils/validator");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

const DEFAULT_SETTINGS = {
  orderUpdates: true,
  shippingAlerts: true,
  priceDrops: true,
  emailPromotions: false,
  currency: "INR",
  language: "en-IN",
  timezone: "Asia/Kolkata",
};

const ALLOWED_CURRENCIES = ["INR", "USD", "EUR", "GBP"];

const getSettings = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Missing user ID");

    const [rows] = await getPool().execute(
      `SELECT order_updates, shipping_alerts, price_drops, email_promotions,
              currency, language, timezone
       FROM user_settings
       WHERE user_id = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return success(200, DEFAULT_SETTINGS);
    }

    const row = rows[0];
    return success(200, {
      orderUpdates: Boolean(row.order_updates),
      shippingAlerts: Boolean(row.shipping_alerts),
      priceDrops: Boolean(row.price_drops),
      emailPromotions: Boolean(row.email_promotions),
      currency: row.currency || "INR",
      language: row.language || "en-IN",
      timezone: row.timezone || "Asia/Kolkata",
    });
  } catch (err) {
    logger.error("getSettings error", err, event, { status: 500 });
    return error(500, "Failed to fetch settings");
  }
};

const updateSettings = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) return error(401, "Missing user ID");

    let body;
    try {
      body = parseBody(event);
    } catch {
      return error(400, "Invalid JSON payload");
    }

    const currency = ALLOWED_CURRENCIES.includes(body.currency)
      ? body.currency
      : "INR";

    const settings = {
      orderUpdates: Boolean(body.orderUpdates ?? true),
      shippingAlerts: Boolean(body.shippingAlerts ?? true),
      priceDrops: Boolean(body.priceDrops ?? true),
      emailPromotions: Boolean(body.emailPromotions ?? false),
      currency,
      language: String(body.language || "en-IN").slice(0, 16),
      timezone: String(body.timezone || "Asia/Kolkata").slice(0, 64),
    };

    const pool = getPool();
    await pool.execute(
      `INSERT INTO user_settings
         (user_id, order_updates, shipping_alerts, price_drops, email_promotions, currency, language, timezone)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         order_updates = VALUES(order_updates),
         shipping_alerts = VALUES(shipping_alerts),
         price_drops = VALUES(price_drops),
         email_promotions = VALUES(email_promotions),
         currency = VALUES(currency),
         language = VALUES(language),
         timezone = VALUES(timezone)`,
      [
        userId,
        settings.orderUpdates,
        settings.shippingAlerts,
        settings.priceDrops,
        settings.emailPromotions,
        settings.currency,
        settings.language,
        settings.timezone,
      ]
    );

    logger.info("User settings updated", event, { userId, currency, status: 200 });
    return success(200, settings);
  } catch (err) {
    logger.error("updateSettings error", err, event, { status: 500 });
    return error(500, "Failed to save settings");
  }
};

module.exports = { getSettings, updateSettings };
