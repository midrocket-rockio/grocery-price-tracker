import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initMMKV } from '../src/services/storage';
import { usePriceStore } from '../src/stores/priceStore';

export default function RootLayout() {
  useEffect(() => {
    initMMKV();
  }, []);

  // Initialize store with default empty state
  const items = usePriceStore((s) => s.items);
  useEffect(() => {
    if (items.length === 0) {
      // Store is already empty from MMKV persistence
    }
  }, [items]);

  return (
    <SafeAreaProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
