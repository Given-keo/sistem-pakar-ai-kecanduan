import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useHistoryDetail } from '@/features/history/hooks/use-history-detail';
import { Badge } from '@/shared/components/badge';
import { AppButton } from '@/shared/components/button';
import { Card } from '@/shared/components/card';
import { DemoNotice } from '@/shared/components/demo-notice';
import { DisclaimerCard } from '@/shared/components/disclaimer';
import { ProgressBar } from '@/shared/components/progress-bar';
import { Screen } from '@/shared/components/screen';
import { ErrorState, LoadingState } from '@/shared/components/state-views';
import type { ScreeningHistoryAnswer } from '@/shared/types/domain';
import { formatCf, formatDateTime, formatPercentage } from '@/shared/utils/format';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HistoryDetailScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const parsedId = rawId ? Number(rawId) : Number.NaN;
  const historyId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
  const { status, data, error, reload } = useHistoryDetail(historyId);

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <LoadingState message="Memuat detail riwayat…" />
      </Screen>
    );
  }

  if (status === 'error') {
    return (
      <Screen>
        <ErrorState
          message={error}
          onRetry={historyId === null ? () => router.replace('/history') : reload}
          retryTitle={historyId === null ? 'Kembali ke Riwayat' : 'Coba lagi'}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <Badge label="Tersimpan di perangkat" tone="success" />
          {data.isDemo ? <Badge label="DEMO" tone="demo" /> : null}
        </View>
        <ThemedText type="title" style={[styles.resultValue, { color: theme.primary }]}>
          {formatPercentage(data.cfResult)}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {formatDateTime(data.createdAt)}
        </ThemedText>
      </View>

      <ProgressBar
        value={data.cfResult ?? 0}
        label="Nilai Certainty Factor"
        valueLabel={`CF ${formatCf(data.cfResult)}`}
      />

      <Card tone="muted">
        <InfoRow label="Versi knowledge base" value={data.knowledgeBaseVersion} />
        <InfoRow label="Jumlah jawaban" value={`${data.answers.length} pertanyaan`} />
        <InfoRow
          label="Kategori (adaptasi AIDep-22, DEMO)"
          value={data.categoryResult ?? '—'}
        />
        <InfoRow label="Hipotesis NB" value={data.nbHypothesisCode ?? '—'} />
        <InfoRow label="Posterior NB" value={formatPercentage(data.nbPosterior)} />
        <InfoRow
          label="Rata-rata Likert"
          value={data.likertMean === null ? '—' : data.likertMean.toFixed(2).replace('.', ',')}
        />
      </Card>

      <Card>
        <ThemedText type="section">Rincian jawaban</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          CF evidence = CF pengguna × CF pakar DEMO. Nilai disimpan sebagai snapshot saat sesi
          dikerjakan.
        </ThemedText>

        <View style={styles.answerList}>
          {data.answers.map((answer, index) => (
            <AnswerRow
              key={answer.id}
              answer={answer}
              showDivider={index > 0}
            />
          ))}
        </View>
      </Card>

      <DemoNotice />
      <DisclaimerCard />

      <AppButton title="Kembali ke Riwayat" onPress={() => router.replace('/history')} />
    </Screen>
  );
}

function AnswerRow({
  answer,
  showDivider,
}: {
  answer: ScreeningHistoryAnswer;
  showDivider: boolean;
}) {
  const theme = useTheme();
  const evidenceCf = answer.cfUser * answer.cfExpert;

  return (
    <View
      style={[
        styles.answerRow,
        showDivider && { borderTopWidth: 1, borderTopColor: theme.border },
      ]}>
      <ThemedText type="caption" themeColor="textSecondary">
        {answer.dimensionName}
      </ThemedText>
      <ThemedText type="small">{answer.questionText}</ThemedText>
      <View style={styles.answerMeta}>
        <Badge label={answer.answerLabel} tone="primary" />
        <ThemedText type="caption" themeColor="textSecondary">
          CF pengguna {formatCf(answer.cfUser)} · CF pakar {formatCf(answer.cfExpert)} · evidence{' '}
          {formatCf(evidenceCf)}
        </ThemedText>
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={styles.infoValue}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  resultValue: {
    fontSize: 56,
    lineHeight: 64,
    letterSpacing: -1.5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingVertical: 2,
  },
  infoValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  answerList: {
    marginTop: Spacing.two,
  },
  answerRow: {
    paddingVertical: Spacing.three,
    gap: Spacing.one,
  },
  answerMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
});
