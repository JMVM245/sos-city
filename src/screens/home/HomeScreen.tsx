import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { logoutUser } from '../../services/authService';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../utils/theme';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const MODULES = [
  { label: 'Medicamentos', icon: 'medical',           color: COLORS.danger,   tab: 'RemindersTab' },
  { label: 'Comidas',      icon: 'restaurant',         color: COLORS.success,  tab: 'RemindersTab' },
  { label: 'Hábitos',      icon: 'flame',              color: COLORS.purple,   tab: 'RemindersTab' },
  { label: 'Chat Médico',  icon: 'chatbubbles',        color: COLORS.secondary,tab: 'ChatTab'      },
  { label: 'Mi Perfil',    icon: 'person',             color: COLORS.teal,     tab: 'ProfileTab'   },
  { label: 'Mapa Médico',  icon: 'location',           color: COLORS.warning,  tab: 'ProfileTab'   },
];

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { profile } = useAuthStore();
  const today = format(new Date(), "EEEE d 'de' MMMM", { locale: es });
  const hour  = new Date().getHours();
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.name}>{profile?.displayName?.split(' ')[0] ?? 'Usuario'} 👋</Text>
          <Text style={styles.date}>{today}</Text>
        </View>
        <TouchableOpacity style={styles.avatarBtn} onPress={() => navigation.navigate('ProfileTab')}>
          <Ionicons name="person-circle" size={48} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Banner S.O.S */}
      <TouchableOpacity
        style={styles.sosBanner}
        onPress={() => navigation.navigate('SOSTab')}
        activeOpacity={0.85}
      >
        <View style={styles.sosBannerLeft}>
          <View style={styles.sosIconBox}>
            <Ionicons name="warning" size={28} color={COLORS.white} />
          </View>
          <View>
            <Text style={styles.sosBannerTitle}>Botón S.O.S</Text>
            <Text style={styles.sosBannerSub}>Emergencias médicas inmediatas</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={22} color={COLORS.white} />
      </TouchableOpacity>

      {/* Accesos rápidos */}
      <Text style={styles.sectionTitle}>Accesos rápidos</Text>
      <View style={styles.grid}>
        {MODULES.map((m) => (
          <TouchableOpacity
            key={m.label}
            style={styles.gridItem}
            onPress={() => navigation.navigate(m.tab)}
            activeOpacity={0.8}
          >
            <View style={[styles.gridIcon, { backgroundColor: m.color + '20' }]}>
              <Ionicons name={m.icon as any} size={28} color={m.color} />
            </View>
            <Text style={styles.gridLabel}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tip del día */}
      <View style={styles.tipCard}>
        <Ionicons name="bulb-outline" size={20} color={COLORS.warning} style={{ marginRight: 8 }} />
        <Text style={styles.tipText}>
          <Text style={{ fontWeight: '700' }}>Tip del día: </Text>
          Tomar 8 vasos de agua al día mejora la concentración y reduce la fatiga.
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen:          { flex: 1, backgroundColor: COLORS.background },
  content:         { padding: SPACING.base, paddingBottom: SPACING.xxxl },

  header:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xl },
  greeting:        { fontSize: FONTS.sizes.base, color: COLORS.textSecondary },
  name:            { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.textPrimary },
  date:            { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2, textTransform: 'capitalize' },
  avatarBtn:       {},

  sosBanner:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.base, marginBottom: SPACING.xl, ...SHADOWS.sos },
  sosBannerLeft:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  sosIconBox:      { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  sosBannerTitle:  { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.white },
  sosBannerSub:    { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)', marginTop: 2 },

  sectionTitle:    { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.base },

  grid:            { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl },
  gridItem:        { width: '30.5%', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.base, alignItems: 'center', ...SHADOWS.sm },
  gridIcon:        { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm },
  gridLabel:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textPrimary, textAlign: 'center' },

  tipCard:         { flexDirection: 'row', backgroundColor: COLORS.warningLight, borderRadius: RADIUS.md, padding: SPACING.base, alignItems: 'flex-start' },
  tipText:         { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textPrimary, lineHeight: 20 },
});
