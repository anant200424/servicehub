import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { env } from '../config/env.js';

export class EmailService {
  private static transporter: Transporter | null = null;

  private static async getTransporter(): Promise<Transporter> {
    if (this.transporter) {
      return this.transporter;
    }

    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS?.replace(/\s+/g, ''),
        },
      });
      return this.transporter;
    }

    // Development / Local fallback: instantaneous json transport with zero latency
    this.transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
    console.log('[EmailService] Local development JSON transport initialized.');
    return this.transporter;
  }

  public static async sendVerificationOtp(to: string, otp: string, firstName: string): Promise<boolean> {
    try {
      const transporter = await this.getTransporter();

      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 0; }
    .container { max-width: 520px; margin: 32px auto; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.07); }
    .header { background: linear-gradient(135deg, #E11D48 0%, #BE123C 100%); padding: 32px 24px; text-align: center; color: #FFFFFF; }
    .logo { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; }
    .content { padding: 32px 28px; }
    .title { font-size: 20px; font-weight: 700; color: #0F172A; margin-top: 0; margin-bottom: 12px; }
    .text { font-size: 14px; line-height: 22px; color: #475569; margin-bottom: 24px; }
    .otp-box { background-color: #FFF1F2; border: 2px dashed #FECDD3; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; }
    .otp-code { font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #E11D48; font-family: 'Courier New', Courier, monospace; }
    .validity { font-size: 12px; color: #94A3B8; margin-top: 8px; font-weight: 600; }
    .footer { padding: 20px 28px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #94A3B8; }
    .warning { font-size: 12px; color: #DC2626; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">ServiceHub ✨</div>
      <div style="font-size: 13px; opacity: 0.9; margin-top: 4px;">Everything You Need, Right at Your Door.</div>
    </div>
    <div class="content">
      <h2 class="title">Hello ${firstName || 'there'},</h2>
      <p class="text">
        Thank you for choosing ServiceHub. To verify your email address and activate your account, please enter the following 6-digit One-Time Password (OTP):
      </p>

      <div class="otp-box">
        <div class="otp-code">${otp}</div>
        <div class="validity">⏳ Valid for 10 minutes</div>
      </div>

      <p class="text" style="margin-bottom: 0;">
        If you did not request this verification code, please ignore this email or reach out to our security team.
      </p>
      <div class="warning">⚠️ Never share this OTP with anyone, including ServiceHub staff.</div>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} ServiceHub Technologies Inc. All rights reserved.<br>
      Automated verification message. Please do not reply directly to this email.
    </div>
  </div>
</body>
</html>
      `;

      const info = await transporter.sendMail({
        from: `"ServiceHub Security" <${process.env.SMTP_FROM || 'no-reply@servicehub.com'}>`,
        to,
        subject: `Your ServiceHub Verification Code: ${otp}`,
        text: `Hello ${firstName},\n\nYour ServiceHub verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\nDo not share this code with anyone.`,
        html: htmlContent,
      });

      console.log(`[EmailService] Verification OTP dispatched successfully to ${to}. MessageId: ${info.messageId}`);
      if (nodemailer.getTestMessageUrl(info)) {
        console.log(`[EmailService] Test Email Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
      }
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send verification email:', error);
      return false;
    }
  }

  public static async sendPasswordResetEmail(to: string, resetToken: string, firstName: string): Promise<boolean> {
    try {
      const transporter = await this.getTransporter();

      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 0; }
    .container { max-width: 520px; margin: 32px auto; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.07); }
    .header { background: linear-gradient(135deg, #E11D48 0%, #BE123C 100%); padding: 32px 24px; text-align: center; color: #FFFFFF; }
    .logo { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; }
    .content { padding: 32px 28px; }
    .title { font-size: 20px; font-weight: 700; color: #0F172A; margin-top: 0; margin-bottom: 12px; }
    .text { font-size: 14px; line-height: 22px; color: #475569; margin-bottom: 24px; }
    .token-box { background-color: #FFF1F2; border: 2px dashed #FECDD3; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; word-break: break-all; }
    .token-code { font-size: 22px; font-weight: 800; letter-spacing: 2px; color: #E11D48; font-family: 'Courier New', Courier, monospace; }
    .validity { font-size: 12px; color: #94A3B8; margin-top: 8px; font-weight: 600; }
    .footer { padding: 20px 28px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #94A3B8; }
    .warning { font-size: 12px; color: #DC2626; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">ServiceHub 🔐</div>
      <div style="font-size: 13px; opacity: 0.9; margin-top: 4px;">Account Security & Password Recovery</div>
    </div>
    <div class="content">
      <h2 class="title">Hello ${firstName || 'there'},</h2>
      <p class="text">
        We received a request to reset the password for your ServiceHub account. Use the following Security Reset Code to complete your password reset:
      </p>

      <div class="token-box">
        <div class="token-code">${resetToken}</div>
        <div class="validity">⏳ Valid for 60 minutes</div>
      </div>

      <p class="text" style="margin-bottom: 0;">
        If you did not make this request, you can safely ignore this email. Your password will remain unchanged.
      </p>
      <div class="warning">⚠️ Never share this security code with anyone. ServiceHub staff will never ask for it.</div>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} ServiceHub Technologies Inc. All rights reserved.<br>
      Automated security alert. Please do not reply directly to this email.
    </div>
  </div>
</body>
</html>
      `;

      const info = await transporter.sendMail({
        from: `"ServiceHub Security" <${process.env.SMTP_FROM || 'no-reply@servicehub.com'}>`,
        to,
        subject: `Your ServiceHub Password Reset Code`,
        text: `Hello ${firstName},\n\nYour ServiceHub password reset code is:\n\n${resetToken}\n\nThis code expires in 60 minutes.\n\nIf you did not request a password reset, please ignore this email.`,
        html: htmlContent,
      });

      console.log(`[EmailService] Password reset email dispatched successfully to ${to}. MessageId: ${info.messageId}`);
      if (nodemailer.getTestMessageUrl(info)) {
        console.log(`[EmailService] Test Password Reset Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
      }
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send password reset email:', error);
      return false;
    }
  }

  public static async sendNewsletterWelcomeEmail(to: string): Promise<boolean> {
    try {
      const transporter = await this.getTransporter();

      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FFF1F4; margin: 0; padding: 0; }
    .container { max-width: 560px; margin: 36px auto; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #FECDD3; overflow: hidden; box-shadow: 0 10px 30px rgba(190, 18, 60, 0.12); }
    .header { background: linear-gradient(135deg, #881337 0%, #BE123C 50%, #E11D48 100%); padding: 36px 28px; text-align: center; color: #FFFFFF; }
    .club-badge { display: inline-block; background: rgba(255, 255, 255, 0.18); border: 1px solid rgba(255, 255, 255, 0.35); padding: 6px 16px; border-radius: 9999px; font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 12px; }
    .logo { font-size: 30px; font-weight: 900; letter-spacing: -0.5px; margin-bottom: 4px; }
    .subhead { font-size: 14px; opacity: 0.95; font-weight: 500; }
    .content { padding: 36px 32px; color: #0F172A; }
    .headline { font-size: 22px; font-weight: 800; color: #881337; margin: 0 0 14px 0; line-height: 1.25; }
    .desc { font-size: 14.5px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
    .perk-box { background: linear-gradient(135deg, #FFF1F4 0%, #FFE4E8 100%); border: 1.5px dashed #BE123C; border-radius: 14px; padding: 22px; text-align: center; margin: 24px 0; }
    .voucher-title { font-size: 12px; font-weight: 800; letter-spacing: 0.1em; color: #9F1239; text-transform: uppercase; }
    .voucher-code { font-size: 32px; font-weight: 900; letter-spacing: 4px; color: #BE123C; margin: 8px 0; font-family: 'Courier New', monospace; }
    .voucher-desc { font-size: 13px; color: #881337; font-weight: 600; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 26px 0; }
    .grid-item { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; font-size: 12.5px; color: #334155; line-height: 1.45; }
    .grid-item strong { display: block; color: #0F172A; font-size: 13px; margin-bottom: 4px; }
    .cta-btn { display: inline-block; background: #E11D48; color: #FFFFFF !important; text-decoration: none; padding: 14px 34px; border-radius: 9999px; font-weight: 800; font-size: 14px; letter-spacing: 0.02em; margin-top: 10px; box-shadow: 0 4px 14px rgba(225, 29, 72, 0.4); text-align: center; }
    .footer { padding: 24px 32px; background-color: #0F172A; color: #94A3B8; text-align: center; font-size: 11.5px; line-height: 1.6; }
    .footer a { color: #FDA4AF; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="club-badge">👑 EXCLUSIVE MEMBER • THE SERVICEHUB CLUB</div>
      <div class="logo">ServiceHub ✨</div>
      <div class="subhead">Good doorstep care has entered the chat.</div>
    </div>
    <div class="content">
      <h1 class="headline">Welcome to The ServiceHub Club! 🎉</h1>
      <p class="desc">
        You're officially on the insider list. Whether you need a licensed plumber, master electrician, AC jet deep cleaning, or whole-house sanitization, ServiceHub provides guaranteed precision right at your doorstep.
      </p>

      <div class="perk-box">
        <div class="voucher-title">YOUR EXCLUSIVE 15% WELCOME VOUCHER</div>
        <div class="voucher-code">CLUB15</div>
        <div class="voucher-desc">Apply code CLUB15 at checkout to enjoy 15% OFF your next doorstep service.</div>
      </div>

      <div class="grid">
        <div class="grid-item">
          <strong>🛡️ ₹10,000 Doorstep Guarantee</strong>
          Every booking is insured with our ₹10k damage protection warranty.
        </div>
        <div class="grid-item">
          <strong>⏱️ 60-Second Instant Booking</strong>
          Choose your verified specialist and convenient hourly slot in seconds.
        </div>
        <div class="grid-item">
          <strong>🔍 Background Verified Pros</strong>
          Police and skill-verified specialists with live GPS tracking.
        </div>
        <div class="grid-item">
          <strong>⚡ Secure Escrow Protection</strong>
          Payment held securely until service completion with OTP validation.
        </div>
      </div>

      <div style="text-align: center; margin: 30px 0 10px 0;">
        <a href="http://localhost:5173/services" class="cta-btn">Book Your First Service Now →</a>
      </div>
    </div>

    <div class="footer">
      <strong>ServiceHub Doorstep Technologies</strong><br>
      Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka – 560102<br>
      Helpline: <a href="tel:18007378423">1800-SERVICE-HUB (1800-737-8423)</a> • <a href="mailto:care@servicehub.com">care@servicehub.com</a><br><br>
      You received this because you subscribed to The ServiceHub Club updates.
    </div>
  </div>
</body>
</html>
      `;

      const info = await transporter.sendMail({
        from: `"The ServiceHub Club" <${process.env.SMTP_FROM || 'club@servicehub.com'}>`,
        to,
        subject: `🎉 Welcome to The ServiceHub Club! Here is your 15% Voucher (Code: CLUB15)`,
        text: `Welcome to The ServiceHub Club!\n\nGood doorstep care has entered the chat.\n\nUse voucher code CLUB15 to get 15% OFF your next verified home service booking at http://localhost:5173/services.\n\nEnjoy ₹10,000 Doorstep Damage Guarantee on every booking.\n\nHelpline: 1800-SERVICE-HUB`,
        html: htmlContent,
      });

      console.log(`[EmailService] Newsletter Club welcome email dispatched successfully to ${to}. MessageId: ${info.messageId}`);
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send newsletter welcome email:', error);
      return false;
    }
  }
}


