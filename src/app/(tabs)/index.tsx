import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/shared/components/badge';
import { AppButton } from '@/shared/components/button';
import { Card } from '@/shared/components/card';
import { DemoNotice } from '@/shared/components/demo-notice';
import { DisclaimerCard } from '@/shared/components/disclaimer';
import { Screen } from '@/shared/components/screen';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const theme = useTheme();

  return (
    <Screen topInset>
      <View style={styles.hero}>
        <Badge label="Screening edukatif" tone="primary" />
        <ThemedText type="title">AI Awareness</ThemedText>
        <ThemedText type="subtitle" themeColor="textSecondary">
          Kenali pola penggunaan AI Anda sejak dini.
        </ThemedText>
        <ThemedText type="body">
          Aplikasi ini membantu Anda merefleksikan kebiasaan menggunakan AI melalui 21 pertanyaan
          screening. Hasil dihitung dengan metode Certainty Factor dan disimpan hanya di perangkat.
        </ThemedText>
      </View>

      <AppButton
        title="Mulai Identifikasi"
        onPress={() => router.push('/screening')}
        accessibilityHint="Membuka kuesioner identifikasi dini"
      />

      <View style={styles.badges}>
        <Badge label="Offline" />
        <Badge label="Data lokal" />
        <Badge label="Certainty Factor" />
      </View>

      <Card>
        <ThemedText type="section">Alur singkat</ThemedText>
        <Step
          number="1"
          title="Jawab pertanyaan"
          description="Nilai seberapa sering setiap pengalaman muncul dalam keseharian Anda."
        />
        <Step
          number="2"
          title="Hitung CF"
          description="Sistem mengalikan keyakinan jawaban dengan bobot aturan DEMO, lalu mengombinasikannya."
        />
        <Step
          number="3"
          title="Tinjau hasil"
          description="Lihat persentase keyakinan dan simpan riwayat untuk refleksi berikutnya."
        />
      </Card>

      <Card tone="muted">
        <View style={styles.localHeader}>
          <View style={[styles.localDot, { backgroundColor: theme.success }]} />
          <ThemedText type="smallBold">Data tetap di perangkat</ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Tidak ada akun, backend, atau pengiriman data ke pihak ketiga. Menghapus aplikasi dapat
          menghapus riwayat yang tersimpan.
        </ThemedText>
      </Card>

      <DemoNotice />
      <DisclaimerCard />
    </Screen>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  const theme = useTheme();

  return (
    <View style={styles.step}>
      <View style={[styles.stepNumber, { backgroundColor: theme.primarySoft }]}>
        <ThemedText type="smallBold" style={{ color: theme.primary }}>
          {number}
        </ThemedText>
      </View>
      <View style={styles.stepText}>
        <ThemedText type="smallBold">{title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {description}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  step: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
    gap: 2,
  },
  localHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  localDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.pill,
  },
});
