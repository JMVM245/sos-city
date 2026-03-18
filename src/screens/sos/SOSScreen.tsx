import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
  Animated, Linking, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { db } from '../../services/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';

const EMERGENCY_NUMBER = '123'; // Colombia — cambiar según país

export default function SOSScreen() {
  const navigation  = useNavigation<any>();
  const { profile, user } = useAuthStore();
  const [isActive,  setIsActive]  = useState(false);
  const [countdown, setCountdown] = useState(0);
  const scaleAnim   = useRef(new Animated.Value(1)).current;
  const pulseAnim   = useRef(new Animated.Value(1)).current;
  const timerRef    = useRef<any>(null);

  // Animación de pulso
  React.useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isActive]);

  async function activateSOS() {
    // Obtener ubicación
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Activa la ubicación para usar S.O.S.');
      return;
    }

    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const { latitude, longitude } = loc.coords;

    setIsActive(true);

    // Guardar evento en Firestore
    if (user) {
      await addDoc(collection(db, 'sos_events'), {
        userId:    user.uid,
        latitude,
        longitude,
        mapsLink:  `https://maps.google.com/?q=${latitude},${longitude}`,
        profile:   profile ? {
          name:      profile.displayName,
          bloodType: profile.bloodType,
          conditions:profile.conditions,
          allergies: profile.allergies,
        } : {},
        createdAt: serverTimestamp(),
      });
    }

    // Llamar a emergencias
    Linking.openURL(`tel:${EMERGENCY_NUMBER}`);

    // Enviar SMS a contacto de emergencia
    if (profile?.emergencyContact?.phone) {
      const msg = `🚨 EMERGENCIA: ${profile.displayName} necesita ayuda. Ubicación: https://maps.google.com/?q=${latitude},${longitude}`;
      Linking.openURL(`sms:${profile.emergencyContact.phone}?body=${encodeURIComponent(msg)}`);
    }
  }

  function handleLongPress() {
    let count = 3;
    setCountdown(count);
    Animated.spring(scaleAnim, { toValue: 0.92, useNativeDriver: true }).start();

    timerRef.current = setInterval(() => {
      count -= 1;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(timerRef.current);
        setCountdown(0);
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
        activateSOS();
      }
    }, 1000);
  }

  function handlePressOut() {
    if (countdown > 0) {
      clearInterval(timerRef.current);
      setCountdown(0);
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
    }
  }

  function cancelSOS() {
    setIsActive(false);
    Alert.alert('S.O.S Cancelado', 'La emergencia ha sido cancelada.');
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>

      <Text style={styles.pageTitle}>Emergencia S.O.S</Text>
      <Text style={styles.subtitle}>
        Mantén presionado el botón para activar
      </Text>

      {/* Botón SOS */}
      <View style={styles.sosWrap}>
        {/* Anillos de pulso */}
        {isActive && (
          <>
            <Animated.View style={[styles.pulse, styles.pulse1, { transform: [{ scale: pulseAnim }] }]} />
            <Animated.View style={[styles.pulse, styles.pulse2, { transform: [{ scale: pulseAnim }], opacity: 0.5 }]} />
          </>
        )}

        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={[styles.sosBtn, isActive && styles.sosBtnActive]}
            onLongPress={handleLongPress}
            onPressOut={handlePressOut}
            delayLongPress={100}
            activeOpacity={0.85}
          >
            <Ionicons name="warning" size={52} color={COLORS.white} />
            <Text style={styles.sosBtnLabel}>S.O.S</Text>
            {countdown > 0 && (
              <Text style={styles.countdown}>{countdown}</Text>
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>

      {isActive
        ? <Text style={styles.activeText}>🚨 Emergencia activada — servicios alertados</Text>
        : <Text style={styles.hintText}>Mantén presionado 3 segundos para activar</Text>
      }

      {isActive && (
        <TouchableOpacity style={styles.cancelBtn} onPress={cancelSOS}>
          <Text style={styles.cancelText}>Cancelar emergencia</Text>
        </TouchableOpacity>
      )}

      {/* Perfil médico de emergencia */}
      {profile && (
        <View style={styles.medCard}>
          <View style={styles.medHeader}>
            <Ionicons name="medkit" size={20} color={COLORS.primary} />
            <Text style={styles.medTitle}>Perfil médico de emergencia</Text>
          </View>
          <InfoRow label="Nombre"          value={profile.displayName} />
          <InfoRow label="Tipo de sangre"  value={profile.bloodType || 'No registrado'} />
          <InfoRow label="Condiciones"     value={profile.conditions?.join(', ') || 'Ninguna registrada'} />
          <InfoRow label="Alergias"        value={profile.allergies?.join(', ') || 'Ninguna registrada'} />
          <InfoRow label="Contacto"        value={profile.emergencyContact?.name ? `${profile.emergencyContact.name} — ${profile.emergencyContact.phone}` : 'No registrado'} />
        </View>
      )}

      {/* Número de emergencias */}
      <View style={styles.numberCard}>
        <Ionicons name="call" size={20} color={COLORS.success} />
        <Text style={styles.numberText}>Número de emergencias: </Text>
        <TouchableOpacity onPress={() => Linking.openURL(`tel:${EMERGENCY_NUMBER}`)}>
          <Text style={styles.numberBold}>{EMERGENCY_NUMBER}</Text>
        </TouchableOpacity>
      </View>

    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}:</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:        { flex: 1, backgroundColor: COLORS.background },
  content:       { alignItems: 'center', padding: SPACING.base, paddingBottom: SPACING.xxxl },

  pageTitle:     { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary, marginTop: SPACING.xl, marginBottom: 4 },
  subtitle:      { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, marginBottom: SPACING.xxl },

  sosWrap:       { width: 220, height: 220, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg },
  sosBtn:        { width: 180, height: 180, borderRadius: 90, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', ...SHADOWS.sos },
  sosBtnActive:  { backgroundColor: COLORS.primaryDark },
  sosBtnLabel:   { color: COLORS.white, fontSize: FONTS.sizes.xxl, fontWeight: '900', letterSpacing: 3, marginTop: 4 },
  countdown:     { color: COLORS.white, fontSize: FONTS.sizes.xxxl, fontWeight: '900', position: 'absolute' },

  pulse:         { position: 'absolute', borderRadius: 999, borderWidth: 3, borderColor: COLORS.primary },
  pulse1:        { width: 200, height: 200 },
  pulse2:        { width: 220, height: 220 },

  activeText:    { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.danger, marginBottom: SPACING.base },
  hintText:      { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginBottom: SPACING.base },

  cancelBtn:     { backgroundColor: COLORS.white, borderWidth: 2, borderColor: COLORS.danger, borderRadius: RADIUS.md, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.sm, marginBottom: SPACING.xl },
  cancelText:    { color: COLORS.danger, fontWeight: '700', fontSize: FONTS.sizes.base },

  medCard:       { width: '100%', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.base, marginBottom: SPACING.base, ...SHADOWS.sm },
  medHeader:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.divider, paddingBottom: SPACING.sm },
  medTitle:      { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  infoRow:       { flexDirection: 'row', marginBottom: 6 },
  infoLabel:     { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary, width: 110 },
  infoValue:     { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textPrimary },

  numberCard:    { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.successLight, borderRadius: RADIUS.md, padding: SPACING.base, width: '100%' },
  numberText:    { fontSize: FONTS.sizes.sm, color: COLORS.textPrimary },
  numberBold:    { fontSize: FONTS.sizes.base, fontWeight: '900', color: COLORS.success },
});
