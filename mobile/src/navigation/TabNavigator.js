import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../utils/theme';

import HomeScreen       from '../screens/home/HomeScreen';
import RemindersScreen  from '../screens/reminders/RemindersHomeScreen';
import SOSScreen        from '../screens/sos/SOSScreen';
import ChatScreen       from '../screens/chat/ChatScreen';
import ProfileScreen    from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

function SOSButton({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.sosContainer} activeOpacity={0.85}>
      <View style={styles.sosButton}>
        <Text style={styles.sosText}>SOS</Text>
      </View>
    </TouchableOpacity>
  );
}

const Icon = ({ label, focused }) => {
  const icons = { Inicio: '🏠', Recordatorios: '💊', SOS: '🆘', Chat: '💬', Perfil: '👤' };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 20 }}>{icons[label]}</Text>
      <Text style={{ fontSize: 10, color: focused ? COLORS.primary : COLORS.textLight, marginTop: 2 }}>{label}</Text>
    </View>
  );
};

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen name="Inicio"       component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <Icon label="Inicio" focused={focused} /> }} />
      <Tab.Screen name="Recordatorios" component={RemindersScreen}
        options={{ tabBarIcon: ({ focused }) => <Icon label="Recordatorios" focused={focused} /> }} />
      <Tab.Screen name="SOS"          component={SOSScreen}
        options={{
          tabBarIcon: () => null,
          tabBarButton: (props) => <SOSButton {...props} />,
        }} />
      <Tab.Screen name="Chat"         component={ChatScreen}
        options={{ tabBarIcon: ({ focused }) => <Icon label="Chat" focused={focused} /> }} />
      <Tab.Screen name="Perfil"       component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <Icon label="Perfil" focused={focused} /> }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 70,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: 8,
    paddingTop: 8,
  },
  sosContainer: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.sos,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.sos,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  sosText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 1,
  },
});
