import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Colors } from '../../constants/Colors';

export default function TabsLayout() {
  const router = useRouter();

  return (
    <Tabs
      initialRouteName="coran"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: 'rgba(0,0,0,0.06)',
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.back();
          },
        }}
      />
      <Tabs.Screen
        name="coran"
        options={{
          title: 'Coran',
          tabBarIcon: ({ color, size }) => <Ionicons name="book" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="azkars"
        options={{
          title: 'Azkars',
          tabBarIcon: ({ color, size }) => <FontAwesome5 name="hands" size={size - 4} color={color} />,
        }}
      />
      <Tabs.Screen
        name="prieres"
        options={{
          title: 'Prières',
          tabBarIcon: ({ color, size }) => <Ionicons name="time" size={size} color={color} />,
        }}
      />
      {/* Reachable from Home, and shows the same 4-button bar — but no button of its own */}
      <Tabs.Screen name="hadiths" options={{ href: null }} />
      <Tabs.Screen name="tawhid" options={{ href: null }} />
      <Tabs.Screen name="noms" options={{ href: null }} />
    </Tabs>
  );
}
