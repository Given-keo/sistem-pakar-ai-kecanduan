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
import { formatCf, formatDateTime, formatPercentage } from '@/shared/utils/format';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function ResultScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ historyId?: string | string[] }>();
  const rawHistoryId = Array.isArray(params.historyId)
    ? params.historyId[0]
    : params.historyId;
  const parsedHistoryId = rawHistoryId ? Number(rawHistoryId) : Number.NaN;
  const historyId =
    Number.isInteger(parsedHistoryId) && parsedHistoryId > 0 ? parsedHistoryId : null;
  const { status, data, error, reload } = useHistoryDetail(historyId);

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <LoadingState message="Memuat hasil tersimpan…" />
      </Screen>
    );
  }

  if (status === 'error') {
    return (
      <Screen>
        <ErrorState
          message={error}
          onRetry={historyId === null ? () => router.replace('/') : reload}
          retryTitle={historyId === null ? 'Kembali ke Beranda' : 'Coba lagi'}
        />
      </Screen>
    );
  }

  // Layar hasil hanya membaca nilai yang sudah disimpan saat screening.
  // NB/CF tidak dihitung ulang di sini (lihat HYBRID_INFERENCE.md §5).
  const cfValue = data.cfResult ?? 0;
  const nbValue = data.nbPosterior ?? 0;
  const hypothesisName = data.nbHypothesisCode ?? data.hypothesisCode ?? '—';
  const isSingleDemoHypothesis = hypothesisName === 'AI_USE_RISK_DEMO';

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <Badge label="Hasil tersimpan" tone="success" />
          {data.isDemo ? <Badge label="DEMO" tone="demo" /> : null}
        </View>
        <ThemedText type="title" style={[styles.resultValue, { color: theme.primary }]}>
          {formatPercentage(data.cfResult)}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Tingkat keyakinan sistem terhadap hipotesis terpilih, berdasarkan jawaban Anda dan
          knowledge base DEMO.
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {formatDateTime(data.createdAt)}
        </ThemedText>
      </View>

      <Card>
        <ThemedText type="section">Cara kerja metode</ThemedText>
        <ThemedText type="small">
          Naive Bayes memilih hipotesis dengan posterior terbesar. Certainty Factor lalu mengukur
          keyakinan hanya untuk evidence yang mengarah ke hipotesis itu. Keduanya tidak dijumlahkan.
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Prior dan likelihood masih berupa placeholder DEMO karena data latih berlabel belum
          tersedia. Hasil ini bukan diagnosis klinis dan belum tervalidasi.
        </ThemedText>
      </Card>

      <ProgressBar
        value={cfValue}
        label="Certainty Factor (keyakinan)"
        valueLabel={`CF ${formatCf(data.cfResult)}`}
      />
      <ProgressBar
        value={nbValue}
        label="Naive Bayes (posterior)"
        valueLabel={`NB ${formatPercentage(data.nbPosterior)}`}
      />

      <Card tone="muted">
        <ThemedText type="section">Ringkasan hasil</ThemedText>
        <InfoRow label="Hipotesis terpilih" value={hypothesisName} />
        <InfoRow label="Posterior NB" value={formatPercentage(data.nbPosterior)} />
        <InfoRow label="CF akhir" value={formatCf(data.cfResult)} />
        <InfoRow
          label="Rata-rata Likert"
          value={
            data.likertMean === null
              ? '—'
              : data.likertMean.toFixed(2).replace('.', ',')
          }
        />
        <InfoRow
          label="Kategori (adaptasi AIDep-22, DEMO)"
          value={data.categoryResult ?? '—'}
        />
        <InfoRow
          label="Versi knowledge base"
          value={data.knowledgeBaseVersion}
        />
      </Card>

      {isSingleDemoHypothesis ? (
        <Card tone="muted">
          <ThemedText type="small" themeColor="textSecondary">
            Knowledge base demo hanya memiliki satu hipotesis, sehingga posterior Naive Bayes
            secara matematis selalu 100%. Ini adalah keterbatasan demo, bukan bukti akurasi.
          </ThemedText>
        </Card>
      ) : null}

      <Card>
        <ThemedText type="section">Refleksi</ThemedText>
        <ThemedText type="small">
          Gunakan nilai ini sebagai dasar refleksi pola penggunaan AI. Jika merasa khawatir dengan
          kebiasaan Anda, pertimbangkan untuk berbicara dengan tenaga profesional.
        </ThemedText>
      </Card>

      <DemoNotice />
      <DisclaimerCard />

      <View style={styles.actions}>
        <AppButton
          title="Lihat Riwayat"
          onPress={() => router.replace('/history')}
          accessibilityHint="Membuka daftar riwayat identifikasi"
        />
        <AppButton
          title="Kembali ke Beranda"
          variant="secondary"
          onPress={() => router.replace('/')}
        />
      </View>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.infoRow,
        { borderBottomColor: theme.border },
      ]}>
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
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  infoValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  actions: {
    gap: Spacing.two,
  },
  cardAccent: {
    borderRadius: Radius.sm,
  },
});
