import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
  Dimensions,
  Alert,
  ActivityIndicator,
  ScrollView,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import { usePlayer } from '../contexts/PlayerContext';
import { useLibrary } from '../contexts/LibraryContext';
import { FALLBACK_ARTWORK } from '../data/localSongs';

const { width } = Dimensions.get('window');
const ART_SIZE = Math.min(width - 80, 340);

const formatTime = (s) => {
  if (!s || Number.isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

export default function PlayerSheet({ visible, onClose }) {
  const {
    currentTrack,
    status,
    togglePlay,
    next,
    prev,
    seek,
    isShuffle,
    setIsShuffle,
    repeatMode,
    setRepeatMode,
  } = usePlayer();

  const {
    favorites,
    toggleFavorite,
    downloadTrack,
    downloadingIds,
    downloadedIds,
    playlists,
    createPlaylist,
    addToPlaylist,
  } = useLibrary();

  const [scrub, setScrub] = useState(null);
  const [showPlaylistPicker, setShowPlaylistPicker] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  if (!currentTrack) return null;

  const isFav = favorites.includes(String(currentTrack.id));
  const isDownloaded = downloadedIds.includes(String(currentTrack.id));
  const dlProgress = downloadingIds[currentTrack.id];
  const isDownloading = dlProgress !== undefined && dlProgress !== null;

  const art = currentTrack.artworkLocal
    ? currentTrack.artworkLocal
    : currentTrack.artwork
      ? { uri: currentTrack.artwork }
      : FALLBACK_ARTWORK;

  const position = scrub != null ? scrub : status?.currentTime || 0;
  const duration = status?.duration || 0;

  const handleSelectPlaylist = async (playlistId) => {
    await addToPlaylist(playlistId, currentTrack);
    setShowPlaylistPicker(false);
    Alert.alert('Added to playlist');
  };

  const handleCreateAndAdd = async () => {
    if (!newPlaylistName.trim()) return;
    const newPl = await createPlaylist(newPlaylistName.trim());
    setNewPlaylistName('');
    if (newPl?.id) {
      await addToPlaylist(newPl.id, currentTrack);
      setShowPlaylistPicker(false);
      Alert.alert('Created and added', `"${currentTrack.title}" added to "${newPl.name}".`);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <LinearGradient
        colors={['#3A0F18', '#0B0B0E', '#000000']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safe}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={onClose} hitSlop={12} style={styles.iconBtn}>
              <FontAwesome name="chevron-down" size={18} color={theme.colors.text} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.topEyebrow}>Now Playing</Text>
              <Text style={styles.topTitle} numberOfLines={1}>
                {currentTrack.source === 'local' ? 'From your library' : 'Audius'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setShowPlaylistPicker(true)} hitSlop={12} style={styles.iconBtn}>
              <FontAwesome name="ellipsis-h" size={18} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.artWrap}>
            <Image source={art} style={styles.art} />
          </View>

          <View style={styles.meta}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.title} numberOfLines={1}>{currentTrack.title}</Text>
              <Text style={styles.artist} numberOfLines={1}>{currentTrack.artist}</Text>
            </View>
            <TouchableOpacity onPress={() => toggleFavorite(currentTrack)} hitSlop={10} style={styles.iconBtn}>
              <FontAwesome
                name={isFav ? 'heart' : 'heart-o'}
                size={22}
                color={isFav ? theme.colors.accent : theme.colors.muted}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.sliderWrap}>
            <Slider
              minimumValue={0}
              maximumValue={Math.max(duration, 1)}
              value={position}
              onValueChange={(v) => setScrub(v)}
              onSlidingComplete={(v) => {
                seek(v);
                setScrub(null);
              }}
              minimumTrackTintColor={theme.colors.text}
              maximumTrackTintColor="rgba(255,255,255,0.18)"
              thumbTintColor={theme.colors.text}
              style={{ width: '100%', height: 32 }}
            />
            <View style={styles.times}>
              <Text style={styles.timeText}>{formatTime(position)}</Text>
              <Text style={styles.timeText}>-{formatTime(Math.max(0, duration - position))}</Text>
            </View>
          </View>

          {!!status?.error && (
            <Text style={styles.errorText}>
              Error: {status.error.message || 'Could not load this track'}
            </Text>
          )}

          <View style={styles.controls}>
            <TouchableOpacity onPress={prev} hitSlop={10} style={styles.ctrlBtn}>
              <FontAwesome name="backward" size={26} color={theme.colors.text} />
            </TouchableOpacity>

            <TouchableOpacity onPress={togglePlay} style={styles.playBtn}>
              {status?.loading ? (
                <ActivityIndicator color={theme.colors.text} />
              ) : (
                <FontAwesome name={status?.playing ? 'pause' : 'play'} size={32} color={theme.colors.text} />
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={next} hitSlop={10} style={styles.ctrlBtn}>
              <FontAwesome name="forward" size={26} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomActions}>
            <TouchableOpacity onPress={() => setIsShuffle(!isShuffle)} hitSlop={10} style={styles.bottomBtn}>
              <FontAwesome name="random" size={16} color={isShuffle ? theme.colors.accent : theme.colors.muted} />
            </TouchableOpacity>

            {currentTrack.source === 'audius' && (
              <TouchableOpacity
                onPress={() => !isDownloaded && !isDownloading && downloadTrack(currentTrack)}
                hitSlop={10}
                style={styles.bottomBtn}
              >
                {isDownloading ? (
                  <ActivityIndicator color={theme.colors.accent} size="small" />
                ) : isDownloaded ? (
                  <FontAwesome name="check-circle" size={18} color={theme.colors.success} />
                ) : (
                  <FontAwesome name="arrow-circle-down" size={18} color={theme.colors.muted} />
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity onPress={() => setShowPlaylistPicker(true)} hitSlop={10} style={styles.bottomBtn}>
              <FontAwesome name="plus" size={16} color={theme.colors.muted} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setRepeatMode((repeatMode + 1) % 3)}
              hitSlop={10}
              style={styles.bottomBtn}
            >
              <FontAwesome
                name="repeat"
                size={16}
                color={repeatMode > 0 ? theme.colors.accent : theme.colors.muted}
              />
              {repeatMode === 2 && <Text style={styles.repeatBadge}>1</Text>}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <Modal visible={showPlaylistPicker} animationType="slide" transparent>
        <View style={styles.pickerBackdrop}>
          <View style={styles.pickerCard}>
            <Text style={styles.pickerTitle}>Add to a Playlist</Text>

            <View style={styles.newPlaylistRow}>
              <TextInput
                style={styles.newPlaylistInput}
                placeholder="New playlist name"
                placeholderTextColor={theme.colors.muted}
                value={newPlaylistName}
                onChangeText={setNewPlaylistName}
              />
              <TouchableOpacity onPress={handleCreateAndAdd} style={styles.newPlaylistBtn}>
                <Text style={styles.newPlaylistBtnText}>Create</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 320 }}>
              {playlists.length === 0 ? (
                <Text style={styles.emptyText}>You don't have any playlists yet.</Text>
              ) : (
                playlists.map((pl) => (
                  <TouchableOpacity
                    key={pl.id}
                    style={styles.pickerRow}
                    onPress={() => handleSelectPlaylist(pl.id)}
                  >
                    <FontAwesome name="list" size={16} color={theme.colors.accent} />
                    <Text style={styles.pickerRowText}>{pl.name}</Text>
                    <Text style={styles.pickerRowMeta}>{pl.trackIds.length} songs</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            <TouchableOpacity style={styles.closePickerBtn} onPress={() => setShowPlaylistPicker(false)}>
              <Text style={styles.closePickerText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 24, paddingTop: 8 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  iconBtn: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center',
    borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)',
  },
  topEyebrow: {
    color: theme.colors.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase',
  },
  topTitle: { color: theme.colors.text, fontSize: 14, fontWeight: '700', marginTop: 2 },
  artWrap: {
    alignItems: 'center', justifyContent: 'center', marginTop: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5, shadowRadius: 24, elevation: 18,
  },
  art: {
    width: ART_SIZE, height: ART_SIZE, borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceElevated,
  },
  meta: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 32, paddingHorizontal: 4,
  },
  title: { color: theme.colors.text, fontSize: 24, fontWeight: '900' },
  artist: { color: theme.colors.muted, fontSize: 16, marginTop: 4, fontWeight: '600' },
  sliderWrap: { marginTop: 24, paddingHorizontal: 4 },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { color: theme.colors.muted, fontSize: 12, fontWeight: '600' },
  errorText: {
    color: theme.colors.danger, marginTop: 8, textAlign: 'center', fontWeight: '700',
  },
  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    marginTop: 24,
  },
  ctrlBtn: {
    width: 64, height: 64, alignItems: 'center', justifyContent: 'center',
  },
  playBtn: {
    width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  bottomActions: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    marginTop: 'auto', paddingBottom: 24, paddingTop: 12,
  },
  bottomBtn: {
    width: 56, height: 44, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 4,
  },
  repeatBadge: {
    color: theme.colors.accent, fontSize: 10, fontWeight: '900', marginLeft: 2,
  },
  pickerBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  pickerCard: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: 20, paddingBottom: 36,
  },
  pickerTitle: {
    color: theme.colors.text, fontSize: 18, fontWeight: '800', marginBottom: 14,
  },
  newPlaylistRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14,
  },
  newPlaylistInput: {
    flex: 1, height: 44, borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceElevated,
    paddingHorizontal: 14, color: theme.colors.text, fontSize: 14,
    borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border,
  },
  newPlaylistBtn: {
    height: 44, paddingHorizontal: 14, borderRadius: theme.radius.md,
    backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center',
  },
  newPlaylistBtnText: { color: theme.colors.text, fontWeight: '800' },
  emptyText: { color: theme.colors.muted, paddingVertical: 16, textAlign: 'center' },
  pickerRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 8, gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  pickerRowText: { color: theme.colors.text, fontSize: 15, fontWeight: '600', flex: 1 },
  pickerRowMeta: { color: theme.colors.muted, fontSize: 12 },
  closePickerBtn: {
    height: 48, borderRadius: theme.radius.md, alignItems: 'center', justifyContent: 'center',
    backgroundColor: theme.colors.surfaceElevated, marginTop: 16,
  },
  closePickerText: { color: theme.colors.text, fontWeight: '800' },
});
