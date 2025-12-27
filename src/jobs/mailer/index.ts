import * as nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.APP_MAILER_HOST,
  port: Number(process.env.APP_MAILER_PORT) || 587,
  secure: process.env.APP_MAILER_SERVICE === 'gmail' ? false : true,
  service: process.env.APP_MAILER_SERVICE,
  auth: {
    user: process.env.APP_MAILER_USER,
    pass: process.env.APP_MAILER_PASS,
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const mailOptions = {
      from: process.env.APP_MAILER_USER,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

export const sendPasswordResetEmail = async (email: string, name: string, resetToken: string) => {
  const subject = 'Password Reset Request - Inventory Management System';
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset - Inventory Management System</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #ffffff; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Password Reset Request</h1>
        </div>
        <div class="content">
            <p>Hello <strong>${name}</strong>,</p>
            <p>We received a request to reset your password for the Inventory Management System. Click the button below to reset your password:</p>
            <p style="text-align: center;">
                <a href="${process.env.APP_MOBILE_APP_URL}/reset-password?token=${resetToken}" class="button">Reset Password</a>
            </p>
            <p>This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request this password reset, please ignore this email.</p>
        </div>
        <div class="footer">
            <p>© 2024 Inventory Management System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;
  
  await sendEmail(email, subject, html);
};

export const sendPasswordChangedEmail = async (email: string, name: string) => {
  const subject = 'Password Changed - Inventory Management System';
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Changed - Inventory Management System</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; color: white; }
        .content { background: #ffffff; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Password Successfully Changed</h1>
        </div>
        <div class="content">
            <p>Hello <strong>${name}</strong>,</p>
            <p>Your password for the Inventory Management System has been successfully changed.</p>
            <p>If you didn't make this change, please contact our support team immediately.</p>
            <p>For security reasons, we recommend:</p>
            <ul>
                <li>Using a strong, unique password</li>
                <li>Not sharing your password with anyone</li>
                <li>Enabling two-factor authentication if available</li>
            </ul>
        </div>
        <div class="footer">
            <p>© 2024 Inventory Management System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;
  
  await sendEmail(email, subject, html);
};

export const sendPasskeyRegisteredEmail = async (email: string, name: string, deviceName: string) => {
  const subject = 'New Passkey Registered - Inventory Management System';
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Passkey Registered - Inventory Management System</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6f42c1; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; color: white; }
        .content { background: #ffffff; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔑 New Passkey Registered</h1>
        </div>
        <div class="content">
            <p>Hello <strong>${name}</strong>,</p>
            <p>A new passkey has been registered for your Inventory Management System account:</p>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Device:</strong> ${deviceName}</p>
            </div>
            <p>You can now use this passkey to sign in to your account without a password.</p>
            <p>If you didn't register this passkey, please secure your account immediately.</p>
        </div>
        <div class="footer">
            <p>© 2024 Inventory Management System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;
  
  await sendEmail(email, subject, html);
};