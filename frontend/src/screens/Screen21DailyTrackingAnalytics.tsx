import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Scale, Flag, Target, Droplet, Footprints, Flame, Moon, Utensils, Coffee, Activity, Apple, Check, TrendingDown, ChevronRight } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen21DailyTrackingAnalytics = () => {
  const { navigateTo } = useApp();
  const [timeframe, setTimeframe] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');

  const timeTabs: ('Daily' | 'Weekly' | 'Monthly')[] = ['Daily', 'Weekly', 'Monthly'];

  const linePoints = [
    { label: 'Day 1', val: 87.0, heightPct: 90 },
    { label: 'Day 5', val: 86.0, heightPct: 78 },
    { label: 'Day 10', val: 84.2, heightPct: 62 },
    { label: 'Day 15', val: 83.5, heightPct: 52 },
    { label: 'Day 20', val: 82.8, heightPct: 44 },
    { label: 'Day 25', val: 82.5, heightPct: 38 },
  ];

  const habits = [
    { name: 'Meals', icon: Utensils, done: true, color: '#E06A2E' },
    { name: 'Shake', icon: Coffee, done: true, color: '#DF7836' },
    { name: 'Exercise', icon: Activity, done: true, color: colors.primary },
    { name: 'Water', icon: Droplet, done: true, color: '#2563EB' },
    { name: 'Snacks', icon: Apple, done: false, color: '#EA580C' },
  ];

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title="Daily Tracking Analytics"
        showBack={true}
        onBack={() => navigateTo('Screen13Analytics')}
      />

      <View style={styles.container}>
        {/* Time Tabs */}
        <View style={styles.filterRow}>
          {timeTabs.map((tab) => {
            const isActive = timeframe === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setTimeframe(tab)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Weight Progress Chart Card */}
        <View style={styles.chartCard}>
          <View style={styles.chartTop}>
            <View style={styles.titleRow}>
              <Scale size={18} color={colors.primary} />
              <Text style={styles.chartTitle}>Weight Progress</Text>
            </View>
            <View style={styles.lossPill}>
              <TrendingDown size={14} color={colors.primary} />
              <Text style={styles.lossText}>-4.5 kg</Text>
            </View>
          </View>

          {/* Graph visual */}
          <View style={styles.graphContainer}>
            <View style={styles.yAxis}>
              <Text style={styles.yLabel}>88</Text>
              <Text style={styles.yLabel}>86</Text>
              <Text style={styles.yLabel}>84</Text>
              <Text style={styles.yLabel}>82</Text>
              <Text style={styles.yLabel}>80</Text>
            </View>

            <View style={styles.barsRow}>
              {linePoints.map((pt, idx) => (
                <View key={idx} style={styles.barCol}>
                  <View style={[styles.barVisual, { height: `${pt.heightPct}%` }]}>
                    <View style={styles.pointDot} />
                  </View>
                  <Text style={styles.barLabel}>{pt.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 3 Metric Pills: Start, Current, Goal */}
          <View style={styles.metricRow}>
            <View style={styles.metricItem}>
              <Scale size={14} color={colors.secondaryText} />
              <View>
                <Text style={styles.metricLabel}>Start</Text>
                <Text style={styles.metricVal}>87.0 kg</Text>
              </View>
            </View>

            <View style={[styles.metricItem, styles.metricItemCurrent]}>
              <Flag size={14} color={colors.primary} />
              <View>
                <Text style={styles.metricLabelCurrent}>Current</Text>
                <Text style={styles.metricValCurrent}>82.5 kg</Text>
              </View>
            </View>

            <View style={styles.metricItem}>
              <Target size={14} color={colors.secondaryText} />
              <View>
                <Text style={styles.metricLabel}>Goal</Text>
                <Text style={styles.metricVal}>78.0 kg</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 4 Daily Tracking Metrics Grid */}
        <View style={styles.metricsGrid}>
          {/* Water */}
          <View style={styles.metricTile}>
            <View style={styles.tileHeader}>
              <Droplet size={18} color="#2563EB" />
              <Text style={styles.tilePct}>100%</Text>
            </View>
            <Text style={styles.tileTitle}>Water Intake</Text>
            <Text style={styles.tileVal}>2.5 / 2.5 L</Text>
            <View style={styles.tileBar}>
              <View style={[styles.tileFill, { width: '100%', backgroundColor: '#2563EB' }]} />
            </View>
          </View>

          {/* Steps */}
          <View style={styles.metricTile}>
            <View style={styles.tileHeader}>
              <Footprints size={18} color="#E11D48" />
              <Text style={styles.tilePct}>62%</Text>
            </View>
            <Text style={styles.tileTitle}>Steps</Text>
            <Text style={styles.tileVal}>6,240 / 10,000</Text>
            <View style={styles.tileBar}>
              <View style={[styles.tileFill, { width: '62%', backgroundColor: '#E11D48' }]} />
            </View>
          </View>

          {/* Calories */}
          <View style={styles.metricTile}>
            <View style={styles.tileHeader}>
              <Flame size={18} color="#EA580C" />
              <Text style={styles.tilePct}>73%</Text>
            </View>
            <Text style={styles.tileTitle}>Calories</Text>
            <Text style={styles.tileVal}>1,450 / 2,000</Text>
            <View style={styles.tileBar}>
              <View style={[styles.tileFill, { width: '73%', backgroundColor: '#EA580C' }]} />
            </View>
          </View>

          {/* Sleep */}
          <View style={styles.metricTile}>
            <View style={styles.tileHeader}>
              <Moon size={18} color="#7C3AED" />
              <Text style={styles.tilePct}>81%</Text>
            </View>
            <Text style={styles.tileTitle}>Sleep</Text>
            <Text style={styles.tileVal}>6.5 / 8 hrs</Text>
            <View style={styles.tileBar}>
              <View style={[styles.tileFill, { width: '81%', backgroundColor: '#7C3AED' }]} />
            </View>
          </View>
        </View>

        {/* Habit Completion Row */}
        <View style={styles.habitCard}>
          <View style={styles.habitHeader}>
            <Text style={styles.habitTitle}>Habit Completion</Text>
            <Text style={styles.habitCount}>4 of 5 Completed</Text>
          </View>

          <View style={styles.habitIconsRow}>
            {habits.map((h, idx) => {
              const Icon = h.icon;
              return (
                <View key={idx} style={styles.habitItem}>
                  <View style={[styles.habitCircle, h.done && styles.habitCircleDone]}>
                    <Icon size={18} color={h.done ? colors.primary : colors.secondaryText} />
                    {h.done && (
                      <View style={styles.miniCheck}>
                        <Check size={8} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    )}
                  </View>
                  <Text style={styles.habitLabel}>{h.name}</Text>
                </View>
              );
            })}
          </View>
        </View>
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
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.secondaryText,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chartTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  lossPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  lossText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  graphContainer: {
    flexDirection: 'row',
    height: 150,
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  yAxis: {
    justifyContent: 'space-between',
    height: 120,
    paddingRight: 8,
    borderRightWidth: 1,
    borderRightColor: '#EEF4EE',
  },
  yLabel: {
    fontSize: 10,
    color: '#A0B2A0',
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
    paddingLeft: 6,
  },
  barCol: {
    alignItems: 'center',
    width: 44,
  },
  barVisual: {
    width: 12,
    backgroundColor: '#C5EAC9',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    alignItems: 'center',
    position: 'relative',
  },
  pointDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    position: 'absolute',
    top: 2,
  },
  barLabel: {
    fontSize: 10,
    color: colors.secondaryText,
    marginTop: 6,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F7F6F1',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E8F2E8',
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricItemCurrent: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  metricLabel: {
    fontSize: 10,
    color: colors.secondaryText,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  metricLabelCurrent: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: '600',
  },
  metricValCurrent: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  metricTile: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  tileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  tilePct: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.secondaryText,
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.secondaryText,
  },
  tileVal: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    marginVertical: 4,
  },
  tileBar: {
    width: '100%',
    height: 5,
    backgroundColor: '#EEF4EE',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 4,
  },
  tileFill: {
    height: '100%',
    borderRadius: 3,
  },
  habitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  habitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  habitTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  habitCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  habitIconsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  habitItem: {
    alignItems: 'center',
    gap: 6,
  },
  habitCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5F8F5',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  habitCircleDone: {
    backgroundColor: '#EBF2EA',
    borderColor: '#C0E4C0',
  },
  miniCheck: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },
});

