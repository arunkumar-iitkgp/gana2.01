import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  getPlaylists,
  createPlaylist as createPl,
  addTrackToPlaylist as addTrack,
  removeTrackFromPlaylist as removeTrack,
  deletePlaylist as deletePl,
  getRecents,
  getFavorites,
  toggleFavorite as toggleFav,
  cacheTracks,
} from '../services/storage';
import {
  listDownloads,
  downloadTrack as dlTrack,
  deleteDownload as dlDelete,
} from '../services/downloads';
import { streamUrlFor } from '../services/audius';

const LibraryContext = createContext(null);

export function LibraryProvider({ children, userId }) {
  const [playlists, setPlaylists] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [downloadingIds, setDownloadingIds] = useState({}); // { [trackId]: progress }
  const [recents, setRecents] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const refresh = useCallback(async () => {
    const [pl, dl, rc, fv] = await Promise.all([
      getPlaylists(userId),
      listDownloads(userId),
      getRecents(userId),
      getFavorites(userId),
    ]);
    setPlaylists(pl);
    setDownloads(dl);
    setRecents(rc);
    setFavorites(fv);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Playlist actions. Returns the newly created playlist object.
  const createPlaylist = useCallback(async (name) => {
    const newPl = await createPl(userId, name);
    setPlaylists(await getPlaylists(userId));
    return newPl;
  }, [userId]);

  const addToPlaylist = useCallback(async (playlistId, track) => {
    if (track) cacheTracks([track]);
    await addTrack(userId, playlistId, String(track.id));
    setPlaylists(await getPlaylists(userId));
  }, [userId]);

  const removeFromPlaylist = useCallback(async (playlistId, trackId) => {
    await removeTrack(userId, playlistId, String(trackId));
    setPlaylists(await getPlaylists(userId));
  }, [userId]);

  const deletePlaylist = useCallback(async (playlistId) => {
    await deletePl(userId, playlistId);
    setPlaylists(await getPlaylists(userId));
  }, [userId]);

  // Favorites
  const toggleFavorite = useCallback(async (track) => {
    if (track) cacheTracks([track]);
    const next = await toggleFav(userId, String(track.id));
    setFavorites(next);
  }, [userId]);

  // Downloads
  const downloadTrack = useCallback(async (track) => {
    if (!track) return;
    if (track.source !== 'audius') return; // only remote tracks need downloading
    setDownloadingIds((prev) => ({ ...prev, [track.id]: 0 }));
    try {
      const url = await streamUrlFor(track.id);
      await dlTrack(userId, track, url, ({ progress }) => {
        setDownloadingIds((prev) => ({ ...prev, [track.id]: progress }));
      });
      cacheTracks([track]);
      setDownloads(await listDownloads(userId));
    } catch (e) {
      // surface to UI via removed state
    } finally {
      setDownloadingIds((prev) => {
        const next = { ...prev };
        delete next[track.id];
        return next;
      });
    }
  }, [userId]);

  const removeDownload = useCallback(async (trackId) => {
    await dlDelete(userId, trackId);
    setDownloads(await listDownloads(userId));
  }, [userId]);

  const downloadedIds = downloads.map((d) => String(d.track?.id));

  const value = {
    playlists,
    downloads,
    downloadedIds,
    downloadingIds,
    recents,
    favorites,
    refresh,
    createPlaylist,
    addToPlaylist,
    removeFromPlaylist,
    deletePlaylist,
    toggleFavorite,
    downloadTrack,
    removeDownload,
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
