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

import { Spacing } from '@/constants/theme';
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
        <LoadingState message="Menghitung dan memuat hasil…" />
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

  const cfValue = data.cfResult ?? 0;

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
          Tingkat keyakinan sistem berdasarkan jawaban Anda dan knowledge base DEMO.
        </ThemedText>
      </View>

      <ProgressBar
        value={cfValue}
        label="Nilai Certainty Factor"
        valueLabel={`CF ${formatCf(data.cfResult)}`}
      />

      <Card>
        <ThemedText type="section">Apa arti nilai ini?</ThemedText>
        <ThemedText type="small">
          Nilai CF dihitung dari {data.answers.length} evidence positif. Setiap evidence adalah hasil
          perkalian CF pengguna dengan CF pakar DEMO, lalu seluruh evidence pada hipotesis yang sama
          dikombinasikan dengan rumus CF positif.
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Nilai CF bukan probabilitas dan akan meningkat seiring banyaknya evidence yang mendukung
          hipotesis yang sama. Kategori interpretasi (misalnya rendah/sedang/tinggi) belum ditetapkan
          oleh peneliti, sehingga aplikasi hanya menampilkan nilai numerik tanpa label risiko.
        </ThemedText>
      </Card>

      <Card tone="muted">
        <ThemedText type="section">Ringkasan sesi</ThemedText>
        <InfoRow label="Tanggal" value={formatDateTime(data.createdAt)} />
        <InfoRow label="Jumlah jawaban" value={`${data.answers.length} pertanyaan`} />
        <InfoRow label="Versi knowledge base" value={data.knowledgeBaseVersion} />
        <InfoRow label="Kategori" value={data.categoryResult ?? 'Belum dikonfigurasi'} />
      </Card>

      <Card>
        <ThemedText type="section">Langkah berikutnya</ThemedText>
        <ThemedText type="small">
          Gunakan hasil ini sebagai bahan refleksi, bukan vonis. Perhatikan apakah penggunaan AI
          mulai mengganggu tidur, tugas, hubungan, atau kesehatan mental Anda. Jika ya, pertimbangkan
          untuk berbicara dengan orang yang dipercaya atau profesional.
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
  actions: {
    gap: Spacing.three,
  },
});
