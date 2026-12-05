const nodemailer = require('nodemailer');

/**
 * Email dispatch utility helper
 * In production, configure with SMTP environment variables:
 * EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD, EMAIL_FROM
 *
 * In development, if SMTP fails or is missing, logs the verification code to console.
 *
 * @param {Object} options - { email, subject, message, html, code }
 */
const sendEmail = async (options) => {
  const isSmtpConfigured =
    process.env.EMAIL_HOST &&
    process.env.EMAIL_USER &&
    (process.env.EMAIL_PASSWORD || process.env.EMAIL_PASS);

  const port = parseInt(process.env.EMAIL_PORT, 10) || 587;
  const isSecure = port === 465;

  if (isSmtpConfigured) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: port,
        secure: isSecure, // true for 465, false for 587/other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD || process.env.EMAIL_PASS,
        },
      });

      const mailOptions = {
        from: process.env.EMAIL_FROM || '"EventSphere Security" <security@eventsphere.com>',
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html || `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
            <div style="margin-bottom: 20px; border-bottom: 2px solid #4f46e5; padding-bottom: 12px;">
              <span style="font-size: 20px; font-weight: bold; color: #4f46e5;">EventSphere</span>
            </div>
            <h2 style="color: #0f172a; margin-top: 0;">Password Reset Request</h2>
            <p style="color: #475569; font-size: 15px; line-height: 1.5;">
              We received a request to reset your EventSphere account password. Use the verification code below to complete your reset:
            </p>
            <div style="background: #f1f5f9; padding: 18px; border-radius: 8px; text-align: center; margin: 24px 0;">
              <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #4f46e5;">${options.code || ''}</span>
            </div>
            <p style="color: #64748b; font-size: 13px;">
              ⏰ This verification code will expire in <strong>10 minutes</strong>.
            </p>
            <p style="color: #64748b; font-size: 13px; margin-top: 16px;">
              If you did not request this password reset, please ignore this email or contact support if you have security concerns.
            </p>
            <div style="margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 12px; color: #94a3b8; text-align: center;">
              EventSphere Management System &copy; ${new Date().getFullYear()}
            </div>
          </div>
        `,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`[Email Sent] MessageID: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      console.error('[SMTP Transport Error]:', err.message);

      // If in production, throw error so Controller catches & handles SMTP failure
      if (process.env.NODE_ENV === 'production') {
        throw new Error(`Email dispatch failed: ${err.message}`);
      }
    }
  }

  // Development Fallback Mode: Print to terminal output
  console.log('==================================================');
  console.log('[EventSphere Email Service - Dev Console Mode]');
  console.log(`To: ${options.email}`);
  console.log(`Subject: ${options.subject}`);
  if (options.code) {
    console.log(`🔑 Verification Code (OTP): [ ${options.code} ]`);
    console.log(`⏰ Expiration: 10 minutes`);
  }
  console.log('==================================================');

  return {
    success: true,
    messageId: `dev-simulated-${Date.now()}@eventsphere.local`,
  };
};

module.exports = sendEmail;