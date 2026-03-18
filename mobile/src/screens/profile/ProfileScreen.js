import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuthStore } from '../../store/authStore';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

export default function ProfileScreen({ navigation }) {
  const { profile, clearAuth } = useAuthStore();

  async function handleLogout() {
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: async () => {
        await signOut(auth);
        clearAuth();
      }},
    ]);
  }

  const Row = ({ icon, label, value }) => (
    <View style={styles.row}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value || 'No especificado'}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Cabecera */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 32 }}>👤</Text>
        </View>
        <Text style={styles.name}>{profile?.name}</Text>
        <Text style={styles.email}>{profile?.email}</Text>
        {profile?.chatCode && (
          <View style={styles.chatCodeBadge}>
            <Text style={styles.chatCodeText}>💬 Código de chat: {profile.chatCode}</Text>
          </View>
        )}
      </View>

      {/* Datos médicos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏥 Datos médicos</Text>
        <Row icon="🩸" label="Tipo de sangre" value={profile?.bloodType} />
        <Row icon="⚧"  label="Sexo"          value={profile?.sex} />
        <Row icon="⚖️" label="Peso"           value={profile?.weight ? `${profile.weight} kg` : null} />
        <Row icon="📏" label="Talla"          value={profile?.height ? `${profile.height} cm` : null} />
        {profile?.conditions?.length > 0 && <Row icon="⚠️" label="Condiciones" value={profile.conditions.join(', ')} />}
        {profile?.allergies?.length  > 0 && <Row icon="🚫" label="Alergias"    value={profile.allergies.join(', ')} />}
      </View>

      {/* Contacto emergencia */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🆘 Contacto de emergencia</Text>
        <Row icon="👤" label="Nombre"     value={profile?.emergencyContact?.name} />
        <Row icon="💞" label="Relación"   value={profile?.emergencyContact?.relation} />
        <Row icon="📞" label="Teléfono"   value={profile?.emergencyContact?.phone} />
      </View>

      {/* Botón editar */}
      <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('EditProfile')}>
        <Text style={styles.editBtnText}>✏️ Editar perfil</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  header:       { backgroundColor: COLORS.primary, padding: SPACING.lg, paddingTop: 60, alignItems: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, paddingBottom: SPACING.xl },
  avatar:       { width: 80, height: 80, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.md },
  name:         { fontSize: 22, ...FONTS.bold, color: '#fff' },
  email:        { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  chatCodeBadge:{ marginTop: SPACING.sm, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6 },
  chatCodeText: { color: '#fff', fontSize: 13, ...FONTS.semibold },
  section:      { backgroundColor: '#fff', margin: SPACING.md, borderRadius: RADIUS.lg, overflow: 'hidden' },
  sectionTitle: { fontSize: 13, ...FONTS.bold, color: COLORS.textLight, textTransform: 'uppercase', letterSpacing: 1, padding: SPACING.md, paddingBottom: SPACING.sm, backgroundColor: COLORS.background },
  row:          { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.background },
  rowIcon:      { fontSize: 20, marginRight: SPACING.md, width: 30, textAlign: 'center' },
  rowLabel:     { fontSize: 12, color: COLORS.textLight },
  rowValue:     { fontSize: 15, color: COLORS.textDark, ...FONTS.semibold, marginTop: 2 },
  editBtn:      { backgroundColor: COLORS.primary, margin: SPACING.md, borderRadius: RADIUS.lg, paddingVertical: 16, alignItems: 'center', elevation: 4 },
  editBtnText:  { color: '#fff', ...FONTS.bold, fontSize: 15 },
  logoutBtn:    { margin: SPACING.md, marginTop: 0, borderWidth: 2, borderColor: COLORS.sos, borderRadius: RADIUS.lg, paddingVertical: 14, alignItems: 'center' },
  logoutText:   { color: COLORS.sos, ...FONTS.bold },
});
