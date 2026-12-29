const validateRequiredFields = (body, requiredFields) => {
  const missing = requiredFields.filter(
    (field) => body[field] === undefined || body[field] === null || body[field] === ""
  );
  if (missing.length > 0) {
    return `Missing required fields: ${missing.join(", ")}`;
  }
  return null;
};

const parseBody = (event) => {
  try {
    return event.body ? JSON.parse(event.body) : {};
  } catch {
    throw new Error("Invalid JSON payload");
  }
};

module.exports = { validateRequiredFields, parseBody };