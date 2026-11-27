import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = true,
  style,
  accessibilityHint,
}: AppButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const backgroundColor = (() => {
    if (isDisabled) {
      return theme.surfaceMuted;
    }
    switch (variant) {
      case 'primary':
      case 'danger':
        return variant === 'danger' ? theme.danger : theme.primary;
      case 'secondary':
        return theme.surface;
      case 'ghost':
        return 'transparent';
    }
  })();

  const textColor = (() => {
    if (isDisabled) {
      return theme.textSecondary;
    }
    switch (variant) {
      case 'primary':
        return theme.textOnPrimary;
      case 'danger':
        return theme.textOnPrimary;
      case 'secondary':
        return theme.text;
      case 'ghost':
        return theme.primary;
    }
  })();

  const borderColor = variant === 'secondary' && !isDisabled ? theme.border : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        {
          backgroundColor:
            pressed && !isDisabled
              ? variant === 'primary'
                ? theme.primaryPressed
                : backgroundColor
              : backgroundColor,
          borderColor,
          opacity: pressed && !isDisabled ? 0.88 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.label, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  label: {
    fontFamily: Fonts?.sans,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
});
