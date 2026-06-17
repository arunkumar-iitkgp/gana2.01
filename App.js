import React, { useState } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Text,
  SafeAreaView,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import theme from './src/theme';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { PlayerProvider, usePlayer } from './src/contexts/PlayerContext';
import { LibraryProvider } from './src/contexts/LibraryContext';

import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import ListenNowScreen from './src/screens/ListenNowScreen';
import BrowseScreen from './src/screens/BrowseScreen';
import SearchScreen from './src/screens/SearchScreen';
import LibraryScreen from './src/screens/LibraryScreen';

import AppTabBar from './src/components/AppTabBar';
import MiniPlayer from './src/components/MiniPlayer';
import PlayerSheet from './src/components/PlayerSheet';

function AuthFlow() {
  const [mode, setMode] = useState('login');
  return mode === 'login' ? (
    <LoginScreen onSwitchToSignUp={() => setMode('signup')} />
  ) : (
    <SignUpScreen onSwitchToLogin={() => setMode('login')} />
  );
}

function MainApp() {
  const [activeTab, setActiveTab] = useState('listen-now');
  const [playerOpen, setPlayerOpen] = useState(false);
  const { currentTrack } = usePlayer();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1 }}>
        {activeTab === 'listen-now' && <ListenNowScreen />}
        {activeTab === 'browse'     && <BrowseScreen />}
        {activeTab === 'search'     && <SearchScreen />}
        {activeTab === 'library'    && <LibraryScreen />}
      </View>

      {currentTrack && <MiniPlayer onPress={() => setPlayerOpen(true)} />}
      <AppTabBar active={activeTab} onChange={setActiveTab} />

      <PlayerSheet visible={playerOpen} onClose={() => setPlayerOpen(false)} />
    </View>
  );
}

function Gate() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color={theme.colors.accent} size="large" />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  if (!user) {
    return <AuthFlow />;
  }

  // Wrap the authenticated app with the player + library providers,
  // scoped to this user's id so each user has their own playlists/downloads.
  return (
    <PlayerProvider userId={user.uid}>
      <LibraryProvider userId={user.uid}>
        <MainApp />
      </LibraryProvider>
    </PlayerProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar style="light" />
        <Gate />
      </SafeAreaView>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
    // SafeAreaView from RN only handles iOS; manually pad for Android status bar.
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight || 0) : 0,
  },
  loadingScreen: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 14, color: theme.colors.muted, fontSize: 14, fontWeight: '600',
  },
});
