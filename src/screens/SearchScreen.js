import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import SongRow from '../components/SongRow';
import { searchTracks } from '../services/audius';
import { LOCAL_SONGS } from '../data/localSongs';
import { usePlayer } from '../contexts/PlayerContext';
import { useLibrary } from '../contexts/LibraryContext';

const SUGGESTIONS = ['Hindi', 'Punjabi', 'Bollywood', 'Bhojpuri', 'Tamil', 'Desi'];

export default function SearchScreen() {
  const { playTracks, currentTrack } = usePlayer();
  const { favorites, toggleFavorite, downloadTrack, downloadingIds, downloadedIds } = useLibrary();
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const localResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return LOCAL_SONGS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        (s.language || '').toLowerCase().includes(q)
    );
  }, [query]);

  // Debounced remote search
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setRemoteResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      const r = await searchTracks(q, { limit: 25 });
      setRemoteResults(r);
      setLoading(false);
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const showSuggestions = !query.trim();

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchBar}>
          <FontAwesome name="search" size={14} color={theme.colors.muted} />
          <TextInput
            style={styles.input}
            placeholder="Songs, artists, genres"
            placeholderTextColor={theme.colors.muted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {!!query && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <FontAwesome name="times-circle" size={16} color={theme.colors.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.results, { paddingBottom: currentTrack ? 200 : 60 }]}
        keyboardShouldPersistTaps="handled"
      >
        {showSuggestions ? (
          <View style={{ paddingHorizontal: 16 }}>
            <Text style={styles.suggestTitle}>Browse Categories</Text>
            <View style={styles.suggestRow}>
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity key={s} onPress={() => setQuery(s)} style={styles.suggestChip}>
                  <Text style={styles.suggestText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <>
            {localResults.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>From your library</Text>
                {localResults.map((t, i) => (
                  <SongRow
                    key={t.id}
                    track={t}
                    isActive={currentTrack?.id === t.id}
                    onPress={() => playTracks(localResults, i)}
                    isFavorite={favorites.includes(String(t.id))}
                    onFavorite={() => toggleFavorite(t)}
                  />
                ))}
              </View>
            )}

            <View>
              <Text style={styles.sectionTitle}>From Audius</Text>
              {loading ? (
                <View style={styles.loaderRow}>
                  <ActivityIndicator color={theme.colors.accent} />
                  <Text style={styles.loaderText}>Searching…</Text>
                </View>
              ) : remoteResults.length === 0 ? (
                <Text style={styles.emptyText}>No matches on Audius. Try another query.</Text>
              ) : (
                remoteResults.map((t, i) => (
                  <SongRow
                    key={t.id}
                    track={t}
                    isActive={currentTrack?.id === t.id}
                    onPress={() => playTracks(remoteResults, i)}
                    isFavorite={favorites.includes(String(t.id))}
                    onFavorite={() => toggleFavorite(t)}
                    onDownload={() => downloadTrack(t)}
                    isDownloaded={downloadedIds.includes(String(t.id))}
                    downloadProgress={downloadingIds[t.id]}
                  />
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  headerWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title: { color: theme.colors.text, fontSize: 32, fontWeight: '900' },
  searchBar: {
    marginTop: 12,
    height: 44, borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceElevated,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8,
  },
  input: { flex: 1, color: theme.colors.text, fontSize: 15 },
  results: { paddingHorizontal: 12, paddingTop: 4 },
  sectionTitle: {
    color: theme.colors.text, fontSize: 16, fontWeight: '800',
    paddingHorizontal: 4, marginTop: 16, marginBottom: 8,
  },
  loaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
  loaderText: { color: theme.colors.muted, fontSize: 13 },
  emptyText: { color: theme.colors.muted, paddingHorizontal: 8, paddingVertical: 12 },
  suggestTitle: {
    color: theme.colors.text, fontSize: 18, fontWeight: '800',
    marginTop: 18, marginBottom: 12,
  },
  suggestRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestChip: {
    paddingHorizontal: 14, height: 36,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  suggestText: { color: theme.colors.text, fontSize: 13, fontWeight: '700' },
});
