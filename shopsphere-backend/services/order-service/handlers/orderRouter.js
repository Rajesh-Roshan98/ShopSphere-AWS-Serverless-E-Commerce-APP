const { handler: getOrders } = require("./getOrders");
const { handler: getUserProfile } = require("./getUserProfile");
const { handler: logoutUser } = require("./logoutUser");
const { handler: contactHandler } = require("./contactHandler");
const { getSettings, updateSettings } = require("./settingsHandler");
const { success, error } = require("../../../shared/utils/response");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const CORS_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "Content-Type,Authorization,x-user-id,Idempotency-Key",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
};

const normalizeEvent = (event) => {
  const method = (
    event.requestContext?.http?.method ||
    event.httpMethod ||
    ""
  ).toUpperCase();

  let rawPath =
    event.rawPath || event.path || event.requestContext?.http?.path || "/";

  // Strip API Gateway stage prefix if present (e.g., /dev/orders -> /orders)
  const stage = event.requestContext?.stage;
  if (stage && stage !== "$default" && rawPath.startsWith(`/${stage}/`)) {
    rawPath = rawPath.slice(stage.length + 1);
  } else if (stage && stage !== "$default" && rawPath === `/${stage}`) {
    rawPath = "/";
  }

  // Remove trailing slashes except for root "/"
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : rawPath;

  const requestId =
    event.requestContext?.requestId ||
    event.headers?.["x-request-id"] ||
    event.headers?.["X-Request-Id"] ||
    "unknown";

  return { method, path, requestId };
};

const withHeaders = (response, extraHeaders) => ({
  ...response,
  headers: { ...(response?.headers || {}), ...extraHeaders },
});

const methodNotAllowed = (allowedMethods) => {
  const allow = allowedMethods.join(", ");
  return withHeaders(error(405, `Method not allowed. Allowed: ${allow}`), {
    Allow: allow,
  });
};

exports.handler = async (event = {}, context) => {
  const { method, path, requestId } = normalizeEvent(event);

  try {
    if (method === "OPTIONS") {
      return {
        statusCode: 204,
        headers: CORS_HEADERS,
        body: "",
      };
    }

    if (path === "/health") {
      if (method === "GET") {
        return success(200, {
          status: "ok",
          service: "order-service",
          timestamp: new Date().toISOString(),
        });
      }
      return methodNotAllowed(["GET", "OPTIONS"]);
    }

    if (path === "/orders") {
      if (method === "GET") return await getOrders(event, context);
      return methodNotAllowed(["GET", "OPTIONS"]);
    }

    if (path === "/profile") {
      if (method === "GET") return await getUserProfile(event, context);
      return methodNotAllowed(["GET", "OPTIONS"]);
    }

    if (path === "/auth/logout") {
      if (method === "POST") return await logoutUser(event, context);
      return methodNotAllowed(["POST", "OPTIONS"]);
    }

    if (path === "/contact") {
      if (method === "POST") return await contactHandler(event, context);
      return methodNotAllowed(["POST", "OPTIONS"]);
    }

    if (path === "/settings") {
      if (method === "GET") return await getSettings(event, context);
      if (method === "PUT") return await updateSettings(event, context);
      return methodNotAllowed(["GET", "PUT", "OPTIONS"]);
    }

    return error(404, `Route not found: ${method} ${path}`);
  } catch (err) {
    logger.error("Unhandled router error", err, event, { status: 500 });
    return error(500, "Internal server error");
  }
};
