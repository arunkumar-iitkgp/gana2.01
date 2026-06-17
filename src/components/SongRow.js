import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import { FALLBACK_ARTWORK } from '../data/localSongs';

const formatTime = (s) => {
  if (!s) return '';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

export default function SongRow({
  track,
  isActive,
  index,
  onPress,
  onFavorite,
  isFavorite,
  onDownload,
  isDownloaded,
  downloadProgress,
  onMore,
}) {
  if (!track) return null;
  const artworkSource = track.artworkLocal
    ? track.artworkLocal
    : track.artwork
      ? { uri: track.artwork }
      : FALLBACK_ARTWORK;

  const isDownloading = downloadProgress !== undefined && downloadProgress !== null;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[styles.row, isActive && styles.rowActive]}
    >
      {typeof index === 'number' && (
        <Text style={styles.indexText}>{index + 1}</Text>
      )}
      <Image source={artworkSource} style={styles.art} />
      <View style={styles.meta}>
        <Text style={[styles.title, isActive && styles.titleActive]} numberOfLines={1}>
          {track.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {track.artist}
          {track.duration ? ` • ${formatTime(track.duration)}` : ''}
        </Text>
      </View>

      <View style={styles.actions}>
        {onDownload && track.source === 'audius' && (
          <TouchableOpacity onPress={onDownload} hitSlop={10} style={styles.iconButton}>
            {isDownloading ? (
              <ActivityIndicator color={theme.colors.accent} size="small" />
            ) : isDownloaded ? (
              <FontAwesome name="check-circle" size={18} color={theme.colors.success} />
            ) : (
              <FontAwesome name="arrow-circle-down" size={18} color={theme.colors.muted} />
            )}
          </TouchableOpacity>
        )}
        {onFavorite && (
          <TouchableOpacity onPress={onFavorite} hitSlop={10} style={styles.iconButton}>
            <FontAwesome
              name={isFavorite ? 'heart' : 'heart-o'}
              size={16}
              color={isFavorite ? theme.colors.accent : theme.colors.muted}
            />
          </TouchableOpacity>
        )}
        {onMore && (
          <TouchableOpacity onPress={onMore} hitSlop={10} style={styles.iconButton}>
            <FontAwesome name="ellipsis-h" size={16} color={theme.colors.muted} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: theme.radius.md,
  },
  rowActive: {
    backgroundColor: 'rgba(250,45,72,0.12)',
  },
  indexText: {
    width: 22,
    color: theme.colors.muted,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  art: {
    width: 50,
    height: 50,
    borderRadius: theme.radius.sm,
    marginHorizontal: 10,
    backgroundColor: theme.colors.surfaceElevated,
  },
  meta: { flex: 1, minWidth: 0 },
  title: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  titleActive: { color: theme.colors.accent },
  artist: {
    color: theme.colors.muted,
    fontSize: 13,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 8,
  },
  iconButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
});
