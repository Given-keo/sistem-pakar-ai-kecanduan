import { usePathname } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useState } from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

import { Colors, MaxContentWidth, Radius, Spacing, WebTabBarOffset } from '@/constants/theme';
import { WebTabInsetContext } from '@/shared/components/web-tab-inset';

const TABS = [
  { name: 'index', href: '/', label: 'Beranda' },
  { name: 'history', href: '/history', label: 'Riwayat' },
  { name: 'about', href: '/about', label: 'Tentang' },
] as const;

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const pathname = usePathname();
  const [tabInset, setTabInset] = useState(WebTabBarOffset);

  return (
    <WebTabInsetContext.Provider value={tabInset}>
      <Tabs>
        <TabSlot style={styles.slot} />
        <TabList
          onLayout={(event) => setTabInset(event.nativeEvent.layout.height)}
          style={styles.tabList}>
          <View
            style={[
              styles.tabBar,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Text style={[styles.brand, { color: colors.text }]}>AI Awareness</Text>

            {TABS.map((tab) => {
              const isActive = pathname === tab.href;

              return (
                <TabTrigger
                  key={tab.name}
                  name={tab.name}
                  href={tab.href}
                  style={[
                    styles.tab,
                    isActive && { backgroundColor: colors.primarySoft },
                  ]}>
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: isActive ? colors.primary : colors.textSecondary },
                    ]}>
                    {tab.label}
                  </Text>
                </TabTrigger>
              );
            })}
          </View>
        </TabList>
      </Tabs>
    </WebTabInsetContext.Provider>
  );
}

const styles = StyleSheet.create({
  slot: {
    height: '100%',
  },
  tabList: {
    position: 'absolute',
    top: 0,
    width: '100%',
    padding: Spacing.three,
    alignItems: 'center',
  },
  tabBar: {
    width: '100%',
    maxWidth: MaxContentWidth,
    borderWidth: 1,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 3,
  },
  brand: {
    fontSize: 15,
    fontWeight: '700',
    marginRight: 'auto',
  },
  tab: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});
