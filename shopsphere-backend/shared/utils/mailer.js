const nodemailer = require("nodemailer");
const { createLogger } = require("./logger");

const logger = createLogger("mailer");

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    logger.warn("SMTP credentials not configured; skipping email", {}, { to, subject });
    return null;
  }

  const info = await getTransporter().sendMail({
    from: `"ShopSphere" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    ...(text && { text }),
  });

  logger.info("Email sent via SMTP", {}, { to, subject, messageId: info.messageId });
  return info;
};

module.exports = { sendEmail };
