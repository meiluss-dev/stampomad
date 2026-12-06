import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { searchPublicTrips } from '@/lib/public-trips';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/public-trips?q=peru 2011 — search published trips (newest trip first).
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').slice(0, 80);
  const trips = await searchPublicTrips(supabase, q);
  return NextResponse.json({ trips });
}
