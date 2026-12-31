import React from 'react';
import { Stack } from 'expo-router';
import ErrorBoundary from '../src/components/ErrorBoundary';
import { KasirProvider } from '../src/context/KasirContext';

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <KasirProvider>
        <Stack id={undefined} screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="transaction-detail"
            options={{
              headerShown: true,
              title: 'Detail Transaksi KasirKu',
              headerTintColor: '#2563EB',
            }}
          />
        </Stack>
      </KasirProvider>
    </ErrorBoundary>
  );
}
