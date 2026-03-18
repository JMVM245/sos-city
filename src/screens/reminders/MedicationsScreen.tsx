import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Alert, ScrollView, Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import {
  getUserReminders, createReminder, deleteReminder,
  markReminderComplete, getTodayCompletions, Reminder,
  requestNotificationPermissions,
} from '../../services/remindersService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';

// ─── Shared ReminderCard ──────────────────────────────────────────────────────
function ReminderCard({
  item, isDone, onComplete, onDelete, accentColor,
}: {
  item: Reminder; isDone: boolean;
  onComplete: () => void; onDelete: () => void; accentColor: string;
}) {
  return (
    <View style={[styles.card, isDone && styles.cardDone]}>
      <TouchableOpacity style={[styles.checkCircle, isDone && { backgroundColor: accentColor }]} onPress={onComplete}>
        {isDone && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
      </TouchableOpacity>
      <View style={styles.cardInfo}>
        <Text style={[styles.cardTitle, isDone && styles.strikethrough]}>{item.title}</Text>
        {item.subtitle ? <Text style={styles.cardSub}>{item.subtitle}</Text> : null}
        <Text style={styles.cardTime}>
          <Ionicons name="time-outline" size={12} /> {item.schedule?.time}  ·  {item.schedule?.frequency === 'daily' ? 'Diario' : 'Personalizado'}
        </Text>
      </View>
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
        <Ionicons name="trash-outline" size={20} color={COLORS.textDisabled} />
      </TouchableOpacity>
    </View>
  );
}

// ─── MEDICATIONS ──────────────────────────────────────────────────────────────
export function MedicationsScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();
  const [items,       setItems]       = useState<Reminder[]>([]);
  const [completions, setCompletions] = useState<string[]>([]);

  async function load() {
    if (!user) return;
    const [r, c] = await Promise.all([
      getUserReminders(user.uid, 'medication'),
      getTodayCompletions(user.uid),
    ]);
    setItems(r); setCompletions(c);
  }
  useEffect(() => { load(); }, []);

  async function handleDelete(item: Reminder) {
    Alert.alert('Eliminar', `¿Eliminar ${item.title}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        await deleteReminder(item.id!, item.notificationId);
        load();
      }},
    ]);
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={i => i.id!}
        contentContainerStyle={{ padding: SPACING.base, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="medical" text="No tienes medicamentos registrados" />}
        renderItem={({ item }) => (
          <ReminderCard
            item={item}
            isDone={completions.includes(item.id!)}
            accentColor={COLORS.danger}
            onComplete={async () => { await markReminderComplete(user!.uid, item.id!); load(); }}
            onDelete={() => handleDelete(item)}
          />
        )}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddMedication')}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

export default MedicationsScreen;

// ─── ADD MEDICATION ───────────────────────────────────────────────────────────
export function AddMedicationScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();
  const [name,      setName]      = useState('');
  const [dose,      setDose]      = useState('');
  const [unit,      setUnit]      = useState('mg');
  const [time,      setTime]      = useState('08:00');
  const [notes,     setNotes]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const UNITS = ['mg', 'ml', 'tableta', 'cápsula', 'gotas', 'UI'];

  async function save() {
    if (!name.trim() || !dose.trim()) {
      Alert.alert('Campos requeridos', 'El nombre y la dosis son obligatorios.');
      return;
    }
    setLoading(true);
    await requestNotificationPermissions();
    await createReminder({
      userId:   user!.uid,
      type:     'medication',
      title:    name.trim(),
      subtitle: `${dose} ${unit}`,
      notes:    notes.trim(),
      schedule: { time, days: ['daily'], frequency: 'daily' },
      isActive: true,
    });
    setLoading(false);
    navigation.goBack();
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: SPACING.base }}>
      <Field label="Nombre del medicamento *" value={name} onChange={setName} placeholder="Ej: Metformina" />
      <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
        <View style={{ flex: 1 }}>
          <Field label="Dosis *" value={dose} onChange={setDose} placeholder="Ej: 850" keyboard="numeric" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Unidad</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACING.sm }}>
            {UNITS.map(u => (
              <TouchableOpacity key={u} style={[styles.chip, unit === u && styles.chipActive]} onPress={() => setUnit(u)}>
                <Text style={[styles.chipText, unit === u && styles.chipTextActive]}>{u}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
      <Field label="Hora de toma (HH:MM) *" value={time} onChange={setTime} placeholder="08:00" keyboard="numbers-and-punctuation" />
      <Field label="Notas (opcional)" value={notes} onChange={setNotes} placeholder="Ej: Tomar con comida" multiline />

      <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.6 }]} onPress={save} disabled={loading}>
        <Ionicons name="save-outline" size={20} color={COLORS.white} style={{ marginRight: 8 }} />
        <Text style={styles.saveBtnText}>{loading ? 'Guardando...' : 'Guardar medicamento'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ─── MEALS ────────────────────────────────────────────────────────────────────
export function MealsScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();
  const [items, setItems] = useState<Reminder[]>([]);
  const [completions, setCompletions] = useState<string[]>([]);

  async function load() {
    if (!user) return;
    const [r, c] = await Promise.all([getUserReminders(user.uid, 'meal'), getTodayCompletions(user.uid)]);
    setItems(r); setCompletions(c);
  }
  useEffect(() => { load(); }, []);

  async function addMeal(title: string, time: string, notes: string) {
    await requestNotificationPermissions();
    await createReminder({ userId: user!.uid, type: 'meal', title, notes, schedule: { time, days: ['daily'], frequency: 'daily' }, isActive: true });
    load();
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={i => i.id!}
        contentContainerStyle={{ padding: SPACING.base, paddingBottom: 100 }}
        ListHeaderComponent={
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.secondary} />
            <Text style={styles.infoText}>Toca el círculo para marcar la comida como realizada.</Text>
          </View>
        }
        ListEmptyComponent={<EmptyState icon="restaurant" text="No tienes comidas programadas" />}
        renderItem={({ item }) => (
          <ReminderCard
            item={item} isDone={completions.includes(item.id!)} accentColor={COLORS.success}
            onComplete={async () => { await markReminderComplete(user!.uid, item.id!); load(); }}
            onDelete={async () => { await deleteReminder(item.id!, item.notificationId); load(); }}
          />
        )}
      />
      <TouchableOpacity style={[styles.fab, { backgroundColor: COLORS.success }]}
        onPress={() => Alert.prompt('Nueva comida', 'Nombre:', name => name && addMeal(name, '12:00', ''))}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

// ─── HABITS ───────────────────────────────────────────────────────────────────
const PRESET_HABITS = [
  { title: 'Beber 8 vasos de agua', icon: 'water', color: COLORS.secondary },
  { title: 'Meditar 10 minutos',    icon: 'leaf',  color: COLORS.teal },
  { title: 'Ejercicio diario',      icon: 'fitness', color: COLORS.success },
  { title: 'Dormir 8 horas',        icon: 'moon',  color: COLORS.purple },
  { title: 'Lectura',               icon: 'book',  color: COLORS.warning },
  { title: 'Caminar 10,000 pasos',  icon: 'walk',  color: COLORS.success },
  { title: 'Tomar vitaminas',       icon: 'medical', color: COLORS.danger },
  { title: 'Reducir azúcar',        icon: 'nutrition', color: COLORS.warning },
];

export function HabitsScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();
  const [items, setItems] = useState<Reminder[]>([]);
  const [completions, setCompletions] = useState<string[]>([]);

  async function load() {
    if (!user) return;
    const [r, c] = await Promise.all([getUserReminders(user.uid, 'habit'), getTodayCompletions(user.uid)]);
    setItems(r); setCompletions(c);
  }
  useEffect(() => { load(); }, []);

  return (
    <View style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={i => i.id!}
        contentContainerStyle={{ padding: SPACING.base, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="flame" text="No tienes hábitos registrados" />}
        renderItem={({ item }) => (
          <ReminderCard
            item={item} isDone={completions.includes(item.id!)} accentColor={COLORS.purple}
            onComplete={async () => { await markReminderComplete(user!.uid, item.id!); load(); }}
            onDelete={async () => { await deleteReminder(item.id!, item.notificationId); load(); }}
          />
        )}
      />
      <TouchableOpacity style={[styles.fab, { backgroundColor: COLORS.purple }]} onPress={() => navigation.navigate('AddHabit')}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

export function AddHabitScreen() {
  const navigation = useNavigation<any>();
  const { user }   = useAuthStore();
  const [selected, setSelected] = useState('');
  const [custom,   setCustom]   = useState('');
  const [time,     setTime]     = useState('08:00');
  const [motivMsg, setMotivMsg] = useState('');

  async function save() {
    const title = selected || custom.trim();
    if (!title) return Alert.alert('Elige o escribe un hábito');
    await requestNotificationPermissions();
    await createReminder({
      userId: user!.uid, type: 'habit', title, schedule: { time, days: ['daily'], frequency: 'daily' },
      isActive: true, motivationalMsg: motivMsg || `✨ Recuerda: ${title}`,
    });
    navigation.goBack();
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: SPACING.base }}>
      <Text style={styles.label}>Hábitos sugeridos</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.base }}>
        {PRESET_HABITS.map(h => (
          <TouchableOpacity key={h.title} style={[styles.habitChip, selected === h.title && { backgroundColor: COLORS.purple, borderColor: COLORS.purple }]}
            onPress={() => { setSelected(h.title); setCustom(''); }}>
            <Ionicons name={h.icon as any} size={16} color={selected === h.title ? COLORS.white : COLORS.purple} />
            <Text style={[styles.habitChipText, selected === h.title && { color: COLORS.white }]}>{h.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Field label="O escribe uno personalizado" value={custom} onChange={(t: string) => { setCustom(t); setSelected(''); }} placeholder="Ej: Reducir cafeína" />
      <Field label="Hora del recordatorio (HH:MM)" value={time} onChange={setTime} placeholder="08:00" keyboard="numbers-and-punctuation" />
      <Field label="Mensaje motivacional (opcional)" value={motivMsg} onChange={setMotivMsg} placeholder="¡Tú puedes lograrlo!" multiline />
      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        <Ionicons name="save-outline" size={20} color={COLORS.white} style={{ marginRight: 8 }} />
        <Text style={styles.saveBtnText}>Guardar hábito</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Field({ label, value, onChange, placeholder, keyboard = 'default', multiline = false }: any) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.multiline]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textDisabled}
        keyboardType={keyboard}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
      />
    </>
  );
}

function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.emptyBox}>
      <Ionicons name={icon as any} size={48} color={COLORS.textDisabled} />
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:         { flex: 1, backgroundColor: COLORS.background },
  card:           { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.base, marginBottom: SPACING.sm, ...SHADOWS.sm },
  cardDone:       { opacity: 0.7 },
  checkCircle:    { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.sm },
  cardInfo:       { flex: 1 },
  cardTitle:      { fontSize: FONTS.sizes.base, fontWeight: '600', color: COLORS.textPrimary },
  strikethrough:  { textDecorationLine: 'line-through', color: COLORS.textSecondary },
  cardSub:        { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  cardTime:       { fontSize: FONTS.sizes.xs, color: COLORS.textDisabled, marginTop: 4 },
  deleteBtn:      { padding: SPACING.sm },
  fab:            { position: 'absolute', bottom: 24, right: 24, width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', ...SHADOWS.sos },
  infoCard:       { flexDirection: 'row', backgroundColor: COLORS.secondaryLight, borderRadius: RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.base, gap: 6, alignItems: 'center' },
  infoText:       { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.secondary },
  emptyBox:       { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText:      { fontSize: FONTS.sizes.base, color: COLORS.textDisabled },
  label:          { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4, marginTop: SPACING.sm },
  input:          { backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.base, height: 50, fontSize: FONTS.sizes.base, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  multiline:      { height: 80, paddingTop: SPACING.sm, textAlignVertical: 'top' },
  chip:           { paddingHorizontal: SPACING.sm, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, marginRight: 6 },
  chipActive:     { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  chipText:       { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white, fontWeight: '600' },
  habitChip:      { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: SPACING.sm, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.purple, backgroundColor: COLORS.purpleLight },
  habitChipText:  { fontSize: FONTS.sizes.sm, color: COLORS.purple, fontWeight: '500' },
  saveBtn:        { flexDirection: 'row', backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: SPACING.xl, ...SHADOWS.md },
  saveBtnText:    { color: COLORS.white, fontSize: FONTS.sizes.base, fontWeight: '700' },
});
