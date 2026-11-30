import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../design-system/tokens';

const ACTIVE_COLOR = colors.leafInk;
const INACTIVE_COLOR = colors.inkMuted;

type TabName = 'home' | 'heart' | 'book' | 'sparkles' | 'stats-chart' | 'person';
type TabIconName =
  | 'home'
  | 'home-outline'
  | 'heart'
  | 'heart-outline'
  | 'book'
  | 'book-outline'
  | 'sparkles'
  | 'sparkles-outline'
  | 'stats-chart'
  | 'stats-chart-outline'
  | 'person'
  | 'person-outline';

const OUTLINE: Record<TabName, TabIconName> = {
  home: 'home-outline',
  heart: 'heart-outline',
  book: 'book-outline',
  sparkles: 'sparkles-outline',
  'stats-chart': 'stats-chart-outline',
  person: 'person-outline',
};

function tabIcon(name: TabName) {
  return ({ focused }: { focused: boolean }) => (
    <Ionicons
      name={focused ? name : OUTLINE[name]}
      size={22}
      color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
      accessible={false}
    />
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopWidth: 1,
          borderTopColor: colors.hairline,
          height: 56 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: 'Nunito_600SemiBold',
          fontSize: 11,
          lineHeight: 15,
        },
        tabBarHideOnKeyboard: true,
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen
        name="on-the-spot"
        options={{ title: 'Check-in', tabBarIcon: tabIcon('heart'), tabBarAccessibilityLabel: 'Check-in' }}
      />
      <Tabs.Screen name="journal" options={{ title: 'My Path', tabBarIcon: tabIcon('book') }} />
      <Tabs.Screen
        name="games"
        options={{ title: 'Games', tabBarIcon: tabIcon('sparkles'), tabBarAccessibilityLabel: 'Games arcade' }}
      />
      <Tabs.Screen name="insights" options={{ title: 'Insights', tabBarIcon: tabIcon('stats-chart') }} />
      <Tabs.Screen
        name="settings"
        options={{ title: 'You', tabBarIcon: tabIcon('person'), tabBarAccessibilityLabel: 'Settings' }}
      />
    </Tabs>
  );
}
