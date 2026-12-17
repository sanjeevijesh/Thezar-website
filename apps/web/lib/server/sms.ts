export interface SmsSendResult {
  sent: boolean;
  provider: 'MSG91' | 'TWILIO' | 'DEV_ONLY' | 'UNCONFIGURED';
  messageId?: string;
  error?: string;
}

export function isSmsProviderConfigured(): boolean {
  return Boolean(
    process.env.MSG91_AUTH_KEY ||
      (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER)
  );
}

export async function sendOtpSms(phone10Digits: string, otp: string): Promise<SmsSendResult> {
  const msg91Key = process.env.MSG91_AUTH_KEY;
  const msg91TemplateId = process.env.MSG91_TEMPLATE_ID;
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_FROM_NUMBER;

  if (msg91Key) {
    try {
      const res = await fetch('https://control.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          authkey: msg91Key,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          template_id: msg91TemplateId || undefined,
          mobile: `91${phone10Digits}`,
          otp,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        return { sent: false, provider: 'MSG91', error: `MSG91 gateway error: ${text}` };
      }
      const data = (await res.json()) as { request_id?: string };
      return { sent: true, provider: 'MSG91', messageId: data.request_id };
    } catch (err) {
      return {
        sent: false,
        provider: 'MSG91',
        error: err instanceof Error ? err.message : 'MSG91 request failed',
      };
    }
  }

  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const body = new URLSearchParams({
        To: `+91${phone10Digits}`,
        From: twilioFrom,
        Body: `Your THEZAR Events verification code is ${otp}. Valid for 5 minutes. Do not share this code.`,
      });
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      );
      if (!res.ok) {
        const text = await res.text();
        return { sent: false, provider: 'TWILIO', error: `Twilio error: ${text}` };
      }
      const data = (await res.json()) as { sid?: string };
      return { sent: true, provider: 'TWILIO', messageId: data.sid };
    } catch (err) {
      return {
        sent: false,
        provider: 'TWILIO',
        error: err instanceof Error ? err.message : 'Twilio request failed',
      };
    }
  }

  if (process.env.NODE_ENV === 'production') {
    return {
      sent: false,
      provider: 'UNCONFIGURED',
      error: 'SMS OTP provider is not configured for production. Configure MSG91 or Twilio credentials.',
    };
  }

  return { sent: true, provider: 'DEV_ONLY' };
}
