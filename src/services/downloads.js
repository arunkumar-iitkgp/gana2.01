// Offline download manager using expo-file-system (legacy API for compatibility with SDK 56).
// Each downloaded track is saved to {documentDirectory}/downloads/<trackId>.mp3
// Metadata about downloads (track title, artist, artwork etc.) is stored in AsyncStorage
// so we can render the Downloads list without hitting the network.

import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DIR = `${FileSystem.documentDirectory}downloads/`;
const META_KEY = (userId) => `gana@${userId || 'guest'}:downloads_meta`;

async function ensureDir() {
  try {
    const info = await FileSystem.getInfoAsync(DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });
    }
  } catch (e) {
    // ignore
  }
}

const fileFor = (trackId) => `${DIR}${trackId}.mp3`;

export async function isDownloaded(trackId) {
  try {
    const info = await FileSystem.getInfoAsync(fileFor(trackId));
    return !!info.exists;
  } catch (e) {
    return false;
  }
}

export async function localUriFor(trackId) {
  const has = await isDownloaded(trackId);
  return has ? fileFor(trackId) : null;
}

export async function getDownloadMeta(userId) {
  try {
    const raw = await AsyncStorage.getItem(META_KEY(userId));
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

async function saveDownloadMeta(userId, meta) {
  try {
    await AsyncStorage.setItem(META_KEY(userId), JSON.stringify(meta));
  } catch (e) {
    // ignore
  }
}

// track: normalized object { id, title, artist, artwork, duration, source }
// remoteUrl: the actual mp3 URL (already resolved from the streaming endpoint)
// onProgress: ({ progress: 0..1 }) => void
export async function downloadTrack(userId, track, remoteUrl, onProgress) {
  if (!track || !track.id || !remoteUrl) {
    throw new Error('downloadTrack: missing track or remoteUrl');
  }
  await ensureDir();
  const dest = fileFor(track.id);

  const callback = (snapshot) => {
    const total = snapshot.totalBytesExpectedToWrite || 0;
    const written = snapshot.totalBytesWritten || 0;
    const progress = total > 0 ? written / total : 0;
    if (onProgress) onProgress({ progress });
  };

  const downloader = FileSystem.createDownloadResumable(remoteUrl, dest, {}, callback);
  const result = await downloader.downloadAsync();
  if (!result || !result.uri) throw new Error('Download failed');

  const meta = await getDownloadMeta(userId);
  meta[String(track.id)] = {
    track: {
      id: track.id,
      title: track.title,
      artist: track.artist,
      artwork: track.artwork,
      duration: track.duration,
      source: track.source || 'audius',
    },
    uri: result.uri,
    downloadedAt: Date.now(),
  };
  await saveDownloadMeta(userId, meta);
  return result.uri;
}

export async function deleteDownload(userId, trackId) {
  try {
    const dest = fileFor(trackId);
    const info = await FileSystem.getInfoAsync(dest);
    if (info.exists) {
      await FileSystem.deleteAsync(dest, { idempotent: true });
    }
  } catch (e) {
    // ignore
  }
  const meta = await getDownloadMeta(userId);
  delete meta[String(trackId)];
  await saveDownloadMeta(userId, meta);
}

export async function listDownloads(userId) {
  const meta = await getDownloadMeta(userId);
  // Return newest first
  return Object.values(meta).sort((a, b) => (b.downloadedAt || 0) - (a.downloadedAt || 0));
}
