import { NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/lib/server/auth';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get('code');
    if (!code) {
      return NextResponse.json({ success: false, error: 'Certificate code is required' }, { status: 400 });
    }
    const cert = await dbCommerce.verifyCertificate(code);
    if (!cert) {
      return NextResponse.json({ success: false, valid: false, error: 'Certificate not found or revoked' }, { status: 404 });
    }
    return NextResponse.json({ success: true, valid: true, certificate: cert });
  } catch (err) {
    return handleApiError(err, 'Certificate verification failed');
  }
}
