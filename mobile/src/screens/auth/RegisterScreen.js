import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuthStore } from '../../store/authStore';
import api from '../../config/api';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

WebBrowser.maybeCompleteAuthSession();

export default function RegisterScreen({ navigation }) {
  const { setUser, setProfile } = useAuthStore();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: 'TU_EXPO_CLIENT_ID.apps.googleusercontent.com',
    androidClientId: 'TU_ANDROID_CLIENT_ID.apps.googleusercontent.com',
  });

  React.useEffect(() => {
    if (response?.type === 'success') handleGoogleToken(response.params.id_token);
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

  async function handleRegister() {
    if (!name || !email || !password) return Alert.alert('Completa todos los campos');
    if (password.length < 8) return Alert.alert('La contraseña debe tener mínimo 8 caracteres');
    setLoading(true);
    try {
      const cred  = await createUserWithEmailAndPassword(auth, email, password);
      const token = await cred.user.getIdToken();
      const res   = await api.post('/auth/register/patient', { firebaseToken: token, name });
      setUser(cred.user);
      setProfile(res.data.user);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={{ color: COLORS.primary }}>← Volver</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>Crear cuenta</Text>
        <Text style={styles.subtitle}>Regístrate como paciente</Text>
      </View>

      <TouchableOpacity style={styles.googleBtn} onPress={() => promptAsync()} disabled={!request || loading}>
        <Text style={styles.googleText}>🔵  Registrarse con Google</Text>
      </TouchableOpacity>

      <View style={styles.divider}>
        <View style={styles.line} /><Text style={styles.dividerText}>o con email</Text><View style={styles.line} />
      </View>

      <Text style={styles.label}>Nombre completo</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Tu nombre" />

      <Text style={styles.label}>Correo electrónico</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail}
        keyboardType="email-address" autoCapitalize="none" placeholder="correo@ejemplo.com" />

      <Text style={styles.label}>Contraseña</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword}
        secureTextEntry placeholder="Mínimo 8 caracteres" />

      <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Crear cuenta</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: SPACING.lg, alignItems: 'center' }}>
        <Text style={{ color: COLORS.textMid }}>¿Ya tienes cuenta? <Text style={{ color: COLORS.primary, ...FONTS.bold }}>Iniciar sesión</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:  { flexGrow: 1, backgroundColor: COLORS.background, padding: SPACING.lg },
  back:       { marginTop: SPACING.xl, marginBottom: SPACING.md },
  header:     { marginBottom: SPACING.xl },
  title:      { fontSize: 26, ...FONTS.bold, color: COLORS.textDark },
  subtitle:   { fontSize: 14, color: COLORS.textMid, marginTop: 4 },
  googleBtn:  { backgroundColor: '#2200ff', borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.lg, paddingVertical: 14, alignItems: 'center', marginBottom: SPACING.md },
  googleText: { fontSize: 15, ...FONTS.semibold, color: COLORS.textDark },
  divider:    { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.sm },
  line:       { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText:{ marginHorizontal: 12, color: COLORS.textLight, fontSize: 13 },
  label:      { fontSize: 13, ...FONTS.semibold, color: COLORS.textDark, marginBottom: 6, marginTop: SPACING.md },
  input:      { backgroundColor: '#000000', borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15, color: COLORS.textDark },
  btn:        { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 16, alignItems: 'center', marginTop: SPACING.xl, elevation: 4 },
  btnText:    { color: '#000000', ...FONTS.bold, fontSize: 16 },
});
