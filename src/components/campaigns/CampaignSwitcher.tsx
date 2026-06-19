import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import {
  useCampaignStore,
  type CampaignKey,
} from '../../hooks/useCampaign';
import { useTheme } from '../../context/ThemeContext';

const CAMPAIGNS: { key: CampaignKey; label: string; color: string; icon: string }[] = [
  { key: 'none', label: 'Default', color: '#FF6B8A', icon: '🏠' },
  { key: 'back-to-school', label: 'School', color: '#1565C0', icon: '🎒' },
  { key: 'summer-playhouse', label: 'Summer', color: '#0277BD', icon: '☀️' },
  { key: 'mystery-gift-carnival', label: 'Carnival', color: '#C62828', icon: '🎪' },
];

function CampaignSwitcherInner() {
  const theme = useTheme();
  const activeKey = useCampaignStore((s) => s.activeKey);
  const setActive = useCampaignStore((s) => s.setActiveCampaign);

  return (
    <View style={[styles.container, { backgroundColor: theme.background, borderColor: theme.border }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {CAMPAIGNS.map(({ key, label, color, icon }) => {
          const isActive = activeKey === key;
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setActive(key)}
              style={[
                styles.button,
                {
                  backgroundColor: isActive ? color : 'transparent',
                  borderColor: isActive ? color : theme.border,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonIcon}>{icon}</Text>
              <Text
                style={[
                  styles.buttonText,
                  { color: isActive ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

export const CampaignSwitcher = React.memo(CampaignSwitcherInner);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  scrollContent: {
    paddingHorizontal: 12,
    gap: 6,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 4,
  },
  buttonIcon: {
    fontSize: 13,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
