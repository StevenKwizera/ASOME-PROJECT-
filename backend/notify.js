const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, 'data');
const EMAIL_LOG = path.join(LOG_DIR, 'email-log.json');
const SMS_LOG = path.join(LOG_DIR, 'sms-log.json');

const ensureLogs = () => {
  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
  if (!fs.existsSync(EMAIL_LOG)) fs.writeFileSync(EMAIL_LOG, '[]');
  if (!fs.existsSync(SMS_LOG)) fs.writeFileSync(SMS_LOG, '[]');
};

const appendLog = (file, entry) => {
  ensureLogs();
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  list.unshift(entry);
  fs.writeFileSync(file, JSON.stringify(list.slice(0, 500), null, 2));
};

const sendEmail = async ({ to, subject, body, meta }) => {
  const entry = {
    id: `email-${Date.now()}`,
    to,
    subject,
    body,
    meta: meta || {},
    sentAt: new Date().toISOString(),
    status: 'logged',
  };

  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    try {
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'arms@asome.health',
        to,
        subject,
        text: body,
      });
      entry.status = 'sent';
    } catch (err) {
      entry.status = 'failed';
      entry.error = err.message;
    }
  }

  appendLog(EMAIL_LOG, entry);
  return entry;
};

const sendSms = async ({ to, message, meta }) => {
  const entry = {
    id: `sms-${Date.now()}`,
    to,
    message,
    meta: meta || {},
    sentAt: new Date().toISOString(),
    status: 'logged',
    provider: process.env.SMS_PROVIDER || 'demo',
  };

  appendLog(SMS_LOG, entry);
  return entry;
};

module.exports = { sendEmail, sendSms, EMAIL_LOG, SMS_LOG };
