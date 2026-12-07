import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { BarChart2, Trophy, Award, Utensils, Droplet, Activity, Footprints, ChevronRight, TrendingDown } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';
import { RingGauge } from '../components/RingGauge';
import { getGoalData } from '../data/wellnessGoalsData';

export const Screen13Analytics = () => {
  const { navigateTo, analyticsData, activeGoalId, userGoals } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'weight' | 'habits' | 'insights'>('overview');

  const activeGoal = getGoalData(activeGoalId || (userGoals && userGoals[0]) || 'goal_weight');
  const isWeightGoal = activeGoal.id === 'goal_weight';

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'weight', label: isWeightGoal ? 'Weight' : activeGoal.name },
    { key: 'habits', label: 'Habits' },
    { key: 'insights', label: 'Insights' },
  ];

  const data = analyticsData || {
    starting_weight_kg: 87.0,
    current_weight_kg: 82.5,
    goal_weight_kg: 78.0,
    weight_change_kg: -4.5,
    weight_change_pct: 5.2,
    goal_progress_pct: 56,
  };

  const trendPoints = [
    { day: 'Day 1', weight: 87.0, heightPct: 90 },
    { day: 'Day 7', weight: 85.2, heightPct: 75 },
    { day: 'Day 15', weight: 83.8, heightPct: 58 },
    { day: 'Day 25', weight: 82.5, heightPct: 40 },
  ];

  const habitRings = [
    { label: 'Meals', pct: 93, icon: Utensils, color: '#E06A2E', bg: '#FFF4ED' },
    { label: 'Water\n(2.5 L)', pct: 87, icon: Droplet, color: '#2563EB', bg: '#EEF7FF' },
    { label: 'Exercise\n(30 min)', pct: 80, icon: Activity, color: colors.primary, bg: '#EBF2EA' },
    { label: 'Steps\n(6.2k/10k)', pct: 88, icon: Footprints, color: '#E11D48', bg: '#FFF0EB' },
  ];

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title="Analytics & Progress"
        subtitle="Track your journey and see real results"
        showBack={true}
        onBack={() => navigateTo('Screen16HomeDashboard')}
      />

      <View style={styles.container}>
        {/* Sub Navigation Tabs */}
        <View style={styles.tabRow}>
          {tabs.map((t) => {
            const isActive = activeTab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                style={[styles.tabChip, isActive && styles.tabChipActive]}
                onPress={() => setActiveTab(t.key as any)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Metric Summary Card */}
        <View style={styles.summaryCard}>
          {isWeightGoal ? (
            <View style={styles.weightTrio}>
              <View style={styles.trioCol}>
                <Text style={styles.trioLabel}>Starting Weight</Text>
                <Text style={styles.trioVal}>{data.starting_weight_kg} kg</Text>
              </View>
              <View style={[styles.trioCol, styles.trioColActive]}>
                <Text style={styles.trioLabelActive}>Current Weight</Text>
                <Text style={styles.trioValActive}>{data.current_weight_kg} kg</Text>
              </View>
              <View style={styles.trioCol}>
                <Text style={styles.trioLabel}>Goal Weight</Text>
                <Text style={styles.trioVal}>{data.goal_weight_kg} kg</Text>
              </View>
            </View>
          ) : (
            <View style={styles.weightTrio}>
              <View style={styles.trioCol}>
                <Text style={styles.trioLabel}>{activeGoal.dashboardMetrics[0]?.label || 'Baseline'}</Text>
                <Text style={styles.trioVal}>{activeGoal.dashboardMetrics[0]?.value || '8.5'}</Text>
              </View>
              <View style={[styles.trioCol, styles.trioColActive, { borderColor: activeGoal.accentColor }]}>
                <Text style={[styles.trioLabelActive, { color: activeGoal.accentColor }]}>{activeGoal.dashboardMetrics[1]?.label || 'Target'}</Text>
                <Text style={[styles.trioValActive, { color: activeGoal.accentColor }]}>{activeGoal.dashboardMetrics[1]?.value || '10'}</Text>
              </View>
              <View style={styles.trioCol}>
                <Text style={styles.trioLabel}>{activeGoal.dashboardMetrics[2]?.label || 'Boost'}</Text>
                <Text style={styles.trioVal}>{activeGoal.dashboardMetrics[2]?.value || '+24%'}</Text>
              </View>
            </View>
          )}

          <View style={styles.changeBanner}>
            <View style={[styles.changePill, { backgroundColor: activeGoal.accentColor }]}>
              <TrendingDown size={14} color="#FFFFFF" />
              <Text style={styles.changePillText}>
                {isWeightGoal ? `${data.weight_change_kg} kg` : activeGoal.dashboardMetrics[2]?.value}
              </Text>
            </View>
            <Text style={styles.changeDesc}>
              {isWeightGoal
                ? `Weight Change in 25 Days (-${data.weight_change_pct}%)`
                : `${activeGoal.name} Adherence: ${activeGoal.expectedResult}`}
            </Text>
            <Trophy size={20} color="#EAB308" />
          </View>
        </View>

        {/* Trend Chart Card */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>{isWeightGoal ? 'Weight Trend' : `${activeGoal.name} Trend`}</Text>
            <TouchableOpacity
              style={styles.chartAction}
              onPress={() => navigateTo('Screen21DailyTrackingAnalytics')}
            >
              <Text style={styles.chartActionText}>• 25-Day Progress</Text>
              <ChevronRight size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Graphic Weight Graph */}
          <View style={styles.graphArea}>
            <View style={styles.gridLines}>
              <View style={styles.gridLine}><Text style={styles.gridLabel}>88</Text></View>
              <View style={styles.gridLine}><Text style={styles.gridLabel}>86</Text></View>
              <View style={styles.gridLine}><Text style={styles.gridLabel}>84</Text></View>
              <View style={styles.gridLine}><Text style={styles.gridLabel}>82</Text></View>
              <View style={styles.gridLine}><Text style={styles.gridLabel}>78</Text></View>
            </View>

            {/* Plot bars / points */}
            <View style={styles.plotContainer}>
              {trendPoints.map((pt, idx) => (
                <View key={idx} style={styles.plotColumn}>
                  <View style={styles.pointBadge}>
                    <Text style={styles.pointText}>{pt.weight} kg</Text>
                  </View>
                  <View style={[styles.plotBar, { height: `${pt.heightPct}%` }]}>
                    <View style={styles.plotPointDot} />
                  </View>
                  <Text style={styles.plotDayText}>{pt.day}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Habit Completion (Last 7 Days) */}
        <View style={styles.habitSection}>
          <Text style={styles.sectionHeading}>Habit Completion (Last 7 Days)</Text>
          <View style={styles.habitRow}>
            {habitRings.map((h, idx) => (
              <View key={idx} style={styles.habitRingItem}>
                <RingGauge
                  size={68}
                  strokeWidth={6}
                  progress={h.pct}
                  color={h.color}
                  valueText={`${h.pct}%`}
                  labelText={h.label}
                />
              </View>
            ))}
          </View>
        </View>

        {/* On Track Goal Banner */}
        <TouchableOpacity
          style={styles.onTrackCard}
          onPress={() => navigateTo('Screen19ProgrammeCompletion')}
          activeOpacity={0.8}
        >
          <Award size={24} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.onTrackTitle}>On Track!</Text>
            <Text style={styles.onTrackSub}>You're 56% closer to your goal weight.</Text>
          </View>
          <ChevronRight size={18} color={colors.secondaryText} />
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    width: '100%',
    alignSelf: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tabChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  tabChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.secondaryText,
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  weightTrio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF4EE',
  },
  trioCol: {
    alignItems: 'center',
    flex: 1,
  },
  trioColActive: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#EEF4EE',
  },
  trioLabel: {
    fontSize: 11,
    color: colors.secondaryText,
    marginBottom: 4,
  },
  trioVal: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  trioLabelActive: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  trioValActive: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  changeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  changePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  changeDesc: {
    fontSize: 12,
    color: colors.secondaryText,
    flex: 1,
    marginLeft: 10,
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  chartAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  chartActionText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  graphArea: {
    height: 180,
    position: 'relative',
    marginTop: 8,
  },
  gridLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  gridLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F5F0',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  gridLabel: {
    fontSize: 10,
    color: '#A0B2A0',
  },
  plotContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 150,
    paddingLeft: 20,
  },
  plotColumn: {
    alignItems: 'center',
    width: 60,
  },
  pointBadge: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  pointText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.darkGreen,
  },
  plotBar: {
    width: 14,
    backgroundColor: '#BFE7C4',
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    alignItems: 'center',
    position: 'relative',
  },
  plotPointDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    position: 'absolute',
    top: 2,
  },
  plotDayText: {
    fontSize: 11,
    color: colors.secondaryText,
    marginTop: 6,
  },
  habitSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 14,
  },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  habitRingItem: {
    alignItems: 'center',
    flex: 1,
  },
  ringOuter: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPct: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.text,
    marginTop: 6,
  },
  ringLabel: {
    fontSize: 10,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 13,
    marginTop: 2,
  },
  onTrackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#CDEACD',
  },
  onTrackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.darkGreen,
  },
  onTrackSub: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 1,
  },
});
