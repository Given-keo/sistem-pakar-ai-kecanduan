import type { ReactNode, RefObject } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { useWebTabInset } from './web-tab-inset';

export interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  /** Use for tab screens; stack screens already have a safe-area-aware header. */
  topInset?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  refreshControl?: ScrollViewProps['refreshControl'];
  scrollRef?: RefObject<ScrollViewInstance | null>;
}

export function Screen({
  children,
  scroll = true,
  topInset = false,
  contentStyle,
  refreshControl,
  scrollRef,
}: ScreenProps) {
  const theme = useTheme();
  const webTabInset = useWebTabInset();
  const content = (
    <View
      style={[
        styles.content,
        topInset && Platform.OS === 'web' && { paddingTop: webTabInset },
        contentStyle,
      ]}>
      {children}
    </View>
  );

  const body = scroll ? (
    <ScrollView
      ref={scrollRef}
      style={styles.flex}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={refreshControl}>
      {content}
    </ScrollView>
  ) : (
    <View style={styles.flex}>{content}</View>
  );

  if (topInset) {
    return (
      <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: theme.background }]}>
        {body}
      </SafeAreaView>
    );
  }

  return <View style={[styles.flex, { backgroundColor: theme.background }]}>{body}</View>;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
});
