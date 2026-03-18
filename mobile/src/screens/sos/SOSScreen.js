import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Alert, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { useAuthStore } from '../../store/authStore';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

export default function SOSScreen() {
  const { profile } = useAuthStore();
  const [loading,   setLoading]   = useState(false);
  const [sent,      setSent]      = useState(false);
  const [location,  setLocation]  = useState(null);

  async function handleSOS() {
    Alert.alert(
      '🆘 Activar SOS',
      '¿Confirmas que necesitas ayuda de emergencia?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Confirmar SOS', style: 'destructive', onPress: activateSOS },
      ]
    );
  }

  async function activateSOS() {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      let loc = null;
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({});
        loc = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        setLocation(loc);
      }

      // Llamar al número de emergencia del contacto
      const phone = profile?.emergencyContact?.phone;
      if (phone) {
        Linking.openURL(`tel:${phone}`);
      } else {
        Linking.openURL('tel:123'); // número de emergencias Colombia
      }

      setSent(true);
    } catch (e) {
      Alert.alert('Error', 'No se pudo activar SOS');
    } finally { setLoading(false); }
  }

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Text style={styles.title}>🆘 Emergencia</Text>
        <Text style={styles.sub}>Presiona el botón para activar la alerta de emergencia y llamar a tu contacto</Text>
      </View>

      {sent ? (
        <View style={styles.sentBox}>
          <Text style={{ fontSize: 48 }}>✅</Text>
          <Text style={styles.sentTitle}>SOS Activado</Text>
          {location && (
            <Text style={styles.locationText}>📍 {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</Text>
          )}
          <TouchableOpacity style={styles.resetBtn} onPress={() => setSent(false)}>
            <Text style={styles.resetText}>Cancelar alerta</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.sosBtn} onPress={handleSOS} disabled={loading} activeOpacity={0.8}>
          {loading ? <ActivityIndicator color="#fff" size="large" /> : (
            <>
              <Text style={styles.sosBtnText}>SOS</Text>
              <Text style={styles.sosBtnSub}>Presionar</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {/* Info de contacto */}
      <View style={styles.contactCard}>
        <Text style={styles.contactLabel}>Contacto de emergencia</Text>
        {profile?.emergencyContact?.name ? (
          <>
            <Text style={styles.contactName}>{profile.emergencyContact.name}</Text>
            <Text style={styles.contactRel}>{profile.emergencyContact.relation}</Text>
            <Text style={styles.contactPhone}>📞 {profile.emergencyContact.phone}</Text>
          </>
        ) : (
          <Text style={{ color: COLORS.textLight, fontSize: 13 }}>No configurado. Ve a tu perfil.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', paddingTop: 60 },
  top:          { alignItems: 'center', paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl },
  title:        { fontSize: 26, ...FONTS.bold, color: COLORS.textDark },
  sub:          { fontSize: 14, color: COLORS.textMid, textAlign: 'center', marginTop: SPACING.sm, lineHeight: 22 },
  sosBtn:       { width: 180, height: 180, borderRadius: 90, backgroundColor: COLORS.sos, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.sos, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 12 },
  sosBtnText:   { fontSize: 40, ...FONTS.bold, color: '#fff', letterSpacing: 2 },
  sosBtnSub:    { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  sentBox:      { alignItems: 'center', padding: SPACING.xl },
  sentTitle:    { fontSize: 22, ...FONTS.bold, color: COLORS.success, marginTop: SPACING.md },
  locationText: { fontSize: 13, color: COLORS.textMid, marginTop: SPACING.sm },
  resetBtn:     { marginTop: SPACING.lg, borderWidth: 2, borderColor: COLORS.sos, borderRadius: RADIUS.lg, paddingVertical: 12, paddingHorizontal: SPACING.xl },
  resetText:    { color: COLORS.sos, ...FONTS.semibold },
  contactCard:  { position: 'absolute', bottom: SPACING.xl, left: SPACING.lg, right: SPACING.lg, backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  contactLabel: { fontSize: 12, ...FONTS.semibold, color: COLORS.textLight, textTransform: 'uppercase', letterSpacing: 1, marginBottom: SPACING.sm },
  contactName:  { fontSize: 16, ...FONTS.bold, color: COLORS.textDark },
  contactRel:   { fontSize: 13, color: COLORS.textMid },
  contactPhone: { fontSize: 14, ...FONTS.semibold, color: COLORS.primary, marginTop: 4 },
});
