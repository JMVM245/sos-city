import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../utils/theme';

import HomeScreen       from '../screens/home/HomeScreen';
import RemindersStack   from './RemindersNavigator';
import SOSScreen        from '../screens/sos/SOSScreen';
import ChatStack        from './ChatNavigator';
import ProfileStack     from './ProfileNavigator';

const Tab = createBottomTabNavigator();

// Botón S.O.S central elevado
function SOSTabButton({ onPress }: any) {
  return (
    <TouchableOpacity style={styles.sosButton} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.sosInner}>
        <Text style={styles.sosText}>SOS</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown:           false,
        tabBarActiveTintColor:   COLORS.tabActive,
        tabBarInactiveTintColor: COLORS.tabInactive,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor:  COLORS.border,
          height:          64,
          paddingBottom:   8,
          paddingTop:      4,
          ...SHADOWS.md,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="RemindersTab"
        component={RemindersStack}
        options={{
          tabBarLabel: 'Recordatorios',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="alarm-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="SOSTab"
        component={SOSScreen}
        options={{
          tabBarLabel: '',
          tabBarButton: (props) => <SOSTabButton {...props} />,
        }}
      />
      <Tab.Screen
        name="ChatTab"
        component={ChatStack}
        options={{
          tabBarLabel: 'Médicos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  sosButton: {
    top: -22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosInner: {
    width:           64,
    height:          64,
    borderRadius:    32,
    backgroundColor: COLORS.primary,
    justifyContent:  'center',
    alignItems:      'center',
    ...SHADOWS.sos,
  },
  sosText: {
    color:      COLORS.white,
    fontWeight: '900',
    fontSize:   14,
    letterSpacing: 1,
  },
});
