import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING } from '../../utils/theme';

export default function ChatListScreen() {
  return (
    <View style={styles.center}>
      <Ionicons name="chatbubbles-outline" size={64} color={COLORS.textDisabled} />
      <Text style={styles.title}>Chat con Médicos</Text>
      <Text style={styles.sub}>Próximamente — Semana 7 del plan</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex:1, justifyContent:'center', alignItems:'center', backgroundColor: COLORS.background, padding: SPACING.xl },
  title:  { fontSize: FONTS.sizes.xl, fontWeight:'700', color: COLORS.textPrimary, marginTop: SPACING.base },
  sub:    { fontSize: FONTS.sizes.base, color: COLORS.textSecondary, marginTop: 6, textAlign:'center' },
});
