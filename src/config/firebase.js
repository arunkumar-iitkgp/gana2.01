// Firebase initialization for React Native (Expo SDK 56).
// IMPORTANT: Fill in your Firebase project config below (or via EXPO_PUBLIC_* env vars).
// Get these values from: https://console.firebase.google.com -> Project Settings -> General -> Your apps -> Web app config.

import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Reads from EXPO_PUBLIC_* env vars first, with hardcoded fallbacks you should replace.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_APP_ID,
};

const isConfigured = true;

let app = null;
let auth = null;

if (isConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    // initializeAuth throws if already initialized (e.g. with hot reload).
    auth = getAuth(app);
  }
}

export { app, auth, isConfigured };
