import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedContext, handleApiError } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function GET() {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }
    const favouriteIds = await db.listUserFavourites(ctx.user.id);
    return NextResponse.json({ success: true, favouriteIds });
  } catch (err) {
    return handleApiError(err, 'Failed to load favourites');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }
    const { eventId } = await req.json();
    if (!eventId) {
      return NextResponse.json({ success: false, error: 'eventId is required' }, { status: 400 });
    }
    const isSaved = await db.toggleFavourite(ctx.user.id, eventId);
    return NextResponse.json({ success: true, isSaved });
  } catch (err) {
    return handleApiError(err, 'Failed to toggle favourite');
  }
}
