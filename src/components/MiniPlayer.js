import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import { usePlayer } from '../contexts/PlayerContext';
import { FALLBACK_ARTWORK } from '../data/localSongs';

export default function MiniPlayer({ onPress }) {
  const { currentTrack, status, togglePlay, next } = usePlayer();
  if (!currentTrack) return null;

  const art = currentTrack.artworkLocal
    ? currentTrack.artworkLocal
    : currentTrack.artwork
      ? { uri: currentTrack.artwork }
      : FALLBACK_ARTWORK;

  const progress =
    status?.duration && status.duration > 0
      ? Math.min(1, (status.currentTime || 0) / status.duration)
      : 0;

  return (
    <TouchableOpacity activeOpacity={0.92} onPress={onPress} style={styles.wrap}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>
      <Image source={art} style={styles.art} />
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={1}>{currentTrack.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{currentTrack.artist}</Text>
      </View>
      <TouchableOpacity onPress={togglePlay} style={styles.btn} hitSlop={8}>
        <FontAwesome name={status?.playing ? 'pause' : 'play'} size={18} color={theme.colors.text} />
      </TouchableOpacity>
      <TouchableOpacity onPress={next} style={styles.btn} hitSlop={8}>
        <FontAwesome name="forward" size={16} color={theme.colors.text} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 90,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34,34,36,0.96)',
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: 8,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
  },
  progressTrack: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
  },
  art: {
    width: 48, height: 48, borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceElevated,
  },
  meta: { flex: 1, paddingHorizontal: 12, minWidth: 0 },
  title: { color: theme.colors.text, fontSize: 14, fontWeight: '700' },
  artist: { color: theme.colors.muted, fontSize: 12, marginTop: 2 },
  btn: {
    width: 40, height: 40, alignItems: 'center', justifyContent: 'center',
  },
});
