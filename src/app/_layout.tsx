import '@/global.css';

import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  type ErrorBoundaryProps,
} from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';
import { ActivityIndicator, StyleSheet, View, useColorScheme } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppButton } from '@/shared/components/button';
import { Card } from '@/shared/components/card';
import { DATABASE_NAME } from '@/shared/database/schema';
import { migrateDbIfNeeded } from '@/shared/database/migrate';
import { syncRemoteKnowledgeBase } from '@/shared/database/remoteKnowledgeBase';
import type { AppDatabase } from '@/shared/database/types';
import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const baseTheme = isDark ? DarkTheme : DefaultTheme;

  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.danger,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Suspense fallback={<BootstrapScreen />}>
        <SQLiteProvider
          databaseName={DATABASE_NAME}
          onInit={initializeDatabase}
          useSuspense>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.text,
              headerTitleStyle: { color: colors.text, fontWeight: '700' },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.background },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="screening/index" options={{ title: 'Identifikasi Dini' }} />
            <Stack.Screen name="screening/result" options={{ title: 'Hasil Identifikasi' }} />
            <Stack.Screen name="history/[id]" options={{ title: 'Detail Riwayat' }} />
          </Stack>
        </SQLiteProvider>
      </Suspense>
    </ThemeProvider>
  );
}

/**
 * Local migration first, then a best-effort read-only Supabase sync. The sync
 * never throws, so an offline device still boots into the cached knowledge base.
 */
async function initializeDatabase(db: AppDatabase): Promise<void> {
  await migrateDbIfNeeded(db);
  await syncRemoteKnowledgeBase(db);
}

function BootstrapScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.bootstrap, { backgroundColor: theme.background }]}>
      <ActivityIndicator size="large" color={theme.primary} />
      <ThemedText type="small" themeColor="textSecondary">
        Menyiapkan data lokal…
      </ThemedText>
    </View>
  );
}

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const theme = useTheme();
  const isWebDatabaseLock =
    error.message.includes('createSyncAccessHandle') ||
    error.message.includes('Access Handles cannot be created');

  return (
    <View style={[styles.bootstrap, { backgroundColor: theme.background, padding: Spacing.four }]}>
      <Card tone="danger" style={styles.errorCard}>
        <ThemedText type="subtitle">
          {isWebDatabaseLock ? 'Database web sedang dipakai tab lain' : 'Aplikasi gagal disiapkan'}
        </ThemedText>
        <ThemedText type="small">
          {isWebDatabaseLock
            ? 'expo-sqlite di web hanya mengizinkan satu tab/jendela per alamat aplikasi. Tutup tab atau jendela lain yang masih membuka aplikasi ini, tunggu sebentar, lalu tekan Coba lagi. Jika masih gagal, muat ulang halaman atau hentikan lalu jalankan kembali dev server.'
            : 'Database lokal tidak dapat dibuka. Coba lagi, lalu mulai ulang aplikasi jika masalah berlanjut.'}
        </ThemedText>
        <ThemedText type="code">{error.message}</ThemedText>
        <AppButton
          title="Coba lagi"
          onPress={() => {
            void retry();
          }}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  bootstrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  errorCard: {
    width: '100%',
    maxWidth: 520,
    gap: Spacing.three,
  },
});
