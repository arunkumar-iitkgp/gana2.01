import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import SongRow from '../components/SongRow';
import { searchTracks } from '../services/audius';
import { usePlayer } from '../contexts/PlayerContext';
import { useLibrary } from '../contexts/LibraryContext';

const CATEGORIES = [
  { key: 'hindi',     label: 'Hindi',     query: 'hindi',     gradient: ['#FA2D48', '#7B1FA2'] },
  { key: 'punjabi',   label: 'Punjabi',   query: 'punjabi',   gradient: ['#11998E', '#38EF7D'] },
  { key: 'bollywood', label: 'Bollywood', query: 'bollywood', gradient: ['#FF6A88', '#FF99AC'] },
  { key: 'bhojpuri',  label: 'Bhojpuri',  query: 'bhojpuri',  gradient: ['#1E3C72', '#2A5298'] },
  { key: 'desi',      label: 'Desi',      query: 'desi',      gradient: ['#243949', '#517FA4'] },
  { key: 'tamil',     label: 'Tamil',     query: 'tamil',     gradient: ['#141E30', '#243B55'] },
];

export default function BrowseScreen() {
  const { playTracks, currentTrack } = usePlayer();
  const { favorites, toggleFavorite, downloadTrack, downloadingIds, downloadedIds } = useLibrary();

  const [active, setActive] = useState('hindi');
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (key) => {
    const cat = CATEGORIES.find((c) => c.key === key);
    if (!cat) return;
    setLoading(true);
    const result = await searchTracks(cat.query, { limit: 30 });
    setTracks(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    load(active);
  }, [active, load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load(active);
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.eyebrow}>Browse</Text>
        <Text style={styles.title}>Categories</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {CATEGORIES.map((c) => {
          const isActive = c.key === active;
          return (
            <TouchableOpacity
              key={c.key}
              activeOpacity={0.85}
              onPress={() => setActive(c.key)}
              style={styles.chipWrap}
            >
              <LinearGradient
                colors={c.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.chip, isActive && styles.chipActive]}
              >
                <Text style={styles.chipLabel}>{c.label}</Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.list, { paddingBottom: currentTrack ? 200 : 80 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.accent} />
        }
      >
        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator color={theme.colors.accent} />
            <Text style={styles.loadingText}>Loading from Audius…</Text>
          </View>
        ) : tracks.length === 0 ? (
          <View style={styles.emptyWrap}>
            <FontAwesome name="music" size={42} color={theme.colors.muted} />
            <Text style={styles.emptyTitle}>No tracks found on Audius</Text>
            <Text style={styles.emptyText}>
              Audius has a smaller library than mainstream services. Try another category.
            </Text>
          </View>
        ) : (
          tracks.map((t, i) => (
            <SongRow
              key={t.id}
              index={i}
              track={t}
              isActive={currentTrack?.id === t.id}
              onPress={() => playTracks(tracks, i)}
              isFavorite={favorites.includes(String(t.id))}
              onFavorite={() => toggleFavorite(t)}
              onDownload={() => downloadTrack(t)}
              isDownloaded={downloadedIds.includes(String(t.id))}
              downloadProgress={downloadingIds[t.id]}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  headerWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  eyebrow: {
    color: theme.colors.accent, fontSize: 11, fontWeight: '800',
    textTransform: 'uppercase', letterSpacing: 0.6,
  },
  title: { color: theme.colors.text, fontSize: 32, fontWeight: '900', marginTop: 2 },
  chipsRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  chipWrap: { marginRight: 10, borderRadius: theme.radius.lg, overflow: 'hidden' },
  chip: {
    paddingHorizontal: 18, height: 56, minWidth: 110,
    alignItems: 'flex-start', justifyContent: 'flex-end',
    paddingBottom: 10, borderRadius: theme.radius.lg,
  },
  chipActive: {
    borderWidth: 2, borderColor: theme.colors.text,
  },
  chipLabel: { color: theme.colors.text, fontSize: 15, fontWeight: '900' },
  list: { paddingHorizontal: 12, paddingTop: 8 },
  loaderWrap: { paddingVertical: 60, alignItems: 'center' },
  loadingText: { color: theme.colors.muted, marginTop: 12, fontSize: 13 },
  emptyWrap: { paddingVertical: 60, alignItems: 'center', paddingHorizontal: 24 },
  emptyTitle: { color: theme.colors.text, fontSize: 18, fontWeight: '800', marginTop: 14 },
  emptyText: { color: theme.colors.muted, fontSize: 13, marginTop: 8, textAlign: 'center', lineHeight: 19 },
});
