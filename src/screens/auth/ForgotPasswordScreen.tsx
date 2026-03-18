import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { resetPassword, getAuthErrorMessage } from '../../services/authService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';

// ── FORGOT PASSWORD ───────────────────────────────────────────────────────────
export default function ForgotPasswordScreen() {
  const navigation = useNavigation<any>();
  const [email,   setEmail]   = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    if (!email.trim()) return setError('Ingresa tu correo electrónico.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Correo no válido.');

    setLoading(true);
    setError('');
    try {
      await resetPassword(email.trim().toLowerCase());
      navigation.navigate('EmailSent', { email: email.trim().toLowerCase() });
    } catch (e: any) {
      setError(getAuthErrorMessage(e.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.iconBox}>
          <View style={styles.iconCircle}>
            <Ionicons name="key-outline" size={40} color={COLORS.primary} />
          </View>
        </View>

        <Text style={styles.title}>¿Olvidaste tu contraseña?</Text>
        <Text style={styles.subtitle}>
          Ingresa tu correo y te enviaremos un enlace para restablecerla.
        </Text>

        <View style={[styles.inputWrap, error ? styles.inputError : null]}>
          <Ionicons name="mail-outline" size={20} color={COLORS.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.input}
            placeholder="Tu correo electrónico"
            placeholderTextColor={COLORS.textDisabled}
            value={email}
            onChangeText={(t) => { setEmail(t); setError(''); }}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        {error ? (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle" size={14} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleReset}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color={COLORS.white} />
            : <Text style={styles.btnText}>Enviar enlace de recuperación</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity style={styles.backToLogin} onPress={() => navigation.navigate('Login')}>
          <Ionicons name="arrow-back" size={16} color={COLORS.primary} />
          <Text style={styles.backToLoginText}>Volver al inicio de sesión</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ── EMAIL SENT ────────────────────────────────────────────────────────────────
export function EmailSentScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();
  const { email }  = route.params ?? { email: '' };

  return (
    <View style={sentStyles.container}>
      <View style={sentStyles.iconCircle}>
        <Ionicons name="mail" size={52} color={COLORS.white} />
      </View>
      <Text style={sentStyles.title}>¡Correo enviado!</Text>
      <Text style={sentStyles.body}>
        Enviamos un enlace de recuperación a:
      </Text>
      <Text style={sentStyles.email}>{email}</Text>
      <Text style={sentStyles.hint}>
        Revisa tu bandeja de entrada y también la carpeta de spam.
      </Text>
      <TouchableOpacity
        style={sentStyles.btn}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={sentStyles.btnText}>Volver al inicio de sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  flex:          { flex: 1, backgroundColor: COLORS.background },
  container:     { flex: 1, padding: SPACING.xl, paddingTop: SPACING.xxxl },
  backBtn:       { marginBottom: SPACING.xl },
  iconBox:       { alignItems: 'center', marginBottom: SPACING.xl },
  iconCircle:    { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center' },
  title:         { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  subtitle:      { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, lineHeight: 22, marginBottom: SPACING.xl },
  inputWrap:     { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, backgroundColor: COLORS.white, paddingHorizontal: SPACING.sm, height: 52 },
  inputError:    { borderColor: COLORS.danger },
  input:         { flex: 1, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  errorRow:      { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  errorText:     { fontSize: FONTS.sizes.sm, color: COLORS.danger },
  btn:           { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.xl, ...SHADOWS.md },
  btnDisabled:   { opacity: 0.6 },
  btnText:       { color: COLORS.white, fontSize: FONTS.sizes.base, fontWeight: '700' },
  backToLogin:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: SPACING.xl, gap: 6 },
  backToLoginText:{ fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' },
});

const sentStyles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', padding: SPACING.xl },
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.xl, ...SHADOWS.sos },
  title:      { fontSize: FONTS.sizes.xxxl, fontWeight: '900', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  body:       { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, textAlign: 'center' },
  email:      { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.primary, marginTop: 4, marginBottom: SPACING.base },
  hint:       { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  btn:        { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 52, paddingHorizontal: SPACING.xxl, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.xxl, ...SHADOWS.md },
  btnText:    { color: COLORS.white, fontSize: FONTS.sizes.base, fontWeight: '700' },
});
