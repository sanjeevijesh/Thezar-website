import crypto from 'node:crypto';
import type { QRTokenPayload } from '@thezar/shared';

export function generateSecureQRToken(payload: QRTokenPayload, secret: string): string {
  const jsonPayload = JSON.stringify(payload);
  const base64Payload = Buffer.from(jsonPayload).toString('base64url');
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(base64Payload);
  const signature = hmac.digest('base64url');
  return `${base64Payload}.${signature}`;
}

export function verifySecureQRToken(token: string, secret: string): QRTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [base64Payload, signature] = parts;
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(base64Payload);
    const expectedSignature = hmac.digest('base64url');

    if (crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      const json = Buffer.from(base64Payload, 'base64url').toString('utf8');
      return JSON.parse(json) as QRTokenPayload;
    }
    return null;
  } catch {
    return null;
  }
}

