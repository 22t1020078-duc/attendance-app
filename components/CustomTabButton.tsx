import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  accessibilityState?: {
    selected?: boolean;
  };
};

export function CustomTabButton(props: BottomTabBarButtonProps) {
  const { onPress, children, accessibilityState } = props;
  const selected = accessibilityState?.selected;

  return (
    <TouchableOpacity onPress={onPress} style={{ flex: 1, alignItems: 'center' }}>
      <View style={[{ padding: 10, borderRadius: 30 }, selected && { backgroundColor: '#7F00FF', marginTop: -20 }]}>
        {children}
      </View>
    </TouchableOpacity>
  );
}


const styles = StyleSheet.create({
  tabContainer: {
    flex: 1,
    alignItems: 'center',
  },
  tabButton: {
    backgroundColor: 'transparent',
    padding: 10,
    borderRadius: 30,
  },
  activeTab: {
    backgroundColor: '#7F00FF', // Màu nền khi được chọn
    padding: 14,
    borderRadius: 30,
    marginTop: -20,
    ...Platform.select({
      android: {
        elevation: 6,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
    }),
  },
});
