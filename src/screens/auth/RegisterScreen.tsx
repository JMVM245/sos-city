import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { registerUser, getAuthErrorMessage } from '../../services/authService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';

function PasswordStrength({ password }: { password: string }) {
  const hasLength  = password.length >= 8;
  const hasUpper   = /[A-Z]/.test(password);
  const hasNumber  = /[0-9]/.test(password);
  const score      = [hasLength, hasUpper, hasNumber].filter(Boolean).length;
  const labels     = ['', 'Débil', 'Media', 'Fuerte'];
  const colors     = ['', COLORS.danger, COLORS.warning, COLORS.success];

  if (!password) return null;
  return (
    <View style={{ marginTop: 6 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {[1, 2, 3].map(i => (
          <View key={i} style={{
            flex: 1, height: 4, borderRadius: 2,
            backgroundColor: i <= score ? colors[score] : COLORS.border,
          }} />
        ))}
      </View>
      <Text style={{ fontSize: 11, color: colors[score], marginTop: 2 }}>{labels[score]}</Text>
      <Text style={{ fontSize: 10, color: COLORS.textSecondary, marginTop: 2 }}>
        {!hasLength && '• Mínimo 8 caracteres  '}
        {!hasUpper  && '• Al menos 1 mayúscula  '}
        {!hasNumber && '• Al menos 1 número'}
      </Text>
    </View>
  );
}

export default function RegisterScreen() {
  const navigation = useNavigation<any>();

  const [name,          setName]          = useState('');
  const [email,         setEmail]         = useState('');
  const [password,      setPassword]      = useState('');
  const [confirm,       setConfirm]       = useState('');
  const [showPass,      setShowPass]      = useState(false);
  const [showConfirm,   setShowConfirm]   = useState(false);
  const [accepted,      setAccepted]      = useState(false);
  const [loading,       setLoading]       = useState(false);
  const [errors,        setErrors]        = useState<Record<string, string>>({});
  const [generalError,  setGeneralError]  = useState('');

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2)
      e.name = 'El nombre debe tener al menos 2 caracteres.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = 'Ingresa un correo válido.';
    if (!password || password.length < 8)
      e.password = 'La contraseña debe tener al menos 8 caracteres.';
    else if (!/[A-Z]/.test(password))
      e.password = 'Debe incluir al menos una letra mayúscula.';
    else if (!/[0-9]/.test(password))
      e.password = 'Debe incluir al menos un número.';
    if (confirm !== password)
      e.confirm = 'Las contraseñas no coinciden.';
    if (!accepted)
      e.terms = 'Debes aceptar los términos para continuar.';
    return e;
  }

  async function handleRegister() {
    const e = validate();
    setErrors(e);
    setGeneralError('');
    if (Object.keys(e).length > 0) return;

    setLoading(true);
    try {
      await registerUser(name.trim(), email.trim().toLowerCase(), password);
      navigation.navigate('EmailSent', { email: email.trim().toLowerCase() });
    } catch (err: any) {
      setGeneralError(getAuthErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  }

  const Field = ({ label, value, onChange, placeholder, secure, showToggle, onToggle, error, keyboardType = 'default' }: any) => (
    <>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, error && styles.inputError]}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textDisabled}
          value={value}
          onChangeText={(t) => { onChange(t); setErrors(prev => ({ ...prev, [label]: '' })); }}
          secureTextEntry={secure}
          autoCapitalize="none"
          keyboardType={keyboardType}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle} style={{ padding: 8 }}>
            <Ionicons name={!secure ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </>
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Ionicons name="medical" size={36} color={COLORS.white} />
          </View>
          <Text style={styles.title}>Crear cuenta</Text>
          <Text style={styles.subtitle}>Únete a S.O.S City</Text>
        </View>

        <View style={styles.card}>
          {generalError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.errorBannerText}>{generalError}</Text>
            </View>
          ) : null}

          {/* Nombre */}
          <Text style={styles.label}>Nombre completo</Text>
          <View style={[styles.inputWrap, errors.name && styles.inputError]}>
            <Ionicons name="person-outline" size={20} color={COLORS.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              placeholder="Tu nombre completo"
              placeholderTextColor={COLORS.textDisabled}
              value={name}
              onChangeText={(t) => { setName(t); setErrors(p => ({ ...p, name: '' })); }}
              autoCapitalize="words"
            />
          </View>
          {errors.name ? <Text style={styles.fieldError}>{errors.name}</Text> : null}

          {/* Email */}
          <Text style={[styles.label, { marginTop: SPACING.sm }]}>Correo electrónico</Text>
          <View style={[styles.inputWrap, errors.email && styles.inputError]}>
            <Ionicons name="mail-outline" size={20} color={COLORS.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              placeholder="ejemplo@correo.com"
              placeholderTextColor={COLORS.textDisabled}
              value={email}
              onChangeText={(t) => { setEmail(t); setErrors(p => ({ ...p, email: '' })); }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          {errors.email ? <Text style={styles.fieldError}>{errors.email}</Text> : null}

          {/* Contraseña */}
          <Text style={[styles.label, { marginTop: SPACING.sm }]}>Contraseña</Text>
          <View style={[styles.inputWrap, errors.password && styles.inputError]}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              placeholder="Mínimo 8 caracteres"
              placeholderTextColor={COLORS.textDisabled}
              value={password}
              onChangeText={(t) => { setPassword(t); setErrors(p => ({ ...p, password: '' })); }}
              secureTextEntry={!showPass}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={{ padding: 8 }}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <PasswordStrength password={password} />
          {errors.password ? <Text style={styles.fieldError}>{errors.password}</Text> : null}

          {/* Confirmar */}
          <Text style={[styles.label, { marginTop: SPACING.sm }]}>Confirmar contraseña</Text>
          <View style={[styles.inputWrap, errors.confirm && styles.inputError]}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              placeholder="Repite tu contraseña"
              placeholderTextColor={COLORS.textDisabled}
              value={confirm}
              onChangeText={(t) => { setConfirm(t); setErrors(p => ({ ...p, confirm: '' })); }}
              secureTextEntry={!showConfirm}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={{ padding: 8 }}>
              <Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          {errors.confirm ? <Text style={styles.fieldError}>{errors.confirm}</Text> : null}

          {/* Términos */}
          <TouchableOpacity style={styles.termsRow} onPress={() => setAccepted(!accepted)}>
            <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
              {accepted && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
            </View>
            <Text style={styles.termsText}>
              Acepto los{' '}
              <Text style={styles.termsLink}>Términos y Condiciones</Text>
              {' '}y la{' '}
              <Text style={styles.termsLink}>Política de Privacidad</Text>
            </Text>
          </TouchableOpacity>
          {errors.terms ? <Text style={styles.fieldError}>{errors.terms}</Text> : null}

          {/* Botón */}
          <TouchableOpacity
            style={[styles.btn, (!accepted || loading) && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={!accepted || loading}
          >
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.btnText}>Crear cuenta</Text>
            }
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Inicia sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:             { flex: 1, backgroundColor: COLORS.background },
  container:        { flexGrow: 1, padding: SPACING.base, paddingTop: SPACING.xxl },
  backBtn:          { marginBottom: SPACING.sm },
  header:           { alignItems: 'center', marginBottom: SPACING.xl },
  logoCircle:       { width: 70, height: 70, borderRadius: 35, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm, ...SHADOWS.sos },
  title:            { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary },
  subtitle:         { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginTop: 2 },
  card:             { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.xl, ...SHADOWS.md },
  errorBanner:      { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.base, gap: 6 },
  errorBannerText:  { color: COLORS.danger, fontSize: FONTS.sizes.sm, flex: 1 },
  label:            { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4 },
  inputWrap:        { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, backgroundColor: COLORS.background, paddingHorizontal: SPACING.sm },
  inputError:       { borderColor: COLORS.danger },
  input:            { flex: 1, height: 50, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  fieldError:       { fontSize: FONTS.sizes.xs, color: COLORS.danger, marginTop: 3, marginLeft: 4 },
  termsRow:         { flexDirection: 'row', alignItems: 'flex-start', marginTop: SPACING.base, gap: 10 },
  checkbox:         { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center', marginTop: 1 },
  checkboxChecked:  { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  termsText:        { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  termsLink:        { color: COLORS.primary, fontWeight: '600' },
  btn:              { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.lg, ...SHADOWS.md },
  btnDisabled:      { opacity: 0.5 },
  btnText:          { color: COLORS.white, fontSize: FONTS.sizes.base, fontWeight: '700' },
  loginRow:         { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.lg },
  loginText:        { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  loginLink:        { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '700' },
});
