import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { streamUrlFor } from '../services/audius';
import { localUriFor } from '../services/downloads';
import { pushRecent, cacheTracks } from '../services/storage';

const PlayerContext = createContext(null);

// Resolve a playable source for a track.
//  - source === 'local'    -> require()'d module (already a number)
//  - source === 'audius'   -> use offline file if downloaded, else stream URL
async function resolveSource(track) {
  if (!track) return null;
  if (track.source === 'local' && track.localSource != null) {
    return track.localSource;
  }
  if (track.source === 'audius') {
    const offline = await localUriFor(track.id);
    if (offline) return { uri: offline };
    const url = await streamUrlFor(track.id);
    return { uri: url };
  }
  if (track.uri) return { uri: track.uri };
  return null;
}

export function PlayerProvider({ children, userId }) {
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);

  const [queue, setQueue] = useState([]);            // array of normalized tracks
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0);   // 0 off, 1 all, 2 one
  const lastPlayedTrackId = useRef(null);

  const currentTrack = currentIndex >= 0 ? queue[currentIndex] : null;

  // Background playback flag.
  useEffect(() => {
    if (player) player.staysActiveInBackground = true;
  }, [player]);

  // When the current track changes, resolve its source and play.
  useEffect(() => {
    let cancelled = false;
    if (!currentTrack) return;
    (async () => {
      try {
        const src = await resolveSource(currentTrack);
        if (cancelled || !src) return;
        player.replace(src);
        player.play();
        // Record recent + cache for offline rendering.
        if (currentTrack.id !== lastPlayedTrackId.current) {
          lastPlayedTrackId.current = currentTrack.id;
          pushRecent(userId, String(currentTrack.id));
          cacheTracks([currentTrack]);
        }
      } catch (e) {
        // ignore - error surfaced through status.error
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentTrack, player, userId]);

  // Auto-advance on track end. Use a ref so we always have the latest handler
  // without needing it in the deps array.
  const handleNextRef = useRef(() => {});
  useEffect(() => {
    if (status?.didJustFinish) handleNextRef.current();
  }, [status?.didJustFinish]);

  const playTracks = useCallback((tracks, startIndex = 0) => {
    if (!tracks || !tracks.length) return;
    setQueue(tracks);
    setCurrentIndex(Math.max(0, Math.min(startIndex, tracks.length - 1)));
  }, []);

  const playTrack = useCallback((track) => {
    setQueue([track]);
    setCurrentIndex(0);
  }, []);

  const togglePlay = useCallback(() => {
    if (!player) return;
    if (status?.playing) player.pause();
    else player.play();
  }, [player, status?.playing]);

  // Pause playback (used when other media like audiobooks take over).
  const pause = useCallback(() => {
    if (player && status?.playing) player.pause();
  }, [player, status?.playing]);

  const handleNext = useCallback(() => {
    if (!queue.length) return;
    if (repeatMode === 2) {
      player.seekTo(0);
      player.play();
      return;
    }
    if (isShuffle && queue.length > 1) {
      let next;
      do {
        next = Math.floor(Math.random() * queue.length);
      } while (next === currentIndex);
      setCurrentIndex(next);
      return;
    }
    if (currentIndex >= queue.length - 1) {
      if (repeatMode === 1) setCurrentIndex(0);
      else {
        player.pause();
        player.seekTo(0);
      }
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [queue, currentIndex, isShuffle, repeatMode, player]);

  // Keep ref synced with the latest handleNext.
  useEffect(() => {
    handleNextRef.current = handleNext;
  }, [handleNext]);

  const handlePrev = useCallback(() => {
    if (!queue.length) return;
    if ((status?.currentTime || 0) > 3) {
      player.seekTo(0);
      return;
    }
    setCurrentIndex((i) => (i - 1 + queue.length) % queue.length);
  }, [queue, player, status?.currentTime]);

  const seek = useCallback((seconds) => {
    if (player) player.seekTo(seconds);
  }, [player]);

  const value = useMemo(
    () => ({
      player,
      status,
      queue,
      currentIndex,
      currentTrack,
      isShuffle,
      repeatMode,
      setIsShuffle,
      setRepeatMode,
      playTracks,
      playTrack,
      togglePlay,
      pause,
      next: handleNext,
      prev: handlePrev,
      seek,
    }),
    [player, status, queue, currentIndex, currentTrack, isShuffle, repeatMode, playTracks, playTrack, togglePlay, pause, handleNext, handlePrev, seek]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
