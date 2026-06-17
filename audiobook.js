import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';

const { height, width } = Dimensions.get('window');
const RESUME_PREFIX = 'gana_audiobook_resume_';
const memoryStore = {};

const AUDIOBOOKS = [
  {
    id: 'a1',
    source: require('./assets/Guru_Randhawa_AZUL.mp3'),
    title: 'Unf*ck Yourself',
    author: 'Story Collection',
    narrator: 'Audio Edition',
    artwork: require('./assets/images_1.jpg'),
    colors: ['#1B4965', '#5FA8D3'],
    description: 'Get out of your head and into your life',
  },
  {
    id: 'a2',
    source: require('./assets/Guru_Randhawa_AZUL.mp3'),
    title: 'Reality Is Not What It Seems',
    author: 'Spoken Classics',
    narrator: 'Studio Voice',
    artwork: require('./assets/images_1.jpg'),
    colors: ['#4B134F', '#C94B4B'],
    description: 'Theoretical physicist Carlo Rovelli leads us on a wondrous journey',
  },
  {
    id: 'a3',
    source: require('./assets/Guru_Randhawa_AZUL.mp3'),
    title: 'Everything Is F*cked',
    author: 'Reflective Audio',
    narrator: 'Immersive Cut',
    artwork: require('./assets/images_1.jpg'),
    colors: ['#0F2027', '#2C5364'],
    description: 'everything being completely and utterly fucked, there is still hope for us.',
  },
];

const theme = {
  colors: {
    background: '#080A0F',
    surface: '#151923',
    text: '#FFFFFF',
    muted: '#A7B0C2',
    primary: '#F2B84B',
    accent: '#7DE2D1',
  },
};

const formatTime = (seconds) => {
  if (!seconds || Number.isNaN(seconds)) return '0:00';
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const readSavedPosition = (id) => {
  const key = `${RESUME_PREFIX}${id}`;
  try {
    if (typeof localStorage !== 'undefined') {
      return Number(localStorage.getItem(key)) || 0;
    }
  } catch (error) {
    return memoryStore[key] || 0;
  }
  return memoryStore[key] || 0;
};

const savePosition = (id, position) => {
  if (!id || !Number.isFinite(position)) return;
  const key = `${RESUME_PREFIX}${id}`;
  const cleanPosition = String(Math.max(0, Math.floor(position)));
  memoryStore[key] = Number(cleanPosition);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, cleanPosition);
    }
  } catch (error) {
    // In-memory fallback keeps the current session working when storage is unavailable.
  }
};

const AnimatedGlow = ({ delay, size, startX, startY }) => {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 3600, delay, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 3600, useNativeDriver: true }),
      ])
    ).start();
  }, [delay, pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.08] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.14, 0.28] });

  return (
    <Animated.View
      style={[
        styles.glowOrb,
        {
          left: startX,
          top: startY,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
};

export default function Audiobook() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [resumePositions, setResumePositions] = useState({});
  const [durations, setDurations] = useState({});
  const [isSliding, setIsSliding] = useState(false);
  const [slidingValue, setSlidingValue] = useState(0);
  const lastSavedSecond = useRef(0);
  const pendingResume = useRef(0);

  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  const currentBook = AUDIOBOOKS[currentIndex];

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return AUDIOBOOKS;
    return AUDIOBOOKS.filter((book) => (
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.narrator.toLowerCase().includes(query)
    ));
  }, [searchQuery]);

  useEffect(() => {
    const saved = {};
    AUDIOBOOKS.forEach((book) => {
      saved[book.id] = readSavedPosition(book.id);
    });
    setResumePositions(saved);
  }, []);

  useEffect(() => {
    if (!currentBook) return;
    const savedPosition = readSavedPosition(currentBook.id);
    pendingResume.current = savedPosition;
    lastSavedSecond.current = Math.floor(savedPosition);
    setResumePositions((previous) => ({ ...previous, [currentBook.id]: savedPosition }));
    player.replace(currentBook.source);
  }, [currentBook, player]);

  useEffect(() => {
    if (!currentBook || !status.duration) return;
    setDurations((previous) => ({ ...previous, [currentBook.id]: status.duration }));
    if (pendingResume.current > 2 && pendingResume.current < status.duration - 3) {
      player.seekTo(pendingResume.current);
    }
    pendingResume.current = 0;
  }, [currentBook, player, status.duration]);

  useEffect(() => {
    if (!currentBook || isSliding || !status.currentTime) return;
    const second = Math.floor(status.currentTime);
    if (Math.abs(second - lastSavedSecond.current) < 5) return;
    lastSavedSecond.current = second;
    savePosition(currentBook.id, second);
    setResumePositions((previous) => ({ ...previous, [currentBook.id]: second }));
  }, [currentBook, isSliding, status.currentTime]);

  useEffect(() => {
    if (status.didJustFinish && currentBook) {
      savePosition(currentBook.id, 0);
      setResumePositions((previous) => ({ ...previous, [currentBook.id]: 0 }));
    }
  }, [currentBook, status.didJustFinish]);

  const currentPosition = isSliding ? slidingValue : status.currentTime;

  const openBook = useCallback((book) => {
    const nextIndex = AUDIOBOOKS.findIndex((item) => item.id === book.id);
    if (nextIndex >= 0) {
      setCurrentIndex(nextIndex);
      setIsPlayerOpen(true);
    }
  }, []);

  const skipBy = useCallback((seconds) => {
    const nextTime = Math.max(0, Math.min((status.currentTime || 0) + seconds, status.duration || 0));
    player.seekTo(nextTime);
    if (currentBook) {
      savePosition(currentBook.id, nextTime);
      setResumePositions((previous) => ({ ...previous, [currentBook.id]: nextTime }));
    }
  }, [currentBook, player, status.currentTime, status.duration]);

  const onSlidingComplete = (value) => {
    player.seekTo(value);
    if (currentBook) {
      savePosition(currentBook.id, value);
      setResumePositions((previous) => ({ ...previous, [currentBook.id]: value }));
    }
    setIsSliding(false);
  };

  const renderBook = ({ item }) => {
    const savedPosition = resumePositions[item.id] || 0;
    const duration = durations[item.id] || 0;
    const progress = duration ? Math.min(100, (savedPosition / duration) * 100) : 0;
    const isActive = currentBook?.id === item.id;

    return (
      <TouchableOpacity
        style={[styles.bookCard, isActive && styles.activeBookCard]}
        onPress={() => openBook(item)}
        activeOpacity={0.88}
      >
        <Image source={item.artwork} style={styles.bookCover} />
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>{item.author}</Text>
          <Text style={styles.bookDescription} numberOfLines={2}>{item.description}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.resumeText}>
            {savedPosition > 2 ? `Resume at ${formatTime(savedPosition)}` : 'Start audiobook'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor={theme.colors.background} />
      <LinearGradient
        colors={['rgba(242,184,75,0.28)', 'rgba(125,226,209,0.08)', 'transparent']}
        style={styles.backgroundWash}
      />

      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Audiobook Shelf</Text>
          <Text style={styles.headerTitle}>Continue Listening</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{AUDIOBOOKS.length}</Text>
        </View>
      </View>

      <View style={styles.featurePanel}>
        <Image source={currentBook.artwork} style={styles.featureCover} />
        <View style={styles.featureCopy}>
          <Text style={styles.featureLabel}>Last opened</Text>
          <Text style={styles.featureTitle} numberOfLines={1}>{currentBook.title}</Text>
          <Text style={styles.featureMeta} numberOfLines={1}>{currentBook.narrator}</Text>
          <TouchableOpacity style={styles.featureButton} onPress={() => setIsPlayerOpen(true)}>
            <Text style={styles.featureButtonText}>
              {(resumePositions[currentBook.id] || 0) > 2 ? 'Resume' : 'Start'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search audiobooks..."
          placeholderTextColor="#7E8798"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id}
        renderItem={renderBook}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={isPlayerOpen} animationType="slide">
        <LinearGradient colors={currentBook.colors} style={styles.playerScreen}>
          <AnimatedGlow delay={0} size={180} startX={-55} startY={height * 0.18} />
          <AnimatedGlow delay={900} size={230} startX={width - 115} startY={height * 0.54} />

          <SafeAreaView style={styles.playerContent}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setIsPlayerOpen(false)}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>

            <View style={styles.playerHero}>
              <Image source={currentBook.artwork} style={styles.playerCover} />
              <Text style={styles.playerTitle} numberOfLines={2}>{currentBook.title}</Text>
              <Text style={styles.playerAuthor} numberOfLines={1}>{currentBook.author}</Text>
              <Text style={styles.playerNarrator} numberOfLines={1}>Narrated by {currentBook.narrator}</Text>
            </View>

            {status.error && (
              <Text style={styles.errorText}>Error: {status.error.message || 'Check asset path'}</Text>
            )}

            <View style={styles.sliderPanel}>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={status.duration || 1}
                value={currentPosition}
                onValueChange={(value) => {
                  setIsSliding(true);
                  setSlidingValue(value);
                }}
                onSlidingComplete={onSlidingComplete}
                minimumTrackTintColor="#FFFFFF"
                maximumTrackTintColor="rgba(255,255,255,0.26)"
                thumbTintColor="#FFFFFF"
              />
              <View style={styles.timeRow}>
                <Text style={styles.timeText}>{formatTime(currentPosition)}</Text>
                <Text style={styles.timeText}>{formatTime(status.duration)}</Text>
              </View>
            </View>

            {!status.error && (
              <>
                <View style={styles.skipRow}>
                  <TouchableOpacity style={styles.skipButton} onPress={() => skipBy(-15)}>
                    <Text style={styles.skipText}>Back 15</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.skipButton} onPress={() => skipBy(30)}>
                    <Text style={styles.skipText}>Ahead 30</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.playButton}
                  onPress={() => status.playing ? player.pause() : player.play()}
                  disabled={status.loading}
                >
                  {status.loading ? (
                    <ActivityIndicator color={theme.colors.background} />
                  ) : (
                    <Text style={styles.playText}>{status.playing ? 'Pause' : 'Play'}</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </SafeAreaView>
        </LinearGradient>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  backgroundWash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 4,
  },
  countBadge: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    color: theme.colors.text,
    fontWeight: '900',
  },
  featurePanel: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureCover: {
    width: 96,
    height: 126,
    borderRadius: 8,
  },
  featureCopy: {
    flex: 1,
    marginLeft: 14,
  },
  featureLabel: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  featureTitle: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: '900',
    marginTop: 8,
  },
  featureMeta: {
    color: theme.colors.muted,
    fontSize: 14,
    marginTop: 4,
  },
  featureButton: {
    marginTop: 16,
    alignSelf: 'flex-start',
    borderRadius: 8,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  featureButtonText: {
    color: '#17120A',
    fontSize: 13,
    fontWeight: '900',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchInput: {
    height: 52,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    color: theme.colors.text,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 32,
  },
  bookCard: {
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.055)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
  },
  activeBookCard: {
    backgroundColor: 'rgba(125,226,209,0.12)',
    borderColor: 'rgba(125,226,209,0.28)',
  },
  bookCover: {
    width: 70,
    height: 92,
    borderRadius: 8,
  },
  bookInfo: {
    flex: 1,
    marginLeft: 13,
  },
  bookTitle: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  bookAuthor: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 3,
  },
  bookDescription: {
    color: theme.colors.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
  },
  progressTrack: {
    height: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.13)',
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
  },
  resumeText: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
  },
  playerScreen: {
    flex: 1,
  },
  glowOrb: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  playerContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 28,
    justifyContent: 'space-between',
  },
  closeButton: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  closeText: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  playerHero: {
    alignItems: 'center',
  },
  playerCover: {
    width: Math.min(width - 86, 300),
    height: Math.min(width - 86, 300) * 1.25,
    maxHeight: 360,
    borderRadius: 8,
    marginBottom: 26,
  },
  playerTitle: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  playerAuthor: {
    color: theme.colors.text,
    opacity: 0.82,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 8,
  },
  playerNarrator: {
    color: theme.colors.text,
    opacity: 0.64,
    fontSize: 14,
    marginTop: 5,
  },
  errorText: {
    color: '#FFE2E2',
    textAlign: 'center',
    fontWeight: '800',
  },
  sliderPanel: {
    width: '100%',
  },
  slider: {
    width: '100%',
    height: 42,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  timeText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '800',
    opacity: 0.8,
  },
  skipRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  skipButton: {
    height: 44,
    minWidth: 96,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  playButton: {
    height: 62,
    borderRadius: 8,
    backgroundColor: theme.colors.text,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  playText: {
    color: theme.colors.background,
    fontSize: 18,
    fontWeight: '900',
  },
});
