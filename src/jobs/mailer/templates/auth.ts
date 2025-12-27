export const forgotPasswordTemplate = (data: { name: string; reset_token: string }) => `
<!DOCTYPE html>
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
            <p>Hello <strong>${data.name}</strong>,</p>
            <p>We received a request to reset your password for the Inventory Management System. Click the button below to reset your password:</p>
            <p style="text-align: center;">
                <a href="${process.env.APP_MOBILE_APP_URL}/reset-password?token=${data.reset_token}" class="button">Reset Password</a>
            </p>
            <p>This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request this password reset, please ignore this email.</p>
        </div>
        <div class="footer">
            <p>© 2024 Inventory Management System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;

export const passwordChangedTemplate = (data: { name: string }) => `
<!DOCTYPE html>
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
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Password Successfully Changed</h1>
        </div>
        <div class="content">
            <p>Hello <strong>${data.name}</strong>,</p>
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
</html>
`;

export const passkeyRegisteredTemplate = (data: { name: string; device_name: string }) => `
<!DOCTYPE html>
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
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔑 New Passkey Registered</h1>
        </div>
        <div class="content">
            <p>Hello <strong>${data.name}</strong>,</p>
            <p>A new passkey has been registered for your Inventory Management System account:</p>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Device:</strong> ${data.device_name}</p>
            </div>
            <p>You can now use this passkey to sign in to your account without a password.</p>
            <p>If you didn't register this passkey, please secure your account immediately.</p>
        </div>
        <div class="footer">
            <p>© 2024 Inventory Management System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;