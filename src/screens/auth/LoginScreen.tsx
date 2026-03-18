import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { loginUser, getAuthErrorMessage } from '../../services/authService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';

export default function LoginScreen() {
  const navigation = useNavigation<any>();

  const [email,         setEmail]         = useState('');
  const [password,      setPassword]      = useState('');
  const [showPassword,  setShowPassword]  = useState(false);
  const [loading,       setLoading]       = useState(false);
  const [emailError,    setEmailError]    = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [generalError,  setGeneralError]  = useState('');

  // ── Validaciones ──────────────────────────────────────────────────────────
  function validateEmail(value: string) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value.trim())       return 'El correo es requerido.';
    if (!re.test(value))     return 'Ingresa un correo válido.';
    return '';
  }

  function validatePassword(value: string) {
    if (!value)              return 'La contraseña es requerida.';
    if (value.length < 6)   return 'Mínimo 6 caracteres.';
    return '';
  }

  // ── Login ─────────────────────────────────────────────────────────────────
  async function handleLogin() {
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);
    setGeneralError('');
    if (eErr || pErr) return;

    setLoading(true);
    try {
      await loginUser(email.trim().toLowerCase(), password);
      // RootNavigator redirige automáticamente via onAuthStateChanged
    } catch (e: any) {
      setGeneralError(getAuthErrorMessage(e.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={styles.logoBox}>
          <View style={styles.logoCircle}>
            <Ionicons name="medical" size={48} color={COLORS.white} />
          </View>
          <Text style={styles.appName}>S.O.S City</Text>
          <Text style={styles.tagline}>Tu salud, siempre protegida</Text>
        </View>

        {/* Card del formulario */}
        <View style={styles.card}>
          <Text style={styles.title}>Iniciar sesión</Text>

          {/* Error general */}
          {generalError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.errorBannerText}>{generalError}</Text>
            </View>
          ) : null}

          {/* Email */}
          <Text style={styles.label}>Correo electrónico</Text>
          <View style={[styles.inputWrap, emailError ? styles.inputError : null]}>
            <Ionicons name="mail-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="ejemplo@correo.com"
              placeholderTextColor={COLORS.textDisabled}
              value={email}
              onChangeText={(t) => { setEmail(t); setEmailError(''); setGeneralError(''); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          {emailError ? <Text style={styles.fieldError}>{emailError}</Text> : null}

          {/* Contraseña */}
          <Text style={styles.label}>Contraseña</Text>
          <View style={[styles.inputWrap, passwordError ? styles.inputError : null]}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Tu contraseña"
              placeholderTextColor={COLORS.textDisabled}
              value={password}
              onChangeText={(t) => { setPassword(t); setPasswordError(''); setGeneralError(''); }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          {passwordError ? <Text style={styles.fieldError}>{passwordError}</Text> : null}

          {/* Olvidé contraseña */}
          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          {/* Botón login */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.loginBtnText}>Iniciar sesión</Text>
            }
          </TouchableOpacity>

          {/* Ir a registro */}
          <View style={styles.registerRow}>
            <Text style={styles.registerText}>¿No tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>Regístrate</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:            { flex: 1, backgroundColor: COLORS.background },
  container:       { flexGrow: 1, justifyContent: 'center', padding: SPACING.base },

  logoBox:         { alignItems: 'center', marginBottom: SPACING.xxl },
  logoCircle:      { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md, ...SHADOWS.sos },
  appName:         { fontSize: FONTS.sizes.xxxl, fontWeight: '900', color: COLORS.primary, letterSpacing: 1 },
  tagline:         { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginTop: 4 },

  card:            { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.xl, ...SHADOWS.md },
  title:           { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.base },

  errorBanner:     { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.base, gap: 6 },
  errorBannerText: { color: COLORS.danger, fontSize: FONTS.sizes.sm, flex: 1 },

  label:           { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4, marginTop: SPACING.sm },
  inputWrap:       { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, backgroundColor: COLORS.background, paddingHorizontal: SPACING.sm },
  inputError:      { borderColor: COLORS.danger },
  inputIcon:       { marginRight: 8 },
  input:           { flex: 1, height: 50, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  eyeBtn:          { padding: 8 },
  fieldError:      { fontSize: FONTS.sizes.xs, color: COLORS.danger, marginTop: 3, marginLeft: 4 },

  forgotBtn:       { alignSelf: 'flex-end', marginTop: SPACING.sm, marginBottom: SPACING.base },
  forgotText:      { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' },

  loginBtn:        { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.sm, ...SHADOWS.md },
  loginBtnDisabled:{ opacity: 0.7 },
  loginBtnText:    { color: COLORS.white, fontSize: FONTS.sizes.base, fontWeight: '700', letterSpacing: 0.5 },

  registerRow:     { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.lg },
  registerText:    { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  registerLink:    { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '700' },
});
