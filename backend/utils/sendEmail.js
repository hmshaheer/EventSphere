const nodemailer = require('nodemailer');

/**
 * Email helper (Gmail SMTP or any SMTP provider).
 * Environment variables: EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS (or EMAIL_PASSWORD), EMAIL_FROM (optional)
 *
 * - Production: if email is not configured or sending fails, an error with a `reason` code is thrown,
 *   so the API never pretends an email was sent.
 * - Development: if email is not configured, the code is printed in the backend terminal instead.
 */

const clean = (v) => String(v || '').trim().replace(/^["']|["']$/g, '');

const getConfig = () => ({
  host: clean(process.env.EMAIL_HOST),
  port: parseInt(clean(process.env.EMAIL_PORT), 10) || 587,
  user: clean(process.env.EMAIL_USER),
  // Google shows App Passwords as "abcd efgh ijkl mnop"; the spaces must be removed.
  pass: clean(process.env.EMAIL_PASSWORD || process.env.EMAIL_PASS).replace(/\s+/g, ''),
  from: clean(process.env.EMAIL_FROM),
});

const isEmailConfigured = () => {
  const c = getConfig();
  return Boolean(c.host && c.user && c.pass);
};

const makeError = (reason, message, cause) => {
  const err = new Error(message);
  err.reason = reason;
  if (cause) err.cause = cause;
  return err;
};

const classify = (err) => {
  const code = err && err.code;
  if (code === 'EAUTH' || err?.responseCode === 535) {
    return makeError(
      'EMAIL_AUTH_FAILED',
      'Email login failed: EMAIL_USER ya EMAIL_PASS galat hai. Gmail ka App Password (16 letters) use karo, normal password nahi.',
      err
    );
  }
  if (['ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EDNS', 'ECONNREFUSED', 'ENOTFOUND'].includes(code)) {
    return makeError('EMAIL_CONNECTION_FAILED', 'Email server se connect nahi ho saka. EMAIL_HOST aur EMAIL_PORT check karo.', err);
  }
  return makeError('EMAIL_FAILED', `Email could not be sent: ${err && err.message ? err.message : 'unknown error'}`, err);
};

const buildHtml = ({ code }) => `
  <div style="background:#0a0e1c;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:520px;margin:0 auto;background:#121930;border:1px solid #c9a96e;border-radius:14px;overflow:hidden;">
      <div style="padding:22px 28px;border-bottom:1px solid #2a3558;">
        <span style="font-size:18px;font-weight:700;letter-spacing:3px;color:#c9a96e;">EVENTSPHERE</span>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 10px;color:#f5efe3;font-size:20px;">Password reset code</h2>
        <p style="margin:0 0 22px;color:#9aa3c2;font-size:14px;line-height:1.6;">
          Use the verification code below to reset your EventSphere password.
        </p>
        <div style="background:#0a0e1c;border:1px dashed #c9a96e;border-radius:10px;padding:18px;text-align:center;">
          <span style="font-size:34px;font-weight:800;letter-spacing:10px;color:#e2cda0;">${code || ''}</span>
        </div>
        <p style="margin:22px 0 0;color:#8e97b5;font-size:12px;line-height:1.6;">
          This code expires in <strong style="color:#e2cda0;">10 minutes</strong>. If you did not request it, you can safely ignore this email.
        </p>
      </div>
      <div style="padding:14px 28px;background:#0e1428;color:#6f7899;font-size:11px;text-align:center;">
        EventSphere &copy; ${new Date().getFullYear()}
      </div>
    </div>
  </div>`;

/**
 * @param {Object} options - { email, subject, message, html, code }
 */
const sendEmail = async (options) => {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isEmailConfigured()) {
    if (isProd) {
      throw makeError(
        'EMAIL_NOT_CONFIGURED',
        'Email service set nahi hai. Server me EMAIL_HOST, EMAIL_PORT, EMAIL_USER aur EMAIL_PASS daalo.'
      );
    }
    console.log('==================================================');
    console.log('[EventSphere Email - dev console mode: email not configured]');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    if (options.code) console.log(`Verification Code (OTP): [ ${options.code} ]  (valid 10 minutes)`);
    console.log('==================================================');
    return { success: true, simulated: true };
  }

  const c = getConfig();
  const transporter = nodemailer.createTransport({
    host: c.host,
    port: c.port,
    secure: c.port === 465, // 465 = SSL, 587 = STARTTLS
    requireTLS: c.port !== 465,
    auth: { user: c.user, pass: c.pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  });

  try {
    const info = await transporter.sendMail({
      from: c.from || `"EventSphere" <${c.user}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html || buildHtml({ code: options.code }),
    });
    console.log(`[Email Sent] MessageID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[SMTP Error] ${err.code || ''} ${err.responseCode || ''} ${err.message}`);
    throw classify(err);
  }
};

module.exports = sendEmail;
module.exports.isEmailConfigured = isEmailConfigured;
