import { StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'demo' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const theme = useTheme();

  const { background, color } = (() => {
    switch (tone) {
      case 'primary':
        return { background: theme.primarySoft, color: theme.primary };
      case 'success':
        return { background: theme.successSoft, color: theme.success };
      case 'warning':
        return { background: theme.warningSoft, color: theme.warning };
      case 'demo':
        return { background: theme.demoSoft, color: theme.demo };
      case 'danger':
        return { background: theme.dangerSoft, color: theme.danger };
      case 'neutral':
        return { background: theme.surfaceMuted, color: theme.textSecondary };
    }
  })();

  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  label: {
    fontFamily: Fonts?.sans,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
});
