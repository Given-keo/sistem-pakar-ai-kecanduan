import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/shared/components/badge';
import { Card } from '@/shared/components/card';

import { DEMO_DATA_NOTICE } from '@/features/screening/data/knowledgeBase';

export function DemoNotice({ compact = false }: { compact?: boolean }) {
  return (
    <Card tone="demo">
      <View style={styles.header}>
        <Badge label="DATA DEMO" tone="demo" />
        {!compact && <ThemedText type="smallBold">Knowledge base sementara</ThemedText>}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {DEMO_DATA_NOTICE}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
});
