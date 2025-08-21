// app/_layout.tsx

import { UserProvider } from '@/context/UserContext';
import { Stack } from 'expo-router';
import { getItemAsync } from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export default function RootLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState<null | boolean>(null);

  useEffect(() => {
  const checkLogin = async () => {
    try {
      if (Platform.OS === 'web') {
        setIsAuthenticated(true);
      } else {
        const token = await getItemAsync('token');
        setIsAuthenticated(!!token);
      }
    } catch (error) {
      console.error('Failed to get token:', error);
      setIsAuthenticated(false);
    }
  };
  checkLogin();
}, []);


  if (isAuthenticated === null) return null;

  return (
    <UserProvider>
    <Stack
      screenOptions={{ headerShown: false }}
      initialRouteName={isAuthenticated ? '(tabs)' : '(auth)/login'}
    />
    </UserProvider>
  );
}
