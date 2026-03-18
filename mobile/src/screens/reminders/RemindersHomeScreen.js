import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import api from '../../config/api';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

const TYPE_COLORS = {
  medication: { bg: '#FDE8E8', text: '#C62828', icon: '💊' },
  habit:      { bg: '#EDE7F6', text: '#4527A0', icon: '✨' },
  meal:       { bg: '#E8F5E9', text: '#2E7D32', icon: '🥗' },
};

export default function RemindersHomeScreen() {
  const [reminders,  setReminders]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/reminders');
      setReminders(res.data.reminders || []);
    } catch {}
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { load(); }, []);

  const medications = reminders.filter(r => r.type === 'medication');
  const habits      = reminders.filter(r => r.type === 'habit');
  const meals       = reminders.filter(r => r.type === 'meal');

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={COLORS.primary} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}>

      <View style={styles.headerBg}>
        <Text style={styles.headerTitle}>💊 Mis recordatorios</Text>
        <Text style={styles.headerSub}>Asignados por tu médico</Text>
      </View>

      {reminders.length === 0 && (
        <View style={styles.empty}>
          <Text style={{ fontSize: 48, textAlign: 'center' }}>📋</Text>
          <Text style={styles.emptyTitle}>Sin recordatorios</Text>
          <Text style={styles.emptySub}>Tu médico aún no ha asignado recordatorios</Text>
        </View>
      )}

      {medications.length > 0 && <Section title="💊 Medicamentos" items={medications} color="medication" />}
      {habits.length > 0      && <Section title="✨ Hábitos"      items={habits}      color="habit" />}
      {meals.length > 0       && <Section title="🥗 Comidas"      items={meals}       color="meal" />}
    </ScrollView>
  );
}

function Section({ title, items }) {
  return (
    <View style={{ marginBottom: SPACING.md }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {items.map(item => {
        const c = TYPE_COLORS[item.type];
        return (
          <View key={item._id} style={[styles.card, { backgroundColor: c.bg }]}>
            <Text style={{ fontSize: 28, marginRight: SPACING.md }}>{c.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: c.text }]}>{item.title}</Text>
              {item.dose  && <Text style={styles.cardSub}>Dosis: {item.dose}</Text>}
              {item.notes && <Text style={styles.cardSub}>{item.notes}</Text>}
              {item.motivationalMsg && <Text style={[styles.cardSub, { fontStyle: 'italic' }]}>"{item.motivationalMsg}"</Text>}
              <Text style={styles.cardTime}>⏰ {item.time}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  headerBg:     { backgroundColor: COLORS.primary, padding: SPACING.lg, paddingTop: 60, paddingBottom: SPACING.xl, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTitle:  { fontSize: 22, ...FONTS.bold, color: '#fff' },
  headerSub:    { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  sectionTitle: { fontSize: 16, ...FONTS.bold, color: COLORS.textDark, padding: SPACING.lg, paddingBottom: SPACING.sm },
  card:         { flexDirection: 'row', alignItems: 'flex-start', margin: SPACING.md, marginTop: 0, borderRadius: RADIUS.lg, padding: SPACING.md },
  cardTitle:    { fontSize: 15, ...FONTS.bold },
  cardSub:      { fontSize: 13, color: COLORS.textMid, marginTop: 2 },
  cardTime:     { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
  empty:        { padding: SPACING.xl, alignItems: 'center', marginTop: SPACING.xl },
  emptyTitle:   { fontSize: 18, ...FONTS.bold, color: COLORS.textDark, marginTop: SPACING.md },
  emptySub:     { fontSize: 14, color: COLORS.textMid, marginTop: SPACING.sm, textAlign: 'center' },
});
