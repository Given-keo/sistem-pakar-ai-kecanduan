import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function ProgressBar({
  value,
  label,
  valueLabel,
}: {
  value: number;
  label?: string;
  valueLabel?: string;
}) {
  const theme = useTheme();
  const clamped = Math.min(1, Math.max(0, value));

  return (
    <View style={styles.container}>
      {(label || valueLabel) && (
        <View style={styles.labelRow}>
          <ThemedText type="smallBold">{label}</ThemedText>
          {valueLabel ? (
            <ThemedText type="small" themeColor="textSecondary">
              {valueLabel}
            </ThemedText>
          ) : null}
        </View>
      )}
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label ?? 'Progres'}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(clamped * 100),
          text: valueLabel,
        }}
        style={[styles.track, { backgroundColor: theme.surfaceMuted }]}>
        <View
          style={[
            styles.fill,
            { backgroundColor: theme.primary, width: `${clamped * 100}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  track: {
    height: 10,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
});
