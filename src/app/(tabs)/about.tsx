import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import {
  DEMO_DIMENSIONS,
  KNOWLEDGE_BASE_VERSION,
} from '@/features/screening/data/knowledgeBase';
import { Card } from '@/shared/components/card';
import { DemoNotice } from '@/shared/components/demo-notice';
import { DisclaimerCard } from '@/shared/components/disclaimer';
import { Screen } from '@/shared/components/screen';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function AboutScreen() {
  const theme = useTheme();

  return (
    <Screen topInset>
      <View style={styles.header}>
        <ThemedText type="title">Tentang</ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          AI Awareness adalah aplikasi screening edukatif untuk membantu Generasi Z merefleksikan
          pola penggunaan AI.
        </ThemedText>
      </View>

      <Card>
        <ThemedText type="section">Metode Certainty Factor</ThemedText>
        <ThemedText type="small">
          Setiap jawaban memiliki nilai keyakinan pengguna (CF pengguna). Nilai tersebut dikalikan
          dengan bobot aturan (CF pakar) untuk menghasilkan CF evidence. Evidence positif yang
          menuju hipotesis yang sama dikombinasikan secara berurutan.
        </ThemedText>

        <Formula>CF[H,E] = CF[H] × CF[E]</Formula>
        <Formula>CFgabung = CF1 + CF2 × (1 − CF1)</Formula>
        <Formula>Persentase = CF akhir × 100</Formula>

        <ThemedText type="small" themeColor="textSecondary">
          Implementasi hanya menerima CF positif pada rentang 0–1 dan menolak nilai negatif, sesuai
          batasan formula pada dokumen sumber. Nilai dari hipotesis berbeda tidak digabungkan.
        </ThemedText>
      </Card>

      <Card tone="muted">
        <ThemedText type="section">Instrumen dan dimensi</ThemedText>
        <ThemedText type="small">
          Dokumen sumber menyebut AIAS-21 dan tujuh dimensi berikut. Teks resmi 21 butir, skala
          jawaban, pemetaan butir, dan bobot pakar belum tersedia, sehingga aplikasi memakai 21
          butir sintetis DEMO.
        </ThemedText>

        <View style={styles.dimensionList}>
          {DEMO_DIMENSIONS.map((dimension) => (
            <View key={dimension.code} style={styles.dimensionRow}>
              <View style={[styles.bullet, { backgroundColor: theme.primary }]} />
              <View style={styles.dimensionText}>
                <ThemedText type="smallBold">{dimension.name}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {dimension.description}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>

        <ThemedText type="caption" themeColor="textSecondary">
          Referensi: dokumen internal proyek (PRD, technical spec, dan catatan Certainty Factor).
          Bibliografi lengkap AIAS-21 dan sumber tervalidasi belum dilampirkan, sehingga belum dapat
          dicantumkan di sini.
        </ThemedText>
      </Card>

      <Card>
        <ThemedText type="section">Batasan</ThemedText>
        <ThemedText type="small">
          • Bukan alat diagnosis klinis dan tidak menggantikan tenaga profesional.{'\n'}• Kategori
          rendah/sedang/tinggi belum ditetapkan, sehingga tidak ditampilkan.{'\n'}• Bobot dan butir
          DEMO tidak boleh dipakai sebagai hasil penelitian.{'\n'}• Aplikasi tidak mengklaim
          validitas atau akurasi sebelum pengujian empiris.
        </ThemedText>
      </Card>

      <Card tone="muted">
        <ThemedText type="section">Privasi</ThemedText>
        <ThemedText type="small">
          Semua jawaban dan hasil disimpan di SQLite pada perangkat. Tidak ada akun, backend, atau
          pengiriman data ke pihak ketiga. Menghapus aplikasi dapat menghapus seluruh data lokal.
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          Versi knowledge base: {KNOWLEDGE_BASE_VERSION}
        </ThemedText>
      </Card>

      <DemoNotice />
      <DisclaimerCard />
    </Screen>
  );
}

function Formula({ children }: { children: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.formula, { backgroundColor: theme.surfaceMuted }]}>
      <ThemedText type="code" style={{ color: theme.primary }}>
        {children}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
  },
  formula: {
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  dimensionList: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  dimensionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    marginTop: 6,
  },
  dimensionText: {
    flex: 1,
  },
});
