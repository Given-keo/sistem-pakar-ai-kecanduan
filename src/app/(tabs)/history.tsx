import { router } from 'expo-router';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useHistoryList } from '@/features/history/hooks/use-history-list';
import { Badge } from '@/shared/components/badge';
import { EmptyState, ErrorState, LoadingState } from '@/shared/components/state-views';
import { Screen } from '@/shared/components/screen';
import type { ScreeningHistorySummary } from '@/shared/types/domain';
import { formatCf, formatDateTime, formatPercentage } from '@/shared/utils/format';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HistoryScreen() {
  const theme = useTheme();
  const { items, error, refreshing, refresh, retry } = useHistoryList();
  const isLoading = items === null && error === null;

  return (
    <Screen
      topInset
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={theme.primary}
          colors={[theme.primary]}
        />
      }>
      <View style={styles.header}>
        <ThemedText type="title">Riwayat</ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Semua hasil identifikasi disimpan di perangkat ini dan diurutkan dari yang terbaru.
        </ThemedText>
      </View>

      {isLoading ? <LoadingState message="Memuat riwayat…" /> : null}

      {error ? <ErrorState message={error} onRetry={retry} /> : null}

      {items && items.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat"
          description="Selesaikan identifikasi pertama Anda untuk mulai membangun riwayat refleksi."
          actionTitle="Mulai Identifikasi"
          onAction={() => router.push('/screening')}
        />
      ) : null}

      {items && items.length > 0 ? (
        <View style={styles.list}>
          {items.map((item) => (
            <HistoryCard key={item.id} item={item} />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function HistoryCard({ item }: { item: ScreeningHistorySummary }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Riwayat ${formatDateTime(item.createdAt)}, hasil ${formatPercentage(
        item.cfResult,
      )}`}
      onPress={() =>
        router.push({
          pathname: '/history/[id]',
          params: { id: String(item.id) },
        })
      }
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={styles.cardHeader}>
        <ThemedText type="smallBold">{formatDateTime(item.createdAt)}</ThemedText>
        {item.isDemo ? <Badge label="DEMO" tone="demo" /> : null}
      </View>

      <View style={styles.resultRow}>
        <ThemedText type="subtitle">{formatPercentage(item.cfResult)}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          CF {formatCf(item.cfResult)}
        </ThemedText>
      </View>

      <View style={styles.metaRow}>
        <ThemedText type="caption" themeColor="textSecondary">
          {item.categoryResult ? `${item.categoryResult} (adaptasi AIDep-22, DEMO)` : 'Kategori tidak tersedia'}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {item.knowledgeBaseVersion}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
  },
  list: {
    gap: Spacing.three,
  },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
});
