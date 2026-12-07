import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, useWindowDimensions } from 'react-native';
import {
  Home, Camera, Gift, CheckSquare, Calendar, MessageCircle, Users,
  BarChart2, TrendingDown, CalendarCheck, Heart, User, Award
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp, ScreenName } from '../context/AppContext';

export interface ModuleTabItem {
  id: ScreenName;
  label: string;
  icon: any;
}

export const ModuleTabBar = () => {
  const { currentScreen, navigateTo, deviceViewMode } = useApp();
  const { width: windowWidth } = useWindowDimensions();
  const isTablet = deviceViewMode === 'tablet' || (deviceViewMode === 'auto' && windowWidth >= 600);

  const moduleTabsConfig: Record<string, ModuleTabItem[]> = {
    home: [
      { id: 'Screen16HomeDashboard', label: 'Dashboard', icon: Home },
      { id: 'Screen17UploadMeals', label: 'Upload Meals', icon: Camera },
      { id: 'Screen18ReferEarn', label: 'Refer & Earn', icon: Gift },
    ],
    programme: [
      { id: 'Screen10DailyChecklist', label: "Today's Checklist", icon: CheckSquare },
      { id: 'Screen09Programme', label: '25-Day Programme', icon: Calendar },
    ],
    coach: [
      { id: 'Screen11ChatCoach', label: 'Chat with Coach', icon: MessageCircle },
      { id: 'Screen12CoachSupport', label: 'Coach Directory', icon: Users },
    ],
    analytics: [
      { id: 'Screen13Analytics', label: 'Progress Overview', icon: BarChart2 },
      { id: 'Screen21DailyTrackingAnalytics', label: 'Daily Tracking', icon: TrendingDown },
      { id: 'Screen14FollowUpPlan', label: 'Follow-Up Plan', icon: CalendarCheck },
      { id: 'Screen15FamilyWellness', label: 'Family Wellness', icon: Heart },
    ],
    profile: [
      { id: 'Screen20Profile', label: 'My Profile', icon: User },
      { id: 'Screen19ProgrammeCompletion', label: 'Completion Report', icon: Award },
    ],
  };

  // Determine active module based on current screen
  let activeModuleKey = '';
  if (['Screen16HomeDashboard', 'Screen17UploadMeals', 'Screen18ReferEarn'].includes(currentScreen)) {
    activeModuleKey = 'home';
  } else if (['Screen10DailyChecklist', 'Screen09Programme'].includes(currentScreen)) {
    activeModuleKey = 'programme';
  } else if (['Screen11ChatCoach', 'Screen12CoachSupport'].includes(currentScreen)) {
    activeModuleKey = 'coach';
  } else if (['Screen13Analytics', 'Screen21DailyTrackingAnalytics', 'Screen14FollowUpPlan', 'Screen15FamilyWellness'].includes(currentScreen)) {
    activeModuleKey = 'analytics';
  } else if (['Screen20Profile', 'Screen19ProgrammeCompletion'].includes(currentScreen)) {
    activeModuleKey = 'profile';
  } else {
    // If onboarding or splash screen, no module tab view
    return null;
  }

  const currentTabs = moduleTabsConfig[activeModuleKey];
  if (!currentTabs || currentTabs.length <= 1) return null;

  return (
    <View style={styles.tabBarWrapper} testID="module-tabview-bar">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContainer, isTablet && styles.scrollContainerTablet]}
      >
        {currentTabs.map((tab) => {
          const isActive = currentScreen === tab.id;
          const Icon = tab.icon;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => navigateTo(tab.id)}
              activeOpacity={0.75}
              testID={`tabview-tab-${tab.id}`}
            >
              <Icon
                size={13}
                color={isActive ? '#FFFFFF' : '#475569'}
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarWrapper: {
    backgroundColor: '#F7F6F1',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E3DA',
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  scrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    flexGrow: 1,
  },
  scrollContainerTablet: {
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  tabItemActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
