const { getUserId } = require("./auth");

const buildMeta = (service, event = {}, extra = {}) => {
  const method = (
    event.requestContext?.http?.method ||
    event.httpMethod ||
    ""
  ).toUpperCase();

  const path =
    event.rawPath || event.path || event.requestContext?.http?.path || "";

  const requestId =
    event.requestContext?.requestId ||
    event.headers?.["x-request-id"] ||
    event.headers?.["X-Request-Id"] ||
    "unknown";

  return {
    timestamp: new Date().toISOString(),
    service,
    requestId,
    userId: getUserId(event) || "anonymous",
    method,
    path,
    ...extra,
  };
};

const writeLog = (level, payload) => {
  const line = JSON.stringify({ level, ...payload });
  if (level === "ERROR") {
    console.error(line);
  } else if (level === "WARN") {
    console.warn(line);
  } else {
    console.log(line);
  }
};

const createLogger = (service) => ({
  info: (message, event, extra) =>
    writeLog("INFO", { ...buildMeta(service, event, extra), message }),
  warn: (message, event, extra) =>
    writeLog("WARN", { ...buildMeta(service, event, extra), message }),
  error: (message, err, event, extra) =>
    writeLog("ERROR", {
      ...buildMeta(service, event, extra),
      message,
      errorMessage: err?.message,
      stack: err?.stack,
    }),
});

module.exports = { createLogger };
