import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import api from '../../config/api';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

export default function HomeScreen({ navigation }) {
  const { profile }   = useAuthStore();
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    api.get('/reminders').then(r => setReminders(r.data.reminders || [])).catch(() => {});
  }, []);

  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? '🌅 Buenos días' : hour < 18 ? '☀️ Buenas tardes' : '🌙 Buenas noches';
  const todayMeds = reminders.filter(r => r.type === 'medication').slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.name}>{profile?.name?.split(' ')[0] || 'Usuario'}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 24 }}>👤</Text>
        </View>
      </View>

      {/* Card médico asignado */}
      {profile?.assignedDoctorId ? (
        <View style={styles.doctorCard}>
          <Text style={styles.doctorLabel}>Tu médico</Text>
          <Text style={styles.doctorName}>🩺 Médico asignado</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Chat')}
            style={styles.chatBtn}>
            <Text style={styles.chatBtnText}>💬 Ir al chat</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.doctorCard, { backgroundColor: '#FFF8E1' }]}>
          <Text style={styles.doctorLabel}>Sin médico asignado</Text>
          <Text style={{ color: COLORS.textMid, fontSize: 13, marginTop: 4 }}>Tu médico te enviará un código al correo para conectarse</Text>
        </View>
      )}

      {/* Medicamentos de hoy */}
      <Text style={styles.sectionTitle}>💊 Medicamentos de hoy</Text>
      {todayMeds.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={{ color: COLORS.textMid, textAlign: 'center' }}>Sin medicamentos asignados aún</Text>
        </View>
      ) : (
        todayMeds.map(r => (
          <View key={r._id} style={styles.reminderCard}>
            <View style={styles.reminderDot} />
            <View>
              <Text style={styles.reminderTitle}>{r.title}</Text>
              {r.dose && <Text style={styles.reminderSub}>{r.dose}</Text>}
              <Text style={styles.reminderTime}>⏰ {r.time}</Text>
            </View>
          </View>
        ))
      )}

      {/* Accesos rápidos */}
      <Text style={styles.sectionTitle}>Accesos rápidos</Text>
      <View style={styles.quickGrid}>
        {[
          { icon: '💊', label: 'Recordatorios', screen: 'Recordatorios' },
          { icon: '💬', label: 'Chat médico',   screen: 'Chat' },
          { icon: '👤', label: 'Mi perfil',     screen: 'Perfil' },
          { icon: '🆘', label: 'Emergencia',    screen: 'SOS' },
        ].map(item => (
          <TouchableOpacity key={item.label} style={styles.quickCard} onPress={() => navigation.navigate(item.screen)}>
            <Text style={{ fontSize: 28 }}>{item.icon}</Text>
            <Text style={styles.quickLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: COLORS.background },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, paddingTop: 60, backgroundColor: COLORS.primary, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  greeting:      { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  name:          { fontSize: 24, ...FONTS.bold, color: '#fff', marginTop: 2 },
  avatar:        { width: 48, height: 48, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  doctorCard:    { margin: SPACING.lg, backgroundColor: '#E8EAF6', borderRadius: RADIUS.lg, padding: SPACING.md },
  doctorLabel:   { fontSize: 12, color: COLORS.textMid, ...FONTS.semibold, textTransform: 'uppercase', letterSpacing: 1 },
  doctorName:    { fontSize: 16, ...FONTS.bold, color: COLORS.textDark, marginTop: 4 },
  chatBtn:       { marginTop: SPACING.sm, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 10, alignItems: 'center' },
  chatBtnText:   { color: '#fff', ...FONTS.semibold },
  sectionTitle:  { fontSize: 16, ...FONTS.bold, color: COLORS.textDark, paddingHorizontal: SPACING.lg, marginTop: SPACING.lg, marginBottom: SPACING.sm },
  emptyCard:     { margin: SPACING.lg, marginTop: 0, backgroundColor: '#fff', borderRadius: RADIUS.md, padding: SPACING.lg },
  reminderCard:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginHorizontal: SPACING.lg, marginBottom: SPACING.sm, backgroundColor: '#fff', borderRadius: RADIUS.md, padding: SPACING.md },
  reminderDot:   { width: 12, height: 12, backgroundColor: COLORS.primary, borderRadius: 6 },
  reminderTitle: { fontSize: 15, ...FONTS.semibold, color: COLORS.textDark },
  reminderSub:   { fontSize: 13, color: COLORS.textMid },
  reminderTime:  { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  quickGrid:     { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.md, gap: SPACING.sm, marginBottom: SPACING.lg },
  quickCard:     { flex: 1, minWidth: '45%', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: SPACING.lg, alignItems: 'center', gap: SPACING.sm, elevation: 2 },
  quickLabel:    { fontSize: 13, ...FONTS.semibold, color: COLORS.textDark, textAlign: 'center' },
});
