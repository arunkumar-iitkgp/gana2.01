import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen({ onSwitchToSignUp }) {
  const { signIn, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSignIn = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (e) {
      setError(e.message || 'Sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient
      colors={['#3A0F18', '#0B0B0E', '#000000']}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <View style={styles.logoCircle}>
              <FontAwesome name="music" size={28} color={theme.colors.text} />
            </View>
            <Text style={styles.brandTitle}>Gana Studio</Text>
            <Text style={styles.brandTagline}>Welcome back. Sign in to continue.</Text>
          </View>

          {!isConfigured && (
            <View style={styles.warnBox}>
              <Text style={styles.warnTitle}>Firebase not configured</Text>
              <Text style={styles.warnText}>
                Open src/config/firebase.js and add your Firebase project keys to enable sign-in.
              </Text>
            </View>
          )}

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={theme.colors.muted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={theme.colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType="password"
            />

            {!!error && <Text style={styles.error}>{error}</Text>}

            <TouchableOpacity
              style={[styles.cta, (!isConfigured || busy) && { opacity: 0.6 }]}
              onPress={handleSignIn}
              disabled={busy || !isConfigured}
            >
              {busy ? (
                <ActivityIndicator color={theme.colors.text} />
              ) : (
                <Text style={styles.ctaText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={onSwitchToSignUp} style={styles.switchRow}>
              <Text style={styles.switchText}>Don't have an account? </Text>
              <Text style={styles.switchLink}>Create one</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  brand: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: theme.colors.accent,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    shadowColor: theme.colors.accent, shadowOpacity: 0.5,
    shadowRadius: 24, shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  brandTitle: { color: theme.colors.text, fontSize: 32, fontWeight: '900' },
  brandTagline: { color: theme.colors.muted, marginTop: 6, fontSize: 14 },
  warnBox: {
    backgroundColor: 'rgba(255,214,10,0.10)',
    borderColor: 'rgba(255,214,10,0.30)', borderWidth: 1,
    borderRadius: theme.radius.md, padding: 14, marginBottom: 16,
  },
  warnTitle: { color: theme.colors.warning, fontWeight: '800', marginBottom: 4 },
  warnText: { color: theme.colors.textSecondary, fontSize: 13, lineHeight: 18 },
  form: {},
  label: { color: theme.colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 6, textTransform: 'uppercase' },
  input: {
    height: 50,
    borderRadius: theme.radius.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border,
    color: theme.colors.text,
    paddingHorizontal: 14, fontSize: 15,
  },
  error: { color: theme.colors.danger, marginTop: 12, fontWeight: '600' },
  cta: {
    marginTop: 22, height: 52, borderRadius: theme.radius.md,
    backgroundColor: theme.colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  ctaText: { color: theme.colors.text, fontSize: 16, fontWeight: '800' },
  switchRow: {
    flexDirection: 'row', justifyContent: 'center', marginTop: 18,
  },
  switchText: { color: theme.colors.muted },
  switchLink: { color: theme.colors.accent, fontWeight: '700' },
});
