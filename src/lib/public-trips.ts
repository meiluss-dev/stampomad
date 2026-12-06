import type { SupabaseClient } from '@supabase/supabase-js';
import { countryNames } from '@/lib/countries';

export const PUBLIC_TRIP_COLUMNS =
  'id, name, code, continent, emoji, start_date, end_date, days, cities, user_id, cover_url, rating';

export interface PublicTripRow {
  id: number;
  name: string;
  code: string;
  continent: string;
  emoji: string | null;
  start_date: string | null;
  end_date: string | null;
  days: number | null;
  cities: string | null;
  user_id: string;
  cover_url: string | null;
  rating: number | null;
}

/** Attach owner profile + photos to published trip rows, in the shape the landing/explore cards use. */
export async function hydratePublicTrips(supabase: SupabaseClient, rows: PublicTripRow[]) {
  if (rows.length === 0) return [];

  const ownerIds = [...new Set(rows.map(t => t.user_id))];
  const tripIds = rows.map(t => t.id);
  const [{ data: profiles }, { data: photoRows }] = await Promise.all([
    supabase.from('user_profiles').select('user_id, username, display_name, avatar_url').in('user_id', ownerIds),
    supabase.from('trip_photos').select('trip_id, photo_url').in('trip_id', tripIds).not('photo_url', 'is', null),
  ]);

  const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));
  const photoMap = new Map<number, string[]>();
  for (const p of photoRows || []) {
    if (!p.photo_url) continue;
    const arr = photoMap.get(p.trip_id) || [];
    arr.push(p.photo_url);
    photoMap.set(p.trip_id, arr);
  }

  return rows.map(t => {
    const profile = profileMap.get(t.user_id);
    const photos = photoMap.get(t.id) || [];
    return {
      id: t.id,
      name: t.name,
      code: t.code,
      continent: t.continent,
      emoji: t.emoji || '✈️',
      start: t.start_date,
      end: t.end_date,
      days: t.days || 0,
      cities: t.cities || '',
      username: profile?.username || null,
      displayName: profile?.display_name || null,
      avatarUrl: profile?.avatar_url || null,
      photos,
      coverPhoto: photos[0] || t.cover_url || null,
      rating: t.rating || 0,
    };
  });
}

const CONTINENTS = ['Europe', 'Asia', 'Africa', 'Americas', 'Oceania'];

/**
 * Search published trips. Free text matches trip name, cities, country (name or code),
 * continent and traveler (username / display name); a 4-digit token filters by year.
 * Results are newest trip first.
 */
export async function searchPublicTrips(supabase: SupabaseClient, raw: string, limit = 24) {
  // Strip characters that would break PostgREST's or() filter syntax.
  const cleaned = raw.replace(/[,()%*"'\\]/g, ' ').trim();
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const years = tokens.filter(t => /^(19|20)\d{2}$/.test(t));
  const text = tokens.filter(t => !years.includes(t)).join(' ');

  let query = supabase
    .from('trips')
    .select(PUBLIC_TRIP_COLUMNS)
    .eq('published', true)
    .eq('quick_pin', false);

  if (years.length) {
    const y = years[0];
    query = query.gte('start_date', `${y}-01-01`).lte('start_date', `${y}-12-31`);
  }

  if (text) {
    const lower = text.toLowerCase();
    const codes = Object.entries(countryNames)
      .filter(([code, name]) => name.toLowerCase().includes(lower) || code.toLowerCase() === lower)
      .map(([code]) => code);
    const continents = CONTINENTS.filter(c => c.toLowerCase().includes(lower));

    const { data: users } = await supabase
      .from('user_profiles')
      .select('user_id')
      .or(`username.ilike.%${text}%,display_name.ilike.%${text}%`)
      .limit(50);
    const userIds = (users || []).map(u => u.user_id);

    const ors = [`name.ilike.%${text}%`, `cities.ilike.%${text}%`];
    if (codes.length) ors.push(`code.in.(${codes.join(',')})`);
    if (continents.length) ors.push(`continent.in.(${continents.join(',')})`);
    if (userIds.length) ors.push(`user_id.in.(${userIds.join(',')})`);
    query = query.or(ors.join(','));
  }

  const { data } = await query
    .order('start_date', { ascending: false, nullsFirst: false })
    .limit(limit);

  return hydratePublicTrips(supabase, (data || []) as PublicTripRow[]);
}
