import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import SongRow from '../components/SongRow';
import { useAuth } from '../contexts/AuthContext';
import { useLibrary } from '../contexts/LibraryContext';
import { usePlayer } from '../contexts/PlayerContext';
import { LOCAL_SONGS } from '../data/localSongs';
import Audiobook from '../../audiobook';

const SUB_TABS = [
  { key: 'playlists', label: 'Playlists', icon: 'list' },
  { key: 'downloads', label: 'Downloads', icon: 'arrow-circle-down' },
  { key: 'favorites', label: 'Favorites', icon: 'heart' },
  { key: 'audiobooks', label: 'Audiobooks', icon: 'book' },
];

export default function LibraryScreen() {
  const { user, signOut } = useAuth();
  const {
    playlists,
    downloads,
    favorites,
    createPlaylist,
    deletePlaylist,
    removeDownload,
    removeFromPlaylist,
    toggleFavorite,
  } = useLibrary();
  const { playTracks, currentTrack, pause } = usePlayer();
  const [tab, setTab] = useState('playlists');

  // Pause the music player when entering the Audiobooks tab so the audiobook
  // (which spawns its own audio player) doesn't play simultaneously.
  useEffect(() => {
    if (tab === 'audiobooks') pause();
  }, [tab, pause]);
  const [activePlaylistId, setActivePlaylistId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');

  // Resolve favorite track ids -> tracks (local first, then download cache, else minimal stub)
  const favoriteTracks = useMemo(() => {
    const localById = Object.fromEntries(LOCAL_SONGS.map((s) => [String(s.id), s]));
    const dlById = Object.fromEntries(downloads.map((d) => [String(d.track.id), d.track]));
    return favorites.map((id) => localById[String(id)] || dlById[String(id)]).filter(Boolean);
  }, [favorites, downloads]);

  const downloadedTracks = useMemo(
    () => downloads.map((d) => ({ ...d.track, source: 'audius' })),
    [downloads]
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId),
    [playlists, activePlaylistId]
  );

  const playlistTracks = useMemo(() => {
    if (!activePlaylist) return [];
    const localById = Object.fromEntries(LOCAL_SONGS.map((s) => [String(s.id), s]));
    const dlById = Object.fromEntries(downloads.map((d) => [String(d.track.id), d.track]));
    return activePlaylist.trackIds.map((id) => localById[String(id)] || dlById[String(id)]).filter(Boolean);
  }, [activePlaylist, downloads]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await createPlaylist(newName.trim());
    setNewName('');
    setShowCreate(false);
  };

  const handleDeletePlaylist = (pl) => {
    Alert.alert(
      'Delete playlist?',
      `"${pl.name}" will be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deletePlaylist(pl.id) },
      ]
    );
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign out?',
      `${user?.email || 'You'} will be signed out of this device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
      ]
    );
  };

  const renderPlaylistDetail = () => (
    <View style={{ flex: 1 }}>
      <View style={styles.detailHeader}>
        <TouchableOpacity onPress={() => setActivePlaylistId(null)} hitSlop={10}>
          <FontAwesome name="chevron-left" size={16} color={theme.colors.accent} />
        </TouchableOpacity>
        <Text style={styles.detailTitle} numberOfLines={1}>{activePlaylist?.name}</Text>
        <TouchableOpacity onPress={() => handleDeletePlaylist(activePlaylist)} hitSlop={10}>
          <FontAwesome name="trash-o" size={18} color={theme.colors.danger} />
        </TouchableOpacity>
      </View>
      {playlistTracks.length > 0 && (
        <TouchableOpacity style={styles.bigPlay} onPress={() => playTracks(playlistTracks, 0)}>
          <FontAwesome name="play" size={14} color={theme.colors.text} />
          <Text style={styles.bigPlayText}>Play All</Text>
        </TouchableOpacity>
      )}
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: currentTrack ? 200 : 80 }]}>
        {playlistTracks.length === 0 ? (
          <Text style={styles.emptyText}>This playlist is empty. Add songs from Browse, Search, or Listen Now.</Text>
        ) : (
          playlistTracks.map((t, i) => (
            <SongRow
              key={t.id}
              track={t}
              isActive={currentTrack?.id === t.id}
              onPress={() => playTracks(playlistTracks, i)}
              isFavorite={favorites.includes(String(t.id))}
              onFavorite={() => toggleFavorite(t)}
              onMore={() =>
                Alert.alert(t.title, undefined, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Remove from playlist',
                    style: 'destructive',
                    onPress: () => removeFromPlaylist(activePlaylist.id, t.id),
                  },
                ])
              }
            />
          ))
        )}
      </ScrollView>
    </View>
  );

  if (activePlaylist) return <View style={styles.container}>{renderPlaylistDetail()}</View>;

  // Audiobooks renders its own SafeAreaView + FlatList, so render it outside any
  // parent ScrollView to avoid the "VirtualizedLists nested in ScrollView" warning.
  if (tab === 'audiobooks') {
    return (
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Library</Text>
            <Text style={styles.subtitle}>{user?.displayName || user?.email}</Text>
          </View>
          <TouchableOpacity onPress={handleSignOut} hitSlop={10} style={styles.signOutBtn}>
            <FontAwesome name="sign-out" size={16} color={theme.colors.muted} />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {SUB_TABS.map((t) => {
            const isActive = tab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => setTab(t.key)}
                style={[styles.tabChip, isActive && styles.tabChipActive]}
              >
                <FontAwesome
                  name={t.icon}
                  size={13}
                  color={isActive ? theme.colors.text : theme.colors.muted}
                />
                <Text style={[styles.tabChipText, isActive && styles.tabChipTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={{ flex: 1, paddingBottom: currentTrack ? 100 : 0 }}>
          <Audiobook />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Library</Text>
          <Text style={styles.subtitle}>{user?.displayName || user?.email}</Text>
        </View>
        <TouchableOpacity onPress={handleSignOut} hitSlop={10} style={styles.signOutBtn}>
          <FontAwesome name="sign-out" size={16} color={theme.colors.muted} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {SUB_TABS.map((t) => {
          const isActive = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[styles.tabChip, isActive && styles.tabChipActive]}
            >
              <FontAwesome
                name={t.icon}
                size={13}
                color={isActive ? theme.colors.text : theme.colors.muted}
              />
              <Text style={[styles.tabChipText, isActive && styles.tabChipTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.list, { paddingBottom: currentTrack ? 200 : 80 }]}
      >
        {tab === 'playlists' && (
          <>
            <TouchableOpacity style={styles.newPlaylistRow} onPress={() => setShowCreate(true)}>
              <FontAwesome name="plus" size={14} color={theme.colors.accent} />
              <Text style={styles.newPlaylistText}>New Playlist</Text>
            </TouchableOpacity>
            {playlists.length === 0 ? (
              <Text style={styles.emptyText}>No playlists yet. Tap "New Playlist" to create one.</Text>
            ) : (
              playlists.map((pl) => (
                <TouchableOpacity
                  key={pl.id}
                  style={styles.plRow}
                  onPress={() => setActivePlaylistId(pl.id)}
                >
                  <View style={styles.plArt}>
                    <FontAwesome name="list" size={20} color={theme.colors.text} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.plTitle} numberOfLines={1}>{pl.name}</Text>
                    <Text style={styles.plMeta}>{pl.trackIds.length} song{pl.trackIds.length === 1 ? '' : 's'}</Text>
                  </View>
                  <FontAwesome name="chevron-right" size={14} color={theme.colors.muted} />
                </TouchableOpacity>
              ))
            )}
          </>
        )}

        {tab === 'downloads' && (
          <>
            {downloadedTracks.length === 0 ? (
              <Text style={styles.emptyText}>No downloads yet. Tap the download icon on a song to keep it offline.</Text>
            ) : (
              downloadedTracks.map((t, i) => (
                <SongRow
                  key={t.id}
                  track={t}
                  isActive={currentTrack?.id === t.id}
                  onPress={() => playTracks(downloadedTracks, i)}
                  isFavorite={favorites.includes(String(t.id))}
                  onFavorite={() => toggleFavorite(t)}
                  isDownloaded
                  onDownload={() =>
                    Alert.alert('Remove download?', undefined, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Remove', style: 'destructive', onPress: () => removeDownload(t.id) },
                    ])
                  }
                />
              ))
            )}
          </>
        )}

        {tab === 'favorites' && (
          <>
            {favoriteTracks.length === 0 ? (
              <Text style={styles.emptyText}>No favorites yet. Tap the heart on any song.</Text>
            ) : (
              favoriteTracks.map((t, i) => (
                <SongRow
                  key={t.id}
                  track={t}
                  isActive={currentTrack?.id === t.id}
                  onPress={() => playTracks(favoriteTracks, i)}
                  isFavorite
                  onFavorite={() => toggleFavorite(t)}
                />
              ))
            )}
          </>
        )}

      </ScrollView>

      <Modal visible={showCreate} animationType="slide" transparent onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Playlist</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Name your playlist"
              placeholderTextColor={theme.colors.muted}
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity onPress={() => setShowCreate(false)} style={styles.modalCancelBtn}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCreate} style={styles.modalCreateBtn}>
                <Text style={styles.modalCreateText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  headerWrap: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4,
  },
  title: { color: theme.colors.text, fontSize: 32, fontWeight: '900' },
  subtitle: { color: theme.colors.muted, fontSize: 13, marginTop: 2 },
  signOutBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: theme.colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  tabsRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  tabChip: {
    paddingHorizontal: 14, height: 36, marginRight: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceElevated,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  tabChipActive: { backgroundColor: theme.colors.accent },
  tabChipText: { color: theme.colors.muted, fontSize: 13, fontWeight: '700' },
  tabChipTextActive: { color: theme.colors.text },
  list: { paddingHorizontal: 12, paddingTop: 4 },
  newPlaylistRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 14, paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border,
    marginBottom: 4,
  },
  newPlaylistText: { color: theme.colors.accent, fontWeight: '800', fontSize: 15 },
  emptyText: {
    color: theme.colors.muted, fontSize: 13,
    paddingHorizontal: 8, paddingVertical: 16, textAlign: 'center',
  },
  plRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, paddingHorizontal: 6,
  },
  plArt: {
    width: 50, height: 50, borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  plTitle: { color: theme.colors.text, fontSize: 15, fontWeight: '700' },
  plMeta: { color: theme.colors.muted, fontSize: 13, marginTop: 2 },
  detailHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, gap: 12,
  },
  detailTitle: { flex: 1, color: theme.colors.text, fontSize: 22, fontWeight: '900' },
  bigPlay: {
    marginHorizontal: 16, marginTop: 4, marginBottom: 8,
    height: 44, borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
    alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 8,
  },
  bigPlayText: { color: theme.colors.text, fontWeight: '800' },
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: 22, paddingBottom: 36,
  },
  modalTitle: { color: theme.colors.text, fontSize: 18, fontWeight: '800', marginBottom: 14 },
  modalInput: {
    height: 48, borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceElevated,
    paddingHorizontal: 14, color: theme.colors.text, fontSize: 15,
    borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border,
  },
  modalBtnRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  modalCancelBtn: {
    flex: 1, height: 46, borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  modalCancelText: { color: theme.colors.text, fontWeight: '700' },
  modalCreateBtn: {
    flex: 1, height: 46, borderRadius: theme.radius.md,
    backgroundColor: theme.colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  modalCreateText: { color: theme.colors.text, fontWeight: '800' },
});
