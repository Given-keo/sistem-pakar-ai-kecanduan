import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Spacing, type Theme } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type CardTone = 'default' | 'muted' | 'primary' | 'success' | 'warning' | 'danger' | 'demo';

export interface CardProps {
  children: ReactNode;
  tone?: CardTone;
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, tone = 'default', style }: CardProps) {
  const theme = useTheme();
  const colors = cardColors(theme, tone);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

function cardColors(theme: Theme, tone: CardTone): { background: string; border: string } {
  switch (tone) {
    case 'muted':
      return { background: theme.surfaceMuted, border: theme.border };
    case 'primary':
      return { background: theme.primarySoft, border: theme.primary };
    case 'success':
      return { background: theme.successSoft, border: theme.success };
    case 'warning':
      return { background: theme.warningSoft, border: theme.warning };
    case 'danger':
      return { background: theme.dangerSoft, border: theme.danger };
    case 'demo':
      return { background: theme.demoSoft, border: theme.demo };
    case 'default':
      return { background: theme.surface, border: theme.border };
  }
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.two,
  },
});
