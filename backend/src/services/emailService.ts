import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { env } from '../config/env.js';

interface MailPayload {
  to: string;
  subject: string;
  text: string;
  html: string;
  fromName: string;
  headers?: Record<string, string>;
}

export class EmailService {
  private static transporter: Transporter | null = null;
  private static gmailToken: { accessToken: string; expiresAt: number } | null = null;

  /**
   * Extracts a sanitized email address free of double brackets, quotes, or display names.
   * Prevents RFC 5322 syntax errors that cause emails to be dumped into SPAM.
   */
  private static getCleanEmail(): string {
    const raw = (env.GMAIL_FROM_EMAIL || env.SMTP_FROM || env.SMTP_USER || 'support@servicehub.com').trim();
    // 1. "Display Name <user@example.com>" -> inner address
    const angleMatch = raw.match(/<([^>]+)>/);
    if (angleMatch?.[1]) return angleMatch[1].trim();
    // 2. Bare email address anywhere in the string -> full match (no capture group)
    const emailMatch = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch?.[0]) return emailMatch[0].trim();
    return raw;
  }

  /**
   * Constructs an RFC 5322 compliant sender object.
   * E.g. { name: 'ServiceHub Security', address: 'anantsingh20334411@gmail.com' }
   */
  private static getSender(displayName: string) {
    return {
      name: displayName,
      address: this.getCleanEmail(),
    };
  }

  /**
   * Constructs an RFC 5322 compliant Reply-To object for high domain reputation.
   */
  private static getReplyTo() {
    return {
      name: 'ServiceHub Support',
      address: this.getCleanEmail(),
    };
  }

  /**
   * Gmail REST API over HTTPS is used in production because Render free web services
   * block outbound SMTP ports (25/465/587). SMTP/nodemailer remains the local fallback.
   */
  private static isGmailApiConfigured(): boolean {
    return Boolean(
      env.GMAIL_CLIENT_ID?.trim() &&
      env.GMAIL_CLIENT_SECRET?.trim() &&
      env.GMAIL_REFRESH_TOKEN?.trim()
    );
  }

  private static async getGmailAccessToken(): Promise<string> {
    if (this.gmailToken && Date.now() < this.gmailToken.expiresAt - 60_000) {
      return this.gmailToken.accessToken;
    }

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.GMAIL_CLIENT_ID.trim(),
        client_secret: env.GMAIL_CLIENT_SECRET.trim(),
        refresh_token: env.GMAIL_REFRESH_TOKEN.trim(),
        grant_type: 'refresh_token',
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const data = (await response.json().catch(() => ({}))) as {
      access_token?: string;
      expires_in?: number;
      error?: string;
      error_description?: string;
    };

    if (!response.ok || !data.access_token) {
      throw new Error(
        `Gmail OAuth token refresh failed (${response.status}): ${data.error_description || data.error || 'unknown error'}`
      );
    }

    this.gmailToken = {
      accessToken: data.access_token,
      expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
    };
    return data.access_token;
  }

  private static encodeHeaderValue(value: string): string {
    const singleLine = value.replace(/[\r\n]+/g, ' ');
    if (/^[\x20-\x7E]*$/.test(singleLine)) return singleLine;
    return `=?UTF-8?B?${Buffer.from(singleLine, 'utf8').toString('base64')}?=`;
  }

  private static formatAddress(name: string, address: string): string {
    const safeName = name.replace(/[\r\n"]/g, '').trim();
    return safeName ? `"${safeName}" <${address}>` : `<${address}>`;
  }

  private static wrapBase64(base64: string): string {
    return base64.replace(/.{1,76}/g, '$&\r\n').trimEnd();
  }

  private static buildMimeMessage(payload: MailPayload): string {
    const sender = this.getSender(payload.fromName);
    const replyTo = this.getReplyTo();
    const boundary = `servicehub-alt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    const extraHeaders = Object.entries(payload.headers || {})
      .filter(([key, value]) => key && value !== undefined && value !== null)
      .map(([key, value]) => `${key}: ${String(value).replace(/[\r\n]+/g, ' ')}`);

    const lines = [
      `From: ${this.formatAddress(sender.name, sender.address)}`,
      `To: ${payload.to.replace(/[\r\n]+/g, ' ')}`,
      `Reply-To: ${this.formatAddress(replyTo.name, replyTo.address)}`,
      `Subject: ${this.encodeHeaderValue(payload.subject)}`,
      'MIME-Version: 1.0',
      ...extraHeaders,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      this.wrapBase64(Buffer.from(payload.text, 'utf8').toString('base64')),
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      this.wrapBase64(Buffer.from(payload.html, 'utf8').toString('base64')),
      `--${boundary}--`,
      '',
    ];

    return Buffer.from(lines.join('\r\n'), 'utf8').toString('base64url');
  }

  private static async deliverMail(payload: MailPayload): Promise<string> {
    if (this.isGmailApiConfigured()) {
      const accessToken = await this.getGmailAccessToken();
      const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw: this.buildMimeMessage(payload) }),
        signal: AbortSignal.timeout(15_000),
      });

      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        error?: { message?: string; status?: string };
      };

      if (!response.ok) {
        if (response.status === 401) this.gmailToken = null;
        throw new Error(
          `Gmail API send failed (${response.status}): ${data.error?.message || data.error?.status || 'unknown error'}`
        );
      }

      return `gmail-api:${data.id || 'sent'}`;
    }

    const transporter = await this.getTransporter();
    const sender = this.getSender(payload.fromName);
    const info = await transporter.sendMail({
      from: sender,
      replyTo: this.getReplyTo(),
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      headers: payload.headers,
    });
    return info.messageId;
  }

  private static async getTransporter(): Promise<Transporter> {
    if (this.transporter) {
      return this.transporter;
    }

    if (env.SMTP_HOST && env.SMTP_USER) {
      const port = Number(env.SMTP_PORT) || 587;
      const isPort465 = port === 465;

      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: port,
        secure: isPort465, // true for 465 (SSL), false for 587 (STARTTLS)
        requireTLS: !isPort465, // enforce STARTTLS for port 587
        auth: {
          user: env.SMTP_USER.trim(),
          pass: env.SMTP_PASS?.replace(/\s+/g, ''),
        },
        tls: {
          rejectUnauthorized: false,
          minVersion: 'TLSv1.2',
        },
        pool: true,
        maxConnections: 3,
        maxMessages: 100,
        rateDelta: 1000,
        rateLimit: 5,
      });

      console.log(`[EmailService] SMTP transporter initialized with ${env.SMTP_HOST}:${port} (secure: ${isPort465})`);
      return this.transporter;
    }

    // Development / Local fallback: instantaneous json transport with zero latency
    this.transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
    console.log('[EmailService] Local development JSON transport initialized.');
    return this.transporter;
  }

  /**
   * Dispatches a high-priority 2FA Verification OTP.
   * Optimized with anti-spam headers, hidden preheader, and matching text alternative
   * so it lands directly in the user's primary INBOX.
   */
  public static async sendVerificationOtp(to: string, otp: string, firstName: string): Promise<boolean> {
    try {
      const cleanSender = this.getCleanEmail();

      const htmlContent = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>ServiceHub Security Verification Code</title>
  <style type="text/css">
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table { border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; }
    .container { max-width: 520px; margin: 30px auto; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.07); }
    .header { background: linear-gradient(135deg, #E11D48 0%, #BE123C 100%); padding: 30px 24px; text-align: center; color: #FFFFFF; }
    .logo { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #FFFFFF; text-decoration: none; }
    .content { padding: 32px 28px; }
    .title { font-size: 20px; font-weight: 700; color: #0F172A; margin-top: 0; margin-bottom: 12px; }
    .text { font-size: 14px; line-height: 22px; color: #475569; margin-bottom: 20px; }
    .otp-box { background-color: #FFF1F2; border: 2px dashed #FECDD3; border-radius: 12px; padding: 22px 16px; text-align: center; margin: 24px 0; }
    .otp-code { font-size: 38px; font-weight: 800; letter-spacing: 12px; color: #E11D48; font-family: 'Courier New', Courier, monospace; margin-left: 12px; }
    .validity { font-size: 12px; color: #64748B; margin-top: 10px; font-weight: 600; }
    .notice-box { background-color: #F1F5F9; border-left: 3px solid #64748B; padding: 12px 16px; margin: 22px 0 10px 0; border-radius: 0 8px 8px 0; }
    .notice-text { font-size: 12px; color: #475569; line-height: 18px; margin: 0; }
    .footer { padding: 22px 28px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #64748B; line-height: 18px; }
    .footer a { color: #E11D48; text-decoration: none; }
  </style>
</head>
<body>
  <!-- Hidden Preheader for High Deliverability & Clean Inbox Snippet -->
  <div style="display:none;font-size:1px;color:#ffffff;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    Your one-time ServiceHub security verification code is ${otp}. Valid for 10 minutes.
  </div>

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center">
        <div class="container">
          <div class="header">
            <div class="logo">ServiceHub</div>
            <div style="font-size: 13px; opacity: 0.92; margin-top: 5px; color: #FFFFFF;">Everything You Need, Right at Your Door</div>
          </div>
          <div class="content">
            <h2 class="title">Hello ${firstName || 'there'},</h2>
            <p class="text">
              Thank you for choosing ServiceHub. To verify your email address and securely activate your account, please enter the following 6-digit One-Time Passcode (OTP):
            </p>

            <div class="otp-box">
              <div class="otp-code">${otp}</div>
              <div class="validity">Valid for 10 minutes</div>
            </div>

            <div class="notice-box">
              <p class="notice-text">
                <strong>Security Reminder:</strong> Never share this verification code with anyone. ServiceHub specialists and staff will never ask for your code or password.
              </p>
            </div>

            <p class="text" style="font-size: 13px; color: #64748B; margin-top: 18px; margin-bottom: 0;">
              If you did not make this registration or verification request, you can safely disregard this email.
            </p>
          </div>
          <div class="footer">
            <strong>ServiceHub Technologies Inc.</strong><br />
            Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka 560102, India<br />
            Helpline: <a href="tel:18007378423">1800-737-8423</a> &bull; Support: <a href="mailto:${cleanSender}">${cleanSender}</a><br /><br />
            This is an automated transactional security message. Please do not reply directly to this email.
          </div>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

      const plainTextContent = `Hello ${firstName || 'there'},

Your ServiceHub security verification code is: ${otp}

This one-time passcode is valid for 10 minutes.

Security Notice:
Never share this verification code with anyone. ServiceHub staff will never ask for your code over the phone, SMS, or email.

If you did not request this verification code, please disregard this email.

--
ServiceHub Technologies Inc.
Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka 560102, India
Helpline: 1800-737-8423 | Email: ${cleanSender}
Automated security notification.`;

      const messageId = await this.deliverMail({
        to,
        subject: `${otp} is your ServiceHub verification code`,
        text: plainTextContent,
        html: htmlContent,
        fromName: 'ServiceHub Security',
        headers: {
          'X-Priority': '1 (Highest)',
          'X-MSMail-Priority': 'High',
          'Importance': 'High',
          'Auto-Submitted': 'auto-generated',
          'X-Auto-Response-Suppress': 'All',
        },
      });

      console.log(
        `[EmailService] Verification OTP dispatched successfully to ${to} via ${this.isGmailApiConfigured() ? 'Gmail API' : 'SMTP'}. MessageId: ${messageId}`
      );
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send verification email:', error);
      return false;
    }
  }

  /**
   * Dispatches a Password Reset security code with transactional anti-spam headers.
   */
  public static async sendPasswordResetEmail(to: string, resetToken: string, firstName: string): Promise<boolean> {
    try {
      const cleanSender = this.getCleanEmail();

      const htmlContent = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>ServiceHub Password Reset</title>
  <style type="text/css">
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 0; }
    table { border-collapse: separate; width: 100%; }
    .container { max-width: 520px; margin: 30px auto; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.07); }
    .header { background: linear-gradient(135deg, #E11D48 0%, #BE123C 100%); padding: 30px 24px; text-align: center; color: #FFFFFF; }
    .logo { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #FFFFFF; text-decoration: none; }
    .content { padding: 32px 28px; }
    .title { font-size: 20px; font-weight: 700; color: #0F172A; margin-top: 0; margin-bottom: 12px; }
    .text { font-size: 14px; line-height: 22px; color: #475569; margin-bottom: 20px; }
    .token-box { background-color: #FFF1F2; border: 2px dashed #FECDD3; border-radius: 12px; padding: 20px 16px; text-align: center; margin: 24px 0; word-break: break-all; }
    .token-code { font-size: 22px; font-weight: 800; letter-spacing: 2px; color: #E11D48; font-family: 'Courier New', Courier, monospace; }
    .validity { font-size: 12px; color: #64748B; margin-top: 8px; font-weight: 600; }
    .notice-box { background-color: #F1F5F9; border-left: 3px solid #64748B; padding: 12px 16px; margin: 22px 0 10px 0; border-radius: 0 8px 8px 0; }
    .notice-text { font-size: 12px; color: #475569; line-height: 18px; margin: 0; }
    .footer { padding: 22px 28px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #64748B; line-height: 18px; }
    .footer a { color: #E11D48; text-decoration: none; }
  </style>
</head>
<body>
  <!-- Hidden Preheader -->
  <div style="display:none;font-size:1px;color:#ffffff;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    Your ServiceHub password reset security code is ${resetToken}. Valid for 60 minutes.
  </div>

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center">
        <div class="container">
          <div class="header">
            <div class="logo">ServiceHub Security</div>
            <div style="font-size: 13px; opacity: 0.92; margin-top: 5px; color: #FFFFFF;">Account Protection & Password Recovery</div>
          </div>
          <div class="content">
            <h2 class="title">Hello ${firstName || 'there'},</h2>
            <p class="text">
              We received a request to reset the password for your ServiceHub account. Use the following security code to complete your password update:
            </p>

            <div class="token-box">
              <div class="token-code">${resetToken}</div>
              <div class="validity">Valid for 60 minutes</div>
            </div>

            <div class="notice-box">
              <p class="notice-text">
                <strong>Security Reminder:</strong> If you did not request this password reset, please ignore this email. Your account remains completely secure.
              </p>
            </div>
          </div>
          <div class="footer">
            <strong>ServiceHub Technologies Inc.</strong><br />
            Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka 560102, India<br />
            Helpline: <a href="tel:18007378423">1800-737-8423</a> &bull; Support: <a href="mailto:${cleanSender}">${cleanSender}</a><br /><br />
            Automated security alert. Please do not reply directly to this email.
          </div>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

      const plainTextContent = `Hello ${firstName || 'there'},

Your ServiceHub password reset security code is: ${resetToken}

This code expires in 60 minutes.

Security Notice:
If you did not request a password reset, you can safely disregard this email. Your password will remain unchanged.

--
ServiceHub Technologies Inc.
Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka 560102, India
Helpline: 1800-737-8423 | Email: ${cleanSender}`;

      const messageId = await this.deliverMail({
        to,
        subject: `${resetToken} is your ServiceHub password reset code`,
        text: plainTextContent,
        html: htmlContent,
        fromName: 'ServiceHub Security',
        headers: {
          'X-Priority': '1 (Highest)',
          'X-MSMail-Priority': 'High',
          'Importance': 'High',
          'Auto-Submitted': 'auto-generated',
          'X-Auto-Response-Suppress': 'All',
        },
      });

      console.log(
        `[EmailService] Password reset email dispatched successfully to ${to} via ${this.isGmailApiConfigured() ? 'Gmail API' : 'SMTP'}. MessageId: ${messageId}`
      );
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send password reset email:', error);
      return false;
    }
  }

  /**
   * Dispatches the ServiceHub Club Welcome Email.
   * Fully compliant with Google & Yahoo 2024 Bulk Sender rules (List-Unsubscribe header,
   * CAN-SPAM address, anti-spam subject, no spam trigger words).
   */
  public static async sendNewsletterWelcomeEmail(to: string): Promise<boolean> {
    try {
      const cleanSender = this.getCleanEmail();

      const htmlContent = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>Welcome to The ServiceHub Club</title>
  <style type="text/css">
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FFF1F4; margin: 0; padding: 0; }
    table { border-collapse: separate; width: 100%; }
    .container { max-width: 560px; margin: 30px auto; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #FECDD3; overflow: hidden; box-shadow: 0 10px 30px rgba(190, 18, 60, 0.12); }
    .header { background: linear-gradient(135deg, #881337 0%, #BE123C 50%, #E11D48 100%); padding: 34px 28px; text-align: center; color: #FFFFFF; }
    .club-badge { display: inline-block; background: rgba(255, 255, 255, 0.18); border: 1px solid rgba(255, 255, 255, 0.35); padding: 5px 14px; border-radius: 9999px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 10px; color: #FFFFFF; }
    .logo { font-size: 30px; font-weight: 900; letter-spacing: -0.5px; margin-bottom: 4px; color: #FFFFFF; }
    .subhead { font-size: 14px; opacity: 0.95; font-weight: 500; color: #FFFFFF; }
    .content { padding: 34px 30px; color: #0F172A; }
    .headline { font-size: 22px; font-weight: 800; color: #881337; margin: 0 0 14px 0; line-height: 1.25; }
    .desc { font-size: 14px; line-height: 22px; color: #475569; margin-bottom: 22px; }
    .perk-box { background: linear-gradient(135deg, #FFF1F4 0%, #FFE4E8 100%); border: 1.5px dashed #BE123C; border-radius: 14px; padding: 20px; text-align: center; margin: 22px 0; }
    .voucher-title { font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #9F1239; text-transform: uppercase; }
    .voucher-code { font-size: 32px; font-weight: 900; letter-spacing: 4px; color: #BE123C; margin: 6px 0; font-family: 'Courier New', monospace; }
    .voucher-desc { font-size: 13px; color: #881337; font-weight: 600; }
    .grid-table { width: 100%; margin: 22px 0; }
    .grid-item { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; font-size: 12.5px; color: #334155; line-height: 1.45; }
    .grid-item strong { display: block; color: #0F172A; font-size: 13px; margin-bottom: 4px; }
    .cta-btn { display: inline-block; background: #E11D48; color: #FFFFFF !important; text-decoration: none; padding: 13px 32px; border-radius: 9999px; font-weight: 800; font-size: 14px; letter-spacing: 0.02em; margin-top: 10px; box-shadow: 0 4px 14px rgba(225, 29, 72, 0.4); text-align: center; }
    .footer { padding: 22px 30px; background-color: #0F172A; color: #94A3B8; text-align: center; font-size: 11.5px; line-height: 1.6; }
    .footer a { color: #FDA4AF; text-decoration: none; }
  </style>
</head>
<body>
  <!-- Hidden Preheader -->
  <div style="display:none;font-size:1px;color:#ffffff;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    Welcome to The ServiceHub Club. Access verified doorstep services with your exclusive member benefits and welcome voucher.
  </div>

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center">
        <div class="container">
          <div class="header">
            <div class="club-badge">Exclusive Member &bull; The ServiceHub Club</div>
            <div class="logo">ServiceHub</div>
            <div class="subhead">Quality doorstep service care has arrived</div>
          </div>
          <div class="content">
            <h1 class="headline">Welcome to The ServiceHub Club</h1>
            <p class="desc">
              You are officially on our insider member list. Whether you need an AC PowerJet deep servicing, a certified master electrician, an emergency plumber, or whole-house sanitization, ServiceHub provides background-verified specialists directly to your door.
            </p>

            <div class="perk-box">
              <div class="voucher-title">Your Exclusive 15% Welcome Voucher</div>
              <div class="voucher-code">CLUB15</div>
              <div class="voucher-desc">Apply code CLUB15 at checkout to enjoy 15% off your next doorstep service.</div>
            </div>

            <table role="presentation" border="0" cellpadding="0" cellspacing="6" class="grid-table">
              <tr>
                <td width="50%" valign="top" class="grid-item">
                  <strong>Rs 10,000 Doorstep Guarantee</strong>
                  Every booking is protected with our comprehensive damage protection warranty.
                </td>
                <td width="50%" valign="top" class="grid-item">
                  <strong>60-Second Instant Booking</strong>
                  Select verified specialists and convenient hourly slots in seconds.
                </td>
              </tr>
              <tr>
                <td width="50%" valign="top" class="grid-item">
                  <strong>Background Verified Pros</strong>
                  Skill-certified technicians with real-time GPS arrival tracking.
                </td>
                <td width="50%" valign="top" class="grid-item">
                  <strong>Secure Escrow Protection</strong>
                  Payment held safely until you confirm service completion via OTP.
                </td>
              </tr>
            </table>

            <div style="text-align: center; margin: 26px 0 10px 0;">
              <a href="http://localhost:5173/services" class="cta-btn">Book Your First Service Now &rarr;</a>
            </div>
          </div>

          <div class="footer">
            <strong>ServiceHub Technologies Inc.</strong><br />
            Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka 560102, India<br />
            Helpline: <a href="tel:18007378423">1800-737-8423</a> &bull; Support: <a href="mailto:${cleanSender}">${cleanSender}</a><br /><br />
            You received this email because you subscribed to The ServiceHub Club updates.<br />
            <a href="http://localhost:5173/services">Manage Email Preferences / Unsubscribe</a>
          </div>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

      const plainTextContent = `Welcome to The ServiceHub Club!

You're officially an insider member with access to verified doorstep services: AC PowerJet servicing, licensed plumbers, certified electricians, salon grooming, and deep cleaning.

Your Exclusive 15% Member Voucher:
Voucher Code: CLUB15
Apply code CLUB15 at checkout on http://localhost:5173/services to enjoy 15% off your next booking.

Member Guarantees:
• Rs 10,000 Doorstep Damage Guarantee on every booking
• 60-Second Instant Booking & Verified Hourly Slots
• Background & Police-Verified Specialists
• 100% Escrow Protection with OTP Completion Validation

--
ServiceHub Technologies Inc.
Plot No. 42, HSR Layout, Sector 4, Bengaluru, Karnataka 560102, India
Helpline: 1800-737-8423 | Support Email: ${cleanSender}
To manage your preferences or unsubscribe: http://localhost:5173/services`;

      const messageId = await this.deliverMail({
        to,
        subject: `Welcome to The ServiceHub Club - Your Member Benefits & Access`,
        text: plainTextContent,
        html: htmlContent,
        fromName: 'The ServiceHub Club',
        headers: {
          'List-Unsubscribe': `<mailto:${cleanSender}?subject=Unsubscribe>, <http://localhost:5173/services>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          'Precedence': 'bulk',
          'X-Auto-Response-Suppress': 'OOF, AutoReply',
        },
      });

      console.log(
        `[EmailService] Newsletter Club welcome email dispatched successfully to ${to} via ${this.isGmailApiConfigured() ? 'Gmail API' : 'SMTP'}. MessageId: ${messageId}`
      );
      return true;
    } catch (error) {
      console.error('[EmailService] Failed to send newsletter welcome email:', error);
      return false;
    }
  }
}
