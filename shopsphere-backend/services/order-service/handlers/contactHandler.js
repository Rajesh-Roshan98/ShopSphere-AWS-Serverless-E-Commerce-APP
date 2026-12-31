const { success, error } = require("../../../shared/utils/response");
const { parseBody, validateRequiredFields } = require("../../../shared/utils/validator");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("order-service");

exports.handler = async (event = {}) => {
  try {
    let body;
    try {
      body = parseBody(event);
    } catch {
      return error(400, "Invalid JSON payload");
    }

    const validationError = validateRequiredFields(body, [
      "name",
      "email",
      "subject",
      "message",
    ]);
    if (validationError) return error(400, validationError);

    logger.info("Contact message received", event, {
      senderName: body.name,
      senderEmail: body.email,
      subject: body.subject,
      status: 201,
    });

    return success(201, { message: "Your message has been received." });
  } catch (err) {
    logger.error("contactHandler error", err, event, { status: 500 });
    return error(500, "Failed to submit message");
  }
};
