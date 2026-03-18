import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import api from '../../config/api';
import { useAuthStore } from '../../store/authStore';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';

export default function EditProfileScreen({ navigation }) {
  const { profile, setProfile } = useAuthStore();
  const [form, setForm] = useState({
    name:       profile?.name        || '',
    phone:      profile?.phone       || '',
    bloodType:  profile?.bloodType   || '',
    sex:        profile?.sex         || '',
    weight:     profile?.weight?.toString() || '',
    height:     profile?.height?.toString() || '',
    conditions: profile?.conditions?.join(', ') || '',
    allergies:  profile?.allergies?.join(', ')  || '',
    ecName:     profile?.emergencyContact?.name     || '',
    ecRelation: profile?.emergencyContact?.relation || '',
    ecPhone:    profile?.emergencyContact?.phone    || '',
  });
  const [saving, setSaving] = useState(false);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  async function handleSave() {
    setSaving(true);
    try {
      const body = {
        name:       form.name,
        phone:      form.phone,
        bloodType:  form.bloodType,
        sex:        form.sex,
        weight:     form.weight  ? parseFloat(form.weight)  : null,
        height:     form.height  ? parseFloat(form.height)  : null,
        conditions: form.conditions ? form.conditions.split(',').map(s => s.trim()).filter(Boolean) : [],
        allergies:  form.allergies  ? form.allergies.split(',').map(s => s.trim()).filter(Boolean)  : [],
        emergencyContact: { name: form.ecName, relation: form.ecRelation, phone: form.ecPhone },
      };
      const res = await api.put('/users/profile', body);
      setProfile(res.data.user);
      Alert.alert('✅ Guardado', 'Tu perfil fue actualizado.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || 'No se pudo guardar');
    } finally { setSaving(false); }
  }

  const Field = ({ label, fkey, placeholder, keyboardType, multiline }) => (
    <View style={{ marginBottom: SPACING.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={form[fkey]}
        onChangeText={v => set(fkey, v)}
        placeholder={placeholder}
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        style={[styles.input, multiline && { height: 80, textAlignVertical: 'top' }]}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: '#fff' }}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar perfil</Text>
        <View />
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Información personal</Text>
        <Field label="Nombre completo" fkey="name" />
        <Field label="Teléfono"        fkey="phone" keyboardType="phone-pad" />
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Datos médicos</Text>
        <Field label="Tipo de sangre (ej: A+)" fkey="bloodType" />
        <Field label="Sexo"    fkey="sex" />
        <Field label="Peso (kg)" fkey="weight" keyboardType="numeric" />
        <Field label="Talla (cm)" fkey="height" keyboardType="numeric" />
        <Field label="Condiciones médicas (separadas por coma)" fkey="conditions" multiline placeholder="Ej: Diabetes, Hipertensión" />
        <Field label="Alergias (separadas por coma)" fkey="allergies" multiline placeholder="Ej: Penicilina, Polen" />
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Contacto de emergencia</Text>
        <Field label="Nombre"     fkey="ecName" />
        <Field label="Relación"   fkey="ecRelation" placeholder="Ej: Madre, Esposo" />
        <Field label="Teléfono"   fkey="ecPhone" keyboardType="phone-pad" />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Guardar cambios</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header:    { backgroundColor: COLORS.primary, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, paddingTop: 56 },
  headerTitle:{ fontSize: 18, ...FONTS.bold, color: '#fff' },
  card:      { backgroundColor: '#fff', margin: SPACING.md, borderRadius: RADIUS.lg, padding: SPACING.md },
  section:   { fontSize: 13, ...FONTS.bold, color: COLORS.textLight, textTransform: 'uppercase', letterSpacing: 1, marginBottom: SPACING.md },
  label:     { fontSize: 13, ...FONTS.semibold, color: COLORS.textDark, marginBottom: 6 },
  input:     { backgroundColor: COLORS.background, borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 12, fontSize: 15, color: COLORS.textDark },
  saveBtn:   { backgroundColor: COLORS.primary, margin: SPACING.lg, borderRadius: RADIUS.lg, paddingVertical: 16, alignItems: 'center', elevation: 4 },
  saveBtnText:{ color: '#fff', ...FONTS.bold, fontSize: 16 },
});
