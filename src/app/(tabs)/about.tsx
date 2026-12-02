import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { DEMO_DIMENSIONS } from '@/features/screening/data/knowledgeBase';
import { useKnowledgeBaseMeta } from '@/features/screening/hooks/use-knowledge-base-meta';
import { Card } from '@/shared/components/card';
import { DemoNotice } from '@/shared/components/demo-notice';
import { DisclaimerCard } from '@/shared/components/disclaimer';
// import { Screen } from '@/shared/components/screen';
import { Screen } from "@/shared/components/screen";

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function AboutScreen() {
  const theme = useTheme();
  const knowledgeBase = useKnowledgeBaseMeta();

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
        <ThemedText type="section">Metode hybrid: Naive Bayes → Certainty Factor</ThemedText>
        <ThemedText type="small">
          Naive Bayes memilih hipotesis dengan posterior terbesar. Certainty Factor lalu mengukur
          keyakinan hanya untuk evidence yang mengarah ke hipotesis terpilih. Keduanya tidak
          dijumlahkan menjadi satu skor.
        </ThemedText>

        <Formula>P(H|E) = P(H) × ∏ P(Ei|H) / Σ P(Hk) × ∏ P(Ei|Hk)</Formula>
        <Formula>CF[H,E] = CF[H] × CF[E]</Formula>
        <Formula>CFgabung = CF1 + CF2 × (1 − CF1)</Formula>
        <Formula>Kategori = mean Likert 1–5 (adaptasi AIDep-22, DEMO)</Formula>

        <ThemedText type="small" themeColor="textSecondary">
          Prior seragam dan likelihood dari CF pakar adalah placeholder DEMO karena data latih
          berlabel belum tersedia. Implementasi CF hanya menerima nilai positif pada rentang 0–1.
          Kelima jurnal yang ada menjadi landasan CF dan instrumen, bukan hybrid; referensi hybrid
          berada di domain lain dan tidak dipakai sebagai klaim akurasi.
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
          rendah/sedang/tinggi adalah adaptasi AIDep-22 pada butir DEMO, bukan skor resmi.{'\n'}•
          Bobot, prior, likelihood, dan butir DEMO tidak boleh dipakai sebagai hasil
          penelitian.{'\n'}• Aplikasi tidak mengklaim validitas atau akurasi sebelum pengujian
          empiris.
        </ThemedText>
      </Card>

      <Card tone="muted">
        <ThemedText type="section">Privasi</ThemedText>
        <ThemedText type="small">
          Semua jawaban dan hasil disimpan di SQLite pada perangkat. Knowledge base dibaca dari
          Supabase secara read-only saat dikonfigurasi; bila tidak tersedia, cache lokal terakhir
          tetap dipakai. Jawaban tidak dikirim ke cloud. Tidak ada akun. Menghapus aplikasi dapat
          menghapus seluruh data lokal.
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          Versi knowledge base: {knowledgeBase.version} · Sumber:{' '}
          {knowledgeBase.source === 'supabase'
            ? 'Supabase'
            : knowledgeBase.source === 'bundled'
              ? 'Bundled DEMO'
              : 'Tidak diketahui'}
        </ThemedText>
        {knowledgeBase.instrumentMetadata ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {knowledgeBase.instrumentMetadata.instrumentName} ·{' '}
            {knowledgeBase.instrumentMetadata.categorySource}
          </ThemedText>
        ) : null}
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
