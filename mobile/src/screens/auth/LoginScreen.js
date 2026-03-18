import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuthStore } from '../../store/authStore';
import api from '../../config/api';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen({ navigation }) {
  const { setUser, setProfile } = useAuthStore();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: 'TU_EXPO_CLIENT_ID.apps.googleusercontent.com', // reemplaza en producción
    androidClientId: 'TU_ANDROID_CLIENT_ID.apps.googleusercontent.com',
  });

  React.useEffect(() => {
    if (response?.type === 'success') {
      handleGoogleToken(response.params.id_token);
    }
  }, [response]);

  async function handleGoogleToken(idToken) {
    setLoading(true);
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      const result     = await signInWithCredential(auth, credential);
      const token      = await result.user.getIdToken();
      const res        = await api.post('/auth/register/patient', { firebaseToken: token, name: result.user.displayName });
      setUser(result.user);
      setProfile(res.data.user);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  }

  async function handleEmailLogin() {
    if (!email || !password) return Alert.alert('Completa los campos');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const res = await api.get('/auth/me');
      setProfile(res.data.profile);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || 'Correo o contraseña incorrectos');
    } finally { setLoading(false); }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏥</Text>
        </View>
        <Text style={styles.title}>S.O.S City</Text>
        <Text style={styles.subtitle}>Tu salud, nuestra prioridad</Text>
      </View>

      {/* Google */}
      <TouchableOpacity style={styles.googleBtn} onPress={() => promptAsync()} disabled={!request || loading}>
        <Text style={styles.googleText}>🔵  Continuar con Google</Text>
      </TouchableOpacity>

      <View style={styles.divider}>
        <View style={styles.line} /><Text style={styles.dividerText}>o</Text><View style={styles.line} />
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" placeholder="correo@ejemplo.com" />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword}
          secureTextEntry placeholder="••••••••" />

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={styles.forgot}>¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btn} onPress={handleEmailLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Iniciar sesión</Text>}
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
        <Text style={styles.registerText}>¿No tienes cuenta? <Text style={{ color: COLORS.primary, ...FONTS.bold }}>Regístrate</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:   { flexGrow: 1, backgroundColor: COLORS.background, padding: SPACING.lg, justifyContent: 'center' },
  header:      { alignItems: 'center', marginBottom: SPACING.xl },
  logo:        { width: 80, height: 80, backgroundColor: COLORS.primary, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  logoText:    { fontSize: 36 },
  title:       { fontSize: 28, ...FONTS.bold, color: COLORS.textDark },
  subtitle:    { fontSize: 14, color: COLORS.textMid, marginTop: 4 },
  googleBtn:   { backgroundColor: '#2b00ff', borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.lg, paddingVertical: 14, alignItems: 'center', marginBottom: SPACING.md },
  googleText:  { fontSize: 15, ...FONTS.semibold, color: COLORS.textDark },
  divider:     { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.sm },
  line:        { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, color: COLORS.textLight, fontSize: 13 },
  form:        { marginTop: SPACING.sm },
  label:       { fontSize: 13, ...FONTS.semibold, color: COLORS.textDark, marginBottom: 6, marginTop: SPACING.md },
  input:       { backgroundColor: '#000000', borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15, color: COLORS.textDark },
  forgot:      { textAlign: 'right', color: COLORS.primary, fontSize: 13, marginTop: SPACING.sm },
  btn:         { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 16, alignItems: 'center', marginTop: SPACING.lg, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  btnText:     { color: '#000000', ...FONTS.bold, fontSize: 16 },
  registerLink:{ marginTop: SPACING.lg, alignItems: 'center' },
  registerText:{ color: COLORS.textMid, fontSize: 14 },
});
