import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import theme from '../theme';
import { FALLBACK_ARTWORK } from '../data/localSongs';

export default function SongCard({ track, onPress, size = 156 }) {
  if (!track) return null;
  const art = track.artworkLocal
    ? track.artworkLocal
    : track.artwork
      ? { uri: track.artwork }
      : FALLBACK_ARTWORK;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.card, { width: size }]}>
      <Image source={art} style={[styles.art, { width: size, height: size }]} />
      <Text style={styles.title} numberOfLines={1}>{track.title}</Text>
      <Text style={styles.artist} numberOfLines={1}>{track.artist}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginRight: 12,
  },
  art: {
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceElevated,
    marginBottom: 8,
  },
  title: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  artist: {
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
});
