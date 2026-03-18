// ── RemindersHomeScreen ───────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { getUserReminders, getTodayCompletions, Reminder } from '../../services/remindersService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const SECTIONS = [
  { key: 'medication', label: 'Medicamentos', icon: 'medical',     color: COLORS.danger,   screen: 'Medications' },
  { key: 'meal',       label: 'Comidas',      icon: 'restaurant',  color: COLORS.success,  screen: 'Meals'       },
  { key: 'habit',      label: 'Hábitos',      icon: 'flame',       color: COLORS.purple,   screen: 'Habits'      },
];

export default function RemindersHomeScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();
  const [reminders,   setReminders]   = useState<Reminder[]>([]);
  const [completions, setCompletions] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [r, c] = await Promise.all([
        getUserReminders(user.uid),
        getTodayCompletions(user.uid),
      ]);
      setReminders(r);
      setCompletions(c);
    })();
  }, []);

  const total     = reminders.length;
  const done      = completions.length;
  const progress  = total > 0 ? done / total : 0;
  const today     = format(new Date(), "EEEE d 'de' MMMM", { locale: es });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Resumen del día */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryDate} numberOfLines={1}>{today}</Text>
        <Text style={styles.summaryTitle}>
          {done} de {total} recordatorios completados
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` as any }]} />
        </View>
      </View>

      {/* Secciones */}
      <Text style={styles.sectionLabel}>Categorías</Text>
      {SECTIONS.map(s => {
        const count = reminders.filter(r => r.type === s.key).length;
        const doneCount = reminders
          .filter(r => r.type === s.key)
          .filter(r => completions.includes(r.id!)).length;
        return (
          <TouchableOpacity
            key={s.key}
            style={styles.sectionCard}
            onPress={() => navigation.navigate(s.screen)}
          >
            <View style={[styles.sectionIcon, { backgroundColor: s.color + '20' }]}>
              <Ionicons name={s.icon as any} size={26} color={s.color} />
            </View>
            <View style={styles.sectionInfo}>
              <Text style={styles.sectionName}>{s.label}</Text>
              <Text style={styles.sectionCount}>{doneCount}/{count} completados hoy</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textDisabled} />
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen:        { flex: 1, backgroundColor: COLORS.background },
  content:       { padding: SPACING.base, paddingBottom: SPACING.xxxl },
  summaryCard:   { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.xl, ...SHADOWS.sos },
  summaryDate:   { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)', textTransform: 'capitalize' },
  summaryTitle:  { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.white, marginTop: 4, marginBottom: SPACING.sm },
  progressBar:   { height: 8, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, overflow: 'hidden' },
  progressFill:  { height: 8, backgroundColor: COLORS.white, borderRadius: 4 },
  sectionLabel:  { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  sectionCard:   { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.base, marginBottom: SPACING.sm, ...SHADOWS.sm },
  sectionIcon:   { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.base },
  sectionInfo:   { flex: 1 },
  sectionName:   { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  sectionCount:  { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
});
