import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, Image, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuthStore } from '../../store/authStore';
import { updateUserProfile } from '../../services/authService';
import { logoutUser } from '../../services/authService';
import { storage } from '../../services/firebase';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';

// ─── PROFILE SCREEN (vista) ────────────────────────────────────────────────
export default function ProfileScreen() {
  const navigation   = useNavigation<any>();
  const { profile, user, clearAuth } = useAuthStore();

  async function handleLogout() {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: async () => {
        await logoutUser();
        clearAuth();
      }},
    ]);
  }

  const Section = ({ title, children }: any) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  const Row = ({ label, value, icon }: { label: string; value: string; icon?: string }) => (
    <View style={styles.row}>
      {icon ? <Ionicons name={icon as any} size={16} color={COLORS.textSecondary} style={{ marginRight: 8 }} /> : null}
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || '—'}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>

      {/* Header de perfil */}
      <View style={styles.profileHeader}>
        {profile?.photoURL
          ? <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
          : <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={44} color={COLORS.white} />
            </View>
        }
        <Text style={styles.profileName}>{profile?.displayName || '—'}</Text>
        <Text style={styles.profileEmail}>{profile?.email || '—'}</Text>
        <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('EditProfile')}>
          <Ionicons name="pencil" size={16} color={COLORS.white} />
          <Text style={styles.editBtnText}>Editar perfil</Text>
        </TouchableOpacity>
      </View>

      {/* Info médica */}
      <Section title="🩸 Información médica">
        <Row label="Tipo de sangre"   value={profile?.bloodType || ''} />
        <Row label="Peso"             value={profile?.weight    ? `${profile.weight} kg` : ''} />
        <Row label="Altura"           value={profile?.height    ? `${profile.height} cm` : ''} />
      </Section>

      <Section title="⚠️ Condiciones crónicas">
        {profile?.conditions?.length
          ? profile.conditions.map((c, i) => <Text key={i} style={styles.tag}>• {c}</Text>)
          : <Text style={styles.emptyTag}>Ninguna registrada</Text>}
      </Section>

      <Section title="🚫 Alergias">
        {profile?.allergies?.length
          ? profile.allergies.map((a, i) => <Text key={i} style={styles.tag}>• {a}</Text>)
          : <Text style={styles.emptyTag}>Ninguna registrada</Text>}
      </Section>

      <Section title="📞 Contacto de emergencia">
        <Row label="Nombre"    value={profile?.emergencyContact?.name     || ''} />
        <Row label="Relación"  value={profile?.emergencyContact?.relation || ''} />
        <Row label="Teléfono"  value={profile?.emergencyContact?.phone    || ''} />
      </Section>

      {/* Configuración */}
      <TouchableOpacity style={styles.settingsBtn} onPress={() => navigation.navigate('Settings')}>
        <Ionicons name="settings-outline" size={20} color={COLORS.textPrimary} />
        <Text style={styles.settingsBtnText}>Configuración</Text>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textDisabled} />
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

// ─── EDIT PROFILE SCREEN ──────────────────────────────────────────────────────
export function EditProfileScreen() {
  const navigation        = useNavigation<any>();
  const { profile, user, setProfile } = useAuthStore();

  const [name,      setName]      = useState(profile?.displayName || '');
  const [phone,     setPhone]     = useState(profile?.phone       || '');
  const [blood,     setBlood]     = useState(profile?.bloodType   || '');
  const [weight,    setWeight]    = useState(profile?.weight?.toString()  || '');
  const [height,    setHeight]    = useState(profile?.height?.toString()  || '');
  const [conditions,setConditions]= useState(profile?.conditions?.join(', ') || '');
  const [allergies, setAllergies] = useState(profile?.allergies?.join(', ')  || '');
  const [ecName,    setEcName]    = useState(profile?.emergencyContact?.name     || '');
  const [ecRelation,setEcRelation]= useState(profile?.emergencyContact?.relation || '');
  const [ecPhone,   setEcPhone]   = useState(profile?.emergencyContact?.phone    || '');
  const [uploading, setUploading] = useState(false);
  const [loading,   setLoading]   = useState(false);

  const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.6,
    });
    if (result.canceled || !user) return;
    setUploading(true);
    const uri      = result.assets[0].uri;
    const response = await fetch(uri);
    const blob     = await response.blob();
    const storageRef = ref(storage, `profile-photos/${user.uid}.jpg`);
    await uploadBytes(storageRef, blob);
    const url = await getDownloadURL(storageRef);
    await updateUserProfile(user.uid, { photoURL: url });
    setProfile({ ...profile!, photoURL: url });
    setUploading(false);
    Alert.alert('✅', 'Foto actualizada correctamente');
  }

  async function save() {
    if (!name.trim()) return Alert.alert('El nombre es requerido');
    setLoading(true);
    const data = {
      displayName:      name.trim(),
      phone:            phone.trim(),
      bloodType:        blood,
      weight:           weight   ? parseFloat(weight)   : null,
      height:           height   ? parseFloat(height)   : null,
      conditions:       conditions.split(',').map(s => s.trim()).filter(Boolean),
      allergies:        allergies.split(',').map(s => s.trim()).filter(Boolean),
      emergencyContact: { name: ecName, relation: ecRelation, phone: ecPhone },
    };
    await updateUserProfile(user!.uid, data);
    setProfile({ ...profile!, ...data });
    setLoading(false);
    Alert.alert('✅ Perfil actualizado', 'Los cambios fueron guardados correctamente.');
    navigation.goBack();
  }

  const F = ({ label, value, onChange, placeholder, keyboard = 'default' }: any) => (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input} value={value} onChangeText={onChange}
        placeholder={placeholder} placeholderTextColor={COLORS.textDisabled}
        keyboardType={keyboard}
      />
    </>
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: SPACING.base, paddingBottom: 60 }}>

      {/* Foto */}
      <View style={{ alignItems: 'center', marginBottom: SPACING.xl }}>
        {profile?.photoURL
          ? <Image source={{ uri: profile.photoURL }} style={[styles.avatar, { marginBottom: 12 }]} />
          : <View style={[styles.avatarPlaceholder, { marginBottom: 12 }]}><Ionicons name="person" size={44} color={COLORS.white} /></View>}
        <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto} disabled={uploading}>
          {uploading
            ? <ActivityIndicator color={COLORS.primary} />
            : <><Ionicons name="camera-outline" size={18} color={COLORS.primary} /><Text style={styles.photoBtnText}>Cambiar foto</Text></>}
        </TouchableOpacity>
      </View>

      <F label="Nombre completo *" value={name} onChange={setName} placeholder="Tu nombre" />
      <F label="Teléfono" value={phone} onChange={setPhone} placeholder="3001234567" keyboard="phone-pad" />

      <Text style={styles.label}>Tipo de sangre</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.base }}>
        {BLOOD_TYPES.map(b => (
          <TouchableOpacity key={b} style={[styles.chip, blood === b && styles.chipActive]} onPress={() => setBlood(b)}>
            <Text style={[styles.chipText, blood === b && { color: COLORS.white }]}>{b}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
        <View style={{ flex: 1 }}><F label="Peso (kg)" value={weight} onChange={setWeight} placeholder="70" keyboard="numeric" /></View>
        <View style={{ flex: 1 }}><F label="Altura (cm)" value={height} onChange={setHeight} placeholder="170" keyboard="numeric" /></View>
      </View>

      <F label="Condiciones crónicas (separadas por coma)" value={conditions} onChange={setConditions} placeholder="Diabetes, Hipertensión" />
      <F label="Alergias (separadas por coma)" value={allergies} onChange={setAllergies} placeholder="Penicilina, Mariscos" />

      <Text style={[styles.label, { marginTop: SPACING.base, fontWeight: '700', fontSize: FONTS.sizes.base }]}>Contacto de emergencia</Text>
      <F label="Nombre del contacto" value={ecName}     onChange={setEcName}     placeholder="Mamá" />
      <F label="Relación"            value={ecRelation} onChange={setEcRelation} placeholder="Madre" />
      <F label="Teléfono del contacto" value={ecPhone}  onChange={setEcPhone}    placeholder="3009876543" keyboard="phone-pad" />

      <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.6 }]} onPress={save} disabled={loading}>
        {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.saveBtnText}>Guardar cambios</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

// ─── SETTINGS SCREEN ─────────────────────────────────────────────────────────
export function SettingsScreen() {
  const { clearAuth } = useAuthStore();
  async function handleLogout() {
    await logoutUser(); clearAuth();
  }
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background, padding: SPACING.base }}>
      <Text style={{ fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.xl }}>Configuración</Text>
      <TouchableOpacity style={styles.settingsBtn} onPress={() => Alert.alert('Próximamente', 'Notificaciones')}>
        <Ionicons name="notifications-outline" size={20} color={COLORS.textPrimary} />
        <Text style={styles.settingsBtnText}>Notificaciones</Text>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textDisabled} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:           { flex: 1, backgroundColor: COLORS.background },
  content:          { padding: SPACING.base, paddingBottom: 60 },
  profileHeader:    { alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.xl, marginBottom: SPACING.base, ...SHADOWS.sm },
  avatar:           { width: 90, height: 90, borderRadius: 45, marginBottom: SPACING.sm },
  avatarPlaceholder:{ width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm },
  profileName:      { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.textPrimary },
  profileEmail:     { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  editBtn:          { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: RADIUS.full, paddingHorizontal: SPACING.base, paddingVertical: 8, marginTop: SPACING.sm, gap: 6 },
  editBtnText:      { color: COLORS.white, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  section:          { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.base, marginBottom: SPACING.sm, ...SHADOWS.sm },
  sectionTitle:     { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.divider, paddingBottom: 8 },
  row:              { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  rowLabel:         { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, width: 120 },
  rowValue:         { flex: 1, fontSize: FONTS.sizes.sm, fontWeight: '500', color: COLORS.textPrimary },
  tag:              { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, paddingVertical: 3 },
  emptyTag:         { fontSize: FONTS.sizes.sm, color: COLORS.textDisabled, fontStyle: 'italic' },
  settingsBtn:      { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.base, marginBottom: SPACING.sm, ...SHADOWS.sm, gap: 10 },
  settingsBtnText:  { flex: 1, fontSize: FONTS.sizes.base, color: COLORS.textPrimary },
  logoutBtn:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: COLORS.danger, borderRadius: RADIUS.md, padding: SPACING.base, marginTop: SPACING.base, gap: 8 },
  logoutText:       { color: COLORS.danger, fontSize: FONTS.sizes.base, fontWeight: '700' },
  label:            { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4, marginTop: SPACING.sm },
  input:            { backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.base, height: 50, fontSize: FONTS.sizes.base, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  chip:             { paddingHorizontal: SPACING.sm, paddingVertical: 7, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border },
  chipActive:       { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:         { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  photoBtn:         { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: RADIUS.full, paddingHorizontal: SPACING.base, paddingVertical: 8 },
  photoBtnText:     { color: COLORS.primary, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  saveBtn:          { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.xl, ...SHADOWS.md },
  saveBtnText:      { color: COLORS.white, fontSize: FONTS.sizes.base, fontWeight: '700' },
});
