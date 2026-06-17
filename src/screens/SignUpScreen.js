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

export default function SignUpScreen({ onSwitchToLogin }) {
  const { signUp, isConfigured } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSignUp = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Please fill out all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      await signUp(email, password, name.trim() || undefined);
    } catch (e) {
      setError(e.message || 'Sign-up failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient colors={['#3A0F18', '#0B0B0E', '#000000']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <View style={styles.logoCircle}>
              <FontAwesome name="user-plus" size={26} color={theme.colors.text} />
            </View>
            <Text style={styles.brandTitle}>Create Account</Text>
            <Text style={styles.brandTagline}>Save your music, playlists, and downloads.</Text>
          </View>

          {!isConfigured && (
            <View style={styles.warnBox}>
              <Text style={styles.warnTitle}>Firebase not configured</Text>
              <Text style={styles.warnText}>
                Add your Firebase project keys to src/config/firebase.js to enable sign-up.
              </Text>
            </View>
          )}

          <Text style={styles.label}>Display Name (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="What should we call you?"
            placeholderTextColor={theme.colors.muted}
            value={name}
            onChangeText={setName}
          />

          <Text style={[styles.label, { marginTop: 14 }]}>Email</Text>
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
            placeholder="At least 6 characters"
            placeholderTextColor={theme.colors.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="newPassword"
          />

          {!!error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity
            style={[styles.cta, (!isConfigured || busy) && { opacity: 0.6 }]}
            onPress={handleSignUp}
            disabled={busy || !isConfigured}
          >
            {busy ? (
              <ActivityIndicator color={theme.colors.text} />
            ) : (
              <Text style={styles.ctaText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={onSwitchToLogin} style={styles.switchRow}>
            <Text style={styles.switchText}>Already have an account? </Text>
            <Text style={styles.switchLink}>Sign in</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  brand: { alignItems: 'center', marginBottom: 28 },
  logoCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: theme.colors.accent,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
  },
  brandTitle: { color: theme.colors.text, fontSize: 28, fontWeight: '900' },
  brandTagline: { color: theme.colors.muted, marginTop: 6, fontSize: 14, textAlign: 'center' },
  warnBox: {
    backgroundColor: 'rgba(255,214,10,0.10)',
    borderColor: 'rgba(255,214,10,0.30)', borderWidth: 1,
    borderRadius: theme.radius.md, padding: 14, marginBottom: 16,
  },
  warnTitle: { color: theme.colors.warning, fontWeight: '800', marginBottom: 4 },
  warnText: { color: theme.colors.textSecondary, fontSize: 13, lineHeight: 18 },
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
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  switchText: { color: theme.colors.muted },
  switchLink: { color: theme.colors.accent, fontWeight: '700' },
});
