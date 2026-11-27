import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/shared/components/card';

export function DisclaimerCard() {
  return (
    <Card tone="warning">
      <ThemedText type="section">Bukan diagnosis klinis</ThemedText>
      <ThemedText type="small">
        Aplikasi ini adalah alat identifikasi dini yang edukatif. Hasilnya bukan diagnosis medis
        dan bukan pengganti konsultasi dengan psikolog, konselor, atau tenaga kesehatan profesional.
      </ThemedText>
      <View style={styles.spacer} />
      <ThemedText type="small" themeColor="textSecondary">
        Jika penggunaan AI terasa mengganggu tidur, pekerjaan, hubungan, atau kesehatan mental Anda,
        pertimbangkan untuk mencari bantuan profesional.
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  spacer: {
    height: 2,
  },
});
