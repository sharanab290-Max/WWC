import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { Home, CheckSquare, MessageCircle, BarChart2, User } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp, TabName } from '../context/AppContext';

export const BottomNav = () => {
  const { activeTab, switchTab, deviceViewMode } = useApp();
  const { width: windowWidth } = useWindowDimensions();
  const isTablet = deviceViewMode === 'tablet' || (deviceViewMode === 'auto' && windowWidth >= 600);

  const tabs: { key: TabName; label: string; icon: any }[] = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'programme', label: 'Track', icon: CheckSquare },
    { key: 'coach', label: 'Coach', icon: MessageCircle },
    { key: 'analytics', label: 'Progress', icon: BarChart2 },
    { key: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <View style={[styles.container, isTablet && styles.containerTablet]}>
      <View style={[styles.inner, isTablet && styles.innerTablet]}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const isCoach = tab.key === 'coach';
          const IconComponent = tab.icon;

          if (isCoach) {
            return (
              <TouchableOpacity
                key={tab.key}
                style={styles.coachTabItem}
                onPress={() => switchTab(tab.key)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={tab.label}
              >
                <View style={[styles.coachCircle, isActive && styles.coachCircleActive]}>
                  <MessageCircle size={19} color="#FFFFFF" strokeWidth={2.4} fill="#FFFFFF" />
                </View>
                <Text style={[styles.tabLabel, styles.coachTabLabel]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => switchTab(tab.key)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <IconComponent
                size={21}
                color={isActive ? colors.primary : '#64748B'}
                strokeWidth={isActive ? 2.3 : 1.8}
              />
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E6E3DA',
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 14 : 6,
    shadowColor: '#193626',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 6,
    width: '100%',
  },
  containerTablet: {
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 16 : 10,
  },
  inner: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 12,
    width: '100%',
    alignSelf: 'center',
  },
  innerTablet: {
    paddingHorizontal: 24,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    minWidth: 56,
    borderRadius: 14,
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  tabItemActive: {
    backgroundColor: '#EBF2EA',
  },
  coachTabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
    paddingHorizontal: 10,
    minWidth: 58,
    borderRadius: 14,
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  coachCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#193626',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  coachCircleActive: {
    borderWidth: 2.5,
    borderColor: '#5B8C5A',
    transform: [{ scale: 1.06 }],
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#68776D',
    marginTop: 3,
    letterSpacing: 0.1,
  },
  tabLabelActive: {
    color: '#234733',
    fontWeight: '700',
  },
  coachTabLabel: {
    color: '#234733',
    fontWeight: '700',
    marginTop: 2,
    fontSize: 10.5,
  },
});
