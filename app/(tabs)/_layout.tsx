import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { CustomTabButton } from '@/components/CustomTabButton';
import { IconSymbol } from '@/components/ui/IconSymbol';

// 👉 Import WebViewProvider từ context
import { WebViewProvider } from '@/context/WebViewContext';

export default function TabLayout() {
  return (
    // 👉 Bọc WebViewProvider bên ngoài Tabs
    <WebViewProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarButton: (props) => <CustomTabButton {...props} />,
          tabBarActiveTintColor: '#fff',
          tabBarInactiveTintColor: '#aaa',
          tabBarShowLabel: true,
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: '#526fbc',
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            height: 70,
            paddingBottom: 10,
            paddingTop: 10,
            borderTopWidth: 0,
            ...Platform.select({
              android: {
                elevation: 10,
              },
              ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -3 },
                shadowOpacity: 0.1,
                shadowRadius: 6,
              },
            }),
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={26} name="house.fill" color={focused ? '#fff' : '#aaa'} />
            ),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'My Record',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={26} name="calendar" color={focused ? '#fff' : '#aaa'} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, focused }) => (
              <IconSymbol size={26} name="person.fill" color={focused ? '#fff' : '#aaa'} />
            ),
          }}
        />
      </Tabs>
    </WebViewProvider>
  );
}
