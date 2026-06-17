// Audius API wrapper (free, open music streaming network).
// Docs: https://docs.audius.co
// We attribute requests with app_name as recommended.

const APP_NAME = 'gana20';
// Optional API key (Audius free plan). Pass via EXPO_PUBLIC_AUDIUS_API_KEY.
const API_KEY = process.env.EXPO_PUBLIC_AUDIUS_API_KEY || '';

let cachedHost = null;
let hostFetchedAt = 0;
const HOST_TTL_MS = 30 * 60 * 1000; // 30 minutes

const headers = () => {
  const h = { Accept: 'application/json' };
  if (API_KEY) h['X-API-KEY'] = API_KEY;
  return h;
};

// Pick a healthy discovery node from the Audius network.
async function getHost() {
  const now = Date.now();
  if (cachedHost && now - hostFetchedAt < HOST_TTL_MS) return cachedHost;
  try {
    const res = await fetch('https://api.audius.co');
    const json = await res.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    if (list.length) {
      cachedHost = list[Math.floor(Math.random() * list.length)];
      hostFetchedAt = now;
      return cachedHost;
    }
  } catch (e) {
    // fall through to default
  }
  cachedHost = 'https://discoveryprovider.audius.co';
  hostFetchedAt = now;
  return cachedHost;
}

const url = (host, path, params = {}) => {
  const qs = new URLSearchParams({ app_name: APP_NAME, ...params }).toString();
  return `${host}/v1${path}?${qs}`;
};

// Normalize an Audius track into the shape our UI uses everywhere.
export function normalizeTrack(t) {
  if (!t) return null;
  const artwork =
    t.artwork?.['480x480'] ||
    t.artwork?.['150x150'] ||
    t.artwork?.['1000x1000'] ||
    null;
  return {
    id: t.id,
    title: t.title,
    artist: t.user?.name || t.user?.handle || 'Unknown artist',
    artistHandle: t.user?.handle,
    artistId: t.user?.id,
    duration: t.duration || 0,
    artwork,
    genre: t.genre,
    mood: t.mood,
    playCount: t.play_count,
    favoriteCount: t.favorite_count,
    source: 'audius',
  };
}

export async function streamUrlFor(trackId) {
  const host = await getHost();
  // The /stream endpoint returns a 302 to the actual mp3 file. expo-audio follows it natively.
  const params = new URLSearchParams({ app_name: APP_NAME });
  if (API_KEY) params.set('api_key', API_KEY);
  return `${host}/v1/tracks/${trackId}/stream?${params.toString()}`;
}

export async function searchTracks(query, { limit = 25 } = {}) {
  if (!query || !query.trim()) return [];
  const host = await getHost();
  try {
    const res = await fetch(url(host, '/tracks/search', { query, limit }), { headers: headers() });
    if (!res.ok) return [];
    const json = await res.json();
    return (json?.data || []).map(normalizeTrack).filter(Boolean);
  } catch (e) {
    return [];
  }
}

export async function getTrending({ time = 'week', limit = 20, genre } = {}) {
  const host = await getHost();
  try {
    const params = { time, limit };
    if (genre) params.genre = genre;
    const res = await fetch(url(host, '/tracks/trending', params), { headers: headers() });
    if (!res.ok) return [];
    const json = await res.json();
    return (json?.data || []).slice(0, limit).map(normalizeTrack).filter(Boolean);
  } catch (e) {
    return [];
  }
}

// Convenience helpers for the Browse screen.
export const getHindiTracks = (opts) => searchTracks('hindi', opts);
export const getPunjabiTracks = (opts) => searchTracks('punjabi', opts);
export const getBollywoodTracks = (opts) => searchTracks('bollywood', opts);
export const getDesiTracks = (opts) => searchTracks('desi', opts);
