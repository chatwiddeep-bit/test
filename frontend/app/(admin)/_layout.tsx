import { Stack } from 'expo-router';
import React from 'react';
import { useAuth } from '../../src/context/AuthContext';

export default function AdminLayout() {
  const { t } = useAuth();
  
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#8B4513' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen name="index" options={{ title: t.dashboard }} />
      <Stack.Screen name="users" options={{ title: t.userManagement }} />
      <Stack.Screen name="profiles" options={{ title: t.profileManagement }} />
      <Stack.Screen name="create-profile" options={{ title: t.createByEditor }} />
    </Stack>
  );
}
