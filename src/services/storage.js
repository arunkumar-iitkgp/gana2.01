// Per-user AsyncStorage helpers. Each key is namespaced by the current user id
// so different signed-in users on the same device get their own library.

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  playlists: 'playlists',
  downloads: 'downloads',
  recents: 'recents',
  favorites: 'favorites',
};

const userKey = (userId, key) => `gana@${userId || 'guest'}:${key}`;

async function readJSON(userId, key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(userKey(userId, key));
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

async function writeJSON(userId, key, value) {
  try {
    await AsyncStorage.setItem(userKey(userId, key), JSON.stringify(value));
  } catch (e) {
    // ignore write errors
  }
}

// ---------- Playlists ----------
// Shape: [{ id, name, createdAt, trackIds: [string] }]
export const getPlaylists = (userId) => readJSON(userId, KEYS.playlists, []);
export const savePlaylists = (userId, playlists) => writeJSON(userId, KEYS.playlists, playlists);

export async function createPlaylist(userId, name) {
  const playlists = await getPlaylists(userId);
  const playlist = {
    id: `pl_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
    name: name || 'New Playlist',
    createdAt: Date.now(),
    trackIds: [],
  };
  const next = [playlist, ...playlists];
  await savePlaylists(userId, next);
  return playlist;
}

export async function addTrackToPlaylist(userId, playlistId, trackId) {
  const playlists = await getPlaylists(userId);
  const next = playlists.map((p) =>
    p.id === playlistId && !p.trackIds.includes(trackId)
      ? { ...p, trackIds: [...p.trackIds, trackId] }
      : p
  );
  await savePlaylists(userId, next);
  return next;
}

export async function removeTrackFromPlaylist(userId, playlistId, trackId) {
  const playlists = await getPlaylists(userId);
  const next = playlists.map((p) =>
    p.id === playlistId ? { ...p, trackIds: p.trackIds.filter((id) => id !== trackId) } : p
  );
  await savePlaylists(userId, next);
  return next;
}

export async function deletePlaylist(userId, playlistId) {
  const playlists = await getPlaylists(userId);
  const next = playlists.filter((p) => p.id !== playlistId);
  await savePlaylists(userId, next);
  return next;
}

// ---------- Track cache (so we can render saved tracks even if API is offline) ----------
const TRACK_CACHE_KEY = 'gana:track_cache';

export async function cacheTracks(tracks) {
  try {
    const raw = await AsyncStorage.getItem(TRACK_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    tracks.forEach((t) => {
      if (t && t.id) map[String(t.id)] = t;
    });
    await AsyncStorage.setItem(TRACK_CACHE_KEY, JSON.stringify(map));
  } catch (e) {
    // ignore
  }
}

export async function getCachedTracks(ids) {
  try {
    const raw = await AsyncStorage.getItem(TRACK_CACHE_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw);
    return ids.map((id) => map[String(id)]).filter(Boolean);
  } catch (e) {
    return [];
  }
}

// ---------- Recents ----------
export const getRecents = (userId) => readJSON(userId, KEYS.recents, []);

export async function pushRecent(userId, trackId) {
  if (!trackId) return;
  const recents = await readJSON(userId, KEYS.recents, []);
  const next = [trackId, ...recents.filter((id) => id !== trackId)].slice(0, 30);
  await writeJSON(userId, KEYS.recents, next);
}

// ---------- Favorites ----------
export const getFavorites = (userId) => readJSON(userId, KEYS.favorites, []);

export async function toggleFavorite(userId, trackId) {
  const favs = await getFavorites(userId);
  const next = favs.includes(trackId) ? favs.filter((id) => id !== trackId) : [trackId, ...favs];
  await writeJSON(userId, KEYS.favorites, next);
  return next;
}
