import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppButton } from '@/shared/components/button';
import { Card } from '@/shared/components/card';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function LoadingState({ message = 'Memuat data…' }: { message?: string }) {
  const theme = useTheme();

  return (
    <View style={styles.centered}>
      <ActivityIndicator color={theme.primary} size="large" />
      <ThemedText type="small" themeColor="textSecondary">
        {message}
      </ThemedText>
    </View>
  );
}

export function ErrorState({
  title = 'Terjadi kesalahan',
  message,
  onRetry,
  retryTitle = 'Coba lagi',
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryTitle?: string;
}) {
  return (
    <Card tone="danger">
      <ThemedText type="section">{title}</ThemedText>
      <ThemedText type="small">{message}</ThemedText>
      {onRetry ? (
        <View style={styles.action}>
          <AppButton title={retryTitle} onPress={onRetry} variant="secondary" />
        </View>
      ) : null}
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  actionTitle,
  onAction,
}: {
  title: string;
  description: string;
  actionTitle?: string;
  onAction?: () => void;
}) {
  return (
    <Card tone="muted">
      <ThemedText type="section">{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {description}
      </ThemedText>
      {actionTitle && onAction ? (
        <View style={styles.action}>
          <AppButton title={actionTitle} onPress={onAction} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  action: {
    marginTop: Spacing.two,
  },
});
