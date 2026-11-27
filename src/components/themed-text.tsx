import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextType =
  | 'default'
  | 'body'
  | 'title'
  | 'subtitle'
  | 'section'
  | 'small'
  | 'smallBold'
  | 'caption'
  | 'label'
  | 'link'
  | 'linkPrimary'
  | 'code';

export type ThemedTextProps = TextProps & {
  type?: ThemedTextType;
  themeColor?: ThemeColor;
};

export function ThemedText({
  style,
  type = 'default',
  themeColor,
  ...rest
}: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  section: {
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '700',
  },
  small: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
  },
  caption: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  link: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '600',
    color: '#2563EB',
  },
  linkPrimary: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    color: '#2563EB',
  },
  code: {
    fontFamily: Fonts?.mono,
    fontWeight: Platform.select({ android: '700', default: '500' }),
    fontSize: 13,
    lineHeight: 20,
  },
});
