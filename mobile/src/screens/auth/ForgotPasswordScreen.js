import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

export default function ForgotPasswordScreen({ navigation }) {
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);

  async function handleReset() {
    if (!email) return Alert.alert('Ingresa tu correo');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch {
      Alert.alert('Error', 'No se pudo enviar el correo');
    } finally { setLoading(false); }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={{ color: COLORS.primary }}>← Volver</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Recuperar contraseña</Text>
      <Text style={styles.subtitle}>Te enviaremos un enlace a tu correo para restablecer tu contraseña.</Text>

      {sent ? (
        <View style={styles.successBox}>
          <Text style={styles.successText}>✅ Correo enviado. Revisa tu bandeja de entrada.</Text>
        </View>
      ) : (
        <>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" placeholder="correo@ejemplo.com" />
          <TouchableOpacity style={styles.btn} onPress={handleReset} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Enviar enlace</Text>}
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg },
  back:        { marginTop: SPACING.xl, marginBottom: SPACING.lg },
  title:       { fontSize: 24, ...FONTS.bold, color: COLORS.textDark, marginBottom: SPACING.sm },
  subtitle:    { fontSize: 14, color: COLORS.textMid, lineHeight: 22, marginBottom: SPACING.lg },
  label:       { fontSize: 13, ...FONTS.semibold, color: COLORS.textDark, marginBottom: 6 },
  input:       { backgroundColor: '#fff', borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15 },
  btn:         { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 16, alignItems: 'center', marginTop: SPACING.lg, elevation: 4 },
  btnText:     { color: '#fff', ...FONTS.bold, fontSize: 16 },
  successBox:  { backgroundColor: '#E8F5E9', borderRadius: RADIUS.md, padding: SPACING.md, marginTop: SPACING.lg },
  successText: { color: '#2E7D32', fontSize: 14, textAlign: 'center' },
});
