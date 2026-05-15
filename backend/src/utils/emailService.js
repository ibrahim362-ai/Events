import nodemailer from 'nodemailer';

// Generate 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
export const sendOTPEmail = async (email, otp, fullName) => {
  // For development: Just log the OTP to console
  if (process.env.NODE_ENV === 'development' && (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your-email@gmail.com')) {
    console.log('\n' + '='.repeat(60));
    console.log('📧 DEVELOPMENT MODE - OTP EMAIL');
    console.log('='.repeat(60));
    console.log(`To: ${email}`);
    console.log(`Name: ${fullName}`);
    console.log(`OTP Code: ${otp}`);
    console.log('='.repeat(60) + '\n');
    return true;
  }

  // For production: Send actual email
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'EventHub - Email Verification Code',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 EventHub</h1>
              <p>Email Verification</p>
            </div>
            <div class="content">
              <h2>Hello ${fullName}!</h2>
              <p>Thank you for signing up with EventHub. To complete your registration, please verify your email address using the code below:</p>
              
              <div class="otp-box">
                <p style="margin: 0; color: #666; font-size: 14px;">Your verification code is:</p>
                <div class="otp-code">${otp}</div>
              </div>
              
              <p><strong>This code will expire in 10 minutes.</strong></p>
              <p>If you didn't request this code, please ignore this email.</p>
              
              <div class="footer">
                <p>© 2026 EventHub. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Email sending error:', error.message);
    throw new Error('Failed to send OTP email');
  }
};
