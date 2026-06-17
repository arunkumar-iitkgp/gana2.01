import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import SectionHeader from '../components/SectionHeader';
import SongCard from '../components/SongCard';
import { LOCAL_SONGS, PUNJABI_LOCAL, HINDI_LOCAL, FALLBACK_ARTWORK } from '../data/localSongs';
import { getTrending } from '../services/audius';
import { usePlayer } from '../contexts/PlayerContext';
import { useLibrary } from '../contexts/LibraryContext';
import { useAuth } from '../contexts/AuthContext';
import { getCachedTracks } from '../services/storage';

export default function ListenNowScreen() {
  const { playTracks, currentTrack } = usePlayer();
  const { recents } = useLibrary();
  const { user } = useAuth();
  const [trending, setTrending] = useState([]);
  const [recentTracks, setRecentTracks] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const featured = LOCAL_SONGS[0];

  const loadTrending = async () => {
    const t = await getTrending({ limit: 12 });
    setTrending(t);
  };

  useEffect(() => { loadTrending(); }, []);

  // Resolve recent track ids -> tracks (from local songs first, then cache)
  useEffect(() => {
    (async () => {
      if (!recents || !recents.length) {
        setRecentTracks([]);
        return;
      }
      const localById = Object.fromEntries(LOCAL_SONGS.map((s) => [String(s.id), s]));
      const cached = await getCachedTracks(recents);
      const cachedById = Object.fromEntries(cached.map((c) => [String(c.id), c]));
      const resolved = recents
        .map((id) => localById[String(id)] || cachedById[String(id)])
        .filter(Boolean);
      setRecentTracks(resolved);
    })();
  }, [recents]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTrending();
    setRefreshing(false);
  };

  const featuredArt = featured?.artworkLocal
    ? featured.artworkLocal
    : featured?.artwork
      ? { uri: featured.artwork }
      : FALLBACK_ARTWORK;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.accent} />
      }
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.userName}>{user?.displayName || user?.email?.split('@')[0] || 'there'}</Text>
        </View>
        <View style={styles.avatar}>
          <FontAwesome name="user" size={18} color={theme.colors.text} />
        </View>
      </View>

      <Text style={styles.bigTitle}>Listen Now</Text>

      {/* Hero card */}
      {featured && (
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => playTracks(LOCAL_SONGS, 0)}
          style={styles.heroWrap}
        >
          <Image source={featuredArt} style={styles.heroBgImage} blurRadius={20} />
          <LinearGradient
            colors={['rgba(0,0,0,0.0)', 'rgba(0,0,0,0.85)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroContent}>
            <Text style={styles.heroEyebrow}>Featured Mix</Text>
            <Text style={styles.heroTitle}>Hindi & Punjabi Hits</Text>
            <Text style={styles.heroSubtitle}>
              Hand-picked tracks that ship with the app — no internet required.
            </Text>
            <View style={styles.heroCta}>
              <FontAwesome name="play" size={12} color={theme.colors.text} />
              <Text style={styles.heroCtaText}>Play All</Text>
            </View>
          </View>
        </TouchableOpacity>
      )}

      {recentTracks.length > 0 && (
        <>
          <SectionHeader eyebrow="Recently Played" title="Pick up where you left off" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {recentTracks.map((t, i) => (
              <SongCard
                key={`recent_${t.id}_${i}`}
                track={t}
                onPress={() => playTracks([t, ...recentTracks.filter((_, j) => j !== i)], 0)}
              />
            ))}
          </ScrollView>
        </>
      )}

      <SectionHeader eyebrow="Punjabi" title="Punjabi Picks" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
        {PUNJABI_LOCAL.map((t, i) => (
          <SongCard key={t.id} track={t} onPress={() => playTracks(PUNJABI_LOCAL, i)} />
        ))}
      </ScrollView>

      <SectionHeader eyebrow="Hindi" title="Hindi Essentials" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
        {[...HINDI_LOCAL, ...LOCAL_SONGS.filter((s) => s.language === 'Bhojpuri')].map((t, i, arr) => (
          <SongCard key={t.id} track={t} onPress={() => playTracks(arr, i)} />
        ))}
      </ScrollView>

      {trending.length > 0 && (
        <>
          <SectionHeader eyebrow="From Audius" title="Trending This Week" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {trending.map((t, i) => (
              <SongCard key={t.id} track={t} onPress={() => playTracks(trending, i)} />
            ))}
          </ScrollView>
        </>
      )}

      <View style={{ height: currentTrack ? 180 : 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingTop: 8, paddingBottom: 40 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6,
  },
  greeting: { color: theme.colors.muted, fontSize: 13, fontWeight: '600' },
  userName: { color: theme.colors.text, fontSize: 18, fontWeight: '800', marginTop: 2 },
  avatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: theme.colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  bigTitle: {
    color: theme.colors.text, fontSize: 34, fontWeight: '900',
    paddingHorizontal: 16, marginTop: 6, marginBottom: 16,
  },
  heroWrap: {
    marginHorizontal: 16, height: 180, borderRadius: theme.radius.xl,
    overflow: 'hidden', backgroundColor: theme.colors.surfaceElevated,
  },
  heroBgImage: {
    ...StyleSheet.absoluteFillObject,
    width: undefined, height: undefined,
  },
  heroContent: {
    flex: 1, padding: 16, justifyContent: 'flex-end',
  },
  heroEyebrow: {
    color: theme.colors.accent, fontSize: 11, fontWeight: '800',
    textTransform: 'uppercase', letterSpacing: 0.6,
  },
  heroTitle: {
    color: theme.colors.text, fontSize: 26, fontWeight: '900', marginTop: 4,
  },
  heroSubtitle: { color: theme.colors.textSecondary, fontSize: 13, marginTop: 6, opacity: 0.9 },
  heroCta: {
    marginTop: 12, alignSelf: 'flex-start',
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: theme.colors.accent, borderRadius: theme.radius.pill,
  },
  heroCtaText: { color: theme.colors.text, fontWeight: '800', fontSize: 13 },
  hScroll: { paddingHorizontal: 16, paddingRight: 6 },
});
