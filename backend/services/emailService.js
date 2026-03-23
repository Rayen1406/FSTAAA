const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendOtpEmail = async (to, otp) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.SMTP_FROM || '"AeroPath" <noreply@aeropath.com>',
    to,
    subject: 'AeroPath — Email Verification Code',
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #060d1f; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #0a1628, #111d35); padding: 32px; text-align: center; border-bottom: 2px solid #1e3a5f;">
          <h1 style="color: #f97316; font-size: 24px; letter-spacing: 3px; margin: 0;">AEROPATH</h1>
          <p style="color: #94a3b8; font-size: 13px; margin-top: 6px;">Aerospace Learning & Certification</p>
        </div>
        <div style="padding: 32px; text-align: center;">
          <h2 style="color: #f1f5f9; font-size: 18px; margin-bottom: 8px;">Verify Your Email</h2>
          <p style="color: #94a3b8; font-size: 14px; margin-bottom: 24px;">Enter the code below to verify your account:</p>
          <div style="background: #0a1628; border: 2px solid #f97316; border-radius: 8px; padding: 16px 24px; display: inline-block; margin-bottom: 24px;">
            <span style="font-family: monospace; font-size: 32px; font-weight: 700; color: #f97316; letter-spacing: 8px;">${otp}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">This code expires in 10 minutes.</p>
          <p style="color: #64748b; font-size: 12px;">If you did not create an account, you can safely ignore this email.</p>
        </div>
        <div style="background: #0a1628; padding: 16px; text-align: center; border-top: 1px solid #1e293b;">
          <p style="color: #64748b; font-size: 11px; margin: 0;">&copy; ${new Date().getFullYear()} AeroPath. All rights reserved.</p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOtpEmail };
