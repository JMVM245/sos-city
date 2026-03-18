import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { COLORS } from '../utils/theme';

// ── Placeholders (se reemplazarán con las pantallas reales) ──────────────────
import RemindersHomeScreen  from '../screens/reminders/RemindersHomeScreen';
import MedicationsScreen    from '../screens/reminders/MedicationsScreen';
import AddMedicationScreen  from '../screens/reminders/AddMedicationScreen';
import MealsScreen          from '../screens/reminders/MealsScreen';
import HabitsScreen         from '../screens/reminders/HabitsScreen';
import AddHabitScreen       from '../screens/reminders/AddHabitScreen';

import ChatListScreen    from '../screens/chat/ChatListScreen';
import ChatRoomScreen    from '../screens/chat/ChatRoomScreen';

import ProfileScreen     from '../screens/profile/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import SettingsScreen    from '../screens/profile/SettingsScreen';

const headerStyle = {
  headerStyle:         { backgroundColor: COLORS.white },
  headerTintColor:     COLORS.primary,
  headerTitleStyle:    { fontWeight: '700' as const, color: COLORS.textPrimary },
  headerBackTitleVisible: false,
};

// ── REMINDERS STACK ──────────────────────────────────────────────────────────
const RS = createStackNavigator();
export default function RemindersStack() {
  return (
    <RS.Navigator screenOptions={headerStyle}>
      <RS.Screen name="RemindersHome"  component={RemindersHomeScreen} options={{ title: 'Recordatorios' }} />
      <RS.Screen name="Medications"    component={MedicationsScreen}   options={{ title: 'Medicamentos' }} />
      <RS.Screen name="AddMedication"  component={AddMedicationScreen} options={{ title: 'Agregar medicamento' }} />
      <RS.Screen name="Meals"          component={MealsScreen}         options={{ title: 'Comidas' }} />
      <RS.Screen name="Habits"         component={HabitsScreen}        options={{ title: 'Hábitos' }} />
      <RS.Screen name="AddHabit"       component={AddHabitScreen}      options={{ title: 'Nuevo hábito' }} />
    </RS.Navigator>
  );
}

// ── CHAT STACK ────────────────────────────────────────────────────────────────
const CS = createStackNavigator();
export function ChatStack() {
  return (
    <CS.Navigator screenOptions={headerStyle}>
      <CS.Screen name="ChatList" component={ChatListScreen} options={{ title: 'Médicos' }} />
      <CS.Screen name="ChatRoom" component={ChatRoomScreen} options={{ title: 'Consulta' }} />
    </CS.Navigator>
  );
}

// ── PROFILE STACK ─────────────────────────────────────────────────────────────
const PS = createStackNavigator();
export function ProfileStack() {
  return (
    <PS.Navigator screenOptions={headerStyle}>
      <PS.Screen name="Profile"     component={ProfileScreen}     options={{ title: 'Mi Perfil' }} />
      <PS.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Editar Perfil' }} />
      <PS.Screen name="Settings"    component={SettingsScreen}    options={{ title: 'Configuración' }} />
    </PS.Navigator>
  );
}
