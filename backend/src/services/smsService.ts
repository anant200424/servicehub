import { env } from '../config/env.js';

export class SmsService {
  /**
   * Dispatches an SMS verification OTP to the user's mobile number.
   * Supports production Fast2SMS / Twilio webhook or development simulated SMS dispatch.
   */
  public static async sendOtp(phone: string, otp: string): Promise<boolean> {
    const formattedPhone = phone.replace(/\D/g, '').slice(-10);

    try {
      console.log(`[SmsService] ==========================================`);
      console.log(`[SmsService] 📱 DISPATCHING SMS OTP TO: +91-${formattedPhone}`);
      console.log(`[SmsService] 🔐 6-DIGIT VERIFICATION CODE: ${otp}`);
      console.log(`[SmsService] ⏳ Valid for 10 minutes.`);
      console.log(`[SmsService] ==========================================`);

      // If third-party SMS gateway is configured (Fast2SMS / Twilio)
      if (process.env.FAST2SMS_API_KEY) {
        const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            authorization: process.env.FAST2SMS_API_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            route: 'otp',
            variables_values: otp,
            numbers: formattedPhone,
          }),
        });
        const result: any = await response.json();
        console.log(`[SmsService] Fast2SMS Gateway Dispatch Response:`, result);
        return result.return === true;
      }

      // Simulated real SMS carrier dispatch in development
      return true;
    } catch (error) {
      console.error('[SmsService] Failed to dispatch SMS:', error);
      return false;
    }
  }
}
