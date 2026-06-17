import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import FontAwesome from "@react-native-vector-icons/fontawesome";
import theme from '../theme';

export const TABS = [
  { key: 'listen-now', label: 'Listen Now', icon: 'play-circle' },
  { key: 'browse',     label: 'Browse',     icon: 'th-large' },
  { key: 'search',     label: 'Search',     icon: 'search' },
  { key: 'library',    label: 'Library',    icon: 'bookmark' },
];

export default function AppTabBar({ active, onChange }) {
  return (
    <View style={styles.bar}>
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={styles.btn}
            activeOpacity={0.7}
          >
            <FontAwesome
              name={tab.icon}
              size={20}
              color={isActive ? theme.colors.accent : theme.colors.muted}
            />
            <Text style={[styles.label, isActive && styles.activeLabel]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    height: Platform.OS === 'ios' ? 84 : 72,
    paddingBottom: Platform.OS === 'ios' ? 22 : 10,
    paddingTop: 8,
    backgroundColor: 'rgba(12,12,14,0.96)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.muted,
    marginTop: 4,
  },
  activeLabel: { color: theme.colors.accent },
});
