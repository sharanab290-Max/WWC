import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Calendar, Leaf, TrendingUp, Trophy, ChevronRight, ChevronDown, CheckCircle2, Utensils, Activity, Headphones, CalendarCheck } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';
import { getGoalData, getAllGoalsData } from '../data/wellnessGoalsData';

export const Screen09Programme = () => {
  const { navigateTo, programmeData, toggleDayCompletion, activeGoalId, setActiveGoalId, userGoals } = useApp();
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);

  const activeGoal = getGoalData(activeGoalId || (userGoals && userGoals[0]) || 'goal_weight');

  const weekIcons = [Calendar, Leaf, TrendingUp, Trophy];
  const weekColors = [activeGoal.accentColor, '#16A34A', '#DF7836', '#9333EA'];

  const bottomPills = [
    { title: `${activeGoal.name} Daily Guidance`, icon: Utensils },
    { title: `${activeGoal.name} Specific Routine`, icon: Activity },
    { title: `Coach ${activeGoal.coachName} Support`, icon: Headphones },
    { title: 'Check-ins (Day 3, 7, 15 & 25)', icon: CalendarCheck },
  ];

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title="Wellness Programme"
        subtitle="Your 25-day structured routine"
        onBack={() => navigateTo('Screen16HomeDashboard')}
      />

      <View style={styles.container}>
        {/* Header Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTextCol}>
            <Text style={styles.heading}>{activeGoal.programmeTitle.replace('Your ', 'Your\n')}</Text>
            <Text style={styles.subtitle}>
              {activeGoal.programmeSubtitle}
            </Text>
            <View style={styles.progressRow}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${programmeData.progress_percentage}%`, backgroundColor: activeGoal.accentColor }]} />
              </View>
              <Text style={styles.progressText}>
                {programmeData.completed_count}/25 Days ({programmeData.progress_percentage}%)
              </Text>
            </View>
          </View>
          <Image
            source={images.welcomeHero}
            style={styles.heroThumb}
            resizeMode="cover"
          />
        </View>

        {/* Goal Quick Switcher Horizontal Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.goalSwitchScroll}>
          {getAllGoalsData().map((g) => {
            const isActive = g.id === activeGoal.id;
            const GIcon = g.icon;
            return (
              <TouchableOpacity
                key={g.id}
                style={[
                  styles.goalSwitchChip,
                  isActive && { backgroundColor: g.accentColor, borderColor: g.accentColor },
                ]}
                onPress={() => setActiveGoalId(g.id)}
                activeOpacity={0.8}
              >
                <GIcon size={12} color={isActive ? '#FFFFFF' : g.iconColor} />
                <Text style={[styles.goalSwitchText, isActive && styles.goalSwitchTextActive]}>
                  {g.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Weekly Timeline */}
        <View style={styles.timeline}>
          {activeGoal.programmeWeeks.map((w, idx) => {
            const Icon = weekIcons[idx % weekIcons.length];
            const color = weekColors[idx % weekColors.length];
            const isExpanded = expandedWeek === w.num;
            const startDay = w.num === 1 ? 1 : (w.num === 2 ? 8 : (w.num === 3 ? 15 : 22));
            const endDay = w.num === 1 ? 7 : (w.num === 2 ? 14 : (w.num === 3 ? 21 : 25));

            return (
              <View key={w.num} style={styles.timelineItem}>
                {/* Timeline connector node */}
                <View style={styles.nodeColumn}>
                  <View style={[styles.nodeCircle, isExpanded && { backgroundColor: color, borderColor: color }]} />
                  {w.num < 4 && <View style={styles.nodeLine} />}
                </View>

                {/* Week Card */}
                <View style={styles.weekCardContainer}>
                  <TouchableOpacity
                    style={[styles.weekCard, isExpanded && { borderColor: color, backgroundColor: '#FAFCFA' }]}
                    onPress={() => setExpandedWeek(isExpanded ? null : w.num)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.weekCardLeft}>
                      <View style={[styles.weekIconCircle, { backgroundColor: activeGoal.bg }]}>
                        <Icon size={20} color={color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.weekTitle}>{w.title}</Text>
                        <Text style={styles.weekDesc}>{w.desc}</Text>
                      </View>
                    </View>
                    {isExpanded ? (
                      <ChevronDown size={18} color={color} />
                    ) : (
                      <ChevronRight size={18} color={colors.secondaryText} />
                    )}
                  </TouchableOpacity>

                  {/* Expanded Days inside Week */}
                  {isExpanded && (
                    <View style={styles.daysList}>
                      {Array.from({ length: endDay - startDay + 1 }, (_, i) => {
                        const dayNum = startDay + i;
                        const isDone = dayNum <= programmeData.completed_count;
                        return (
                          <TouchableOpacity
                            key={dayNum}
                            style={[styles.dayRow, isDone && styles.dayRowDone]}
                            onPress={() => toggleDayCompletion(dayNum)}
                            activeOpacity={0.7}
                          >
                            <View style={styles.dayRowLeft}>
                              <View style={[styles.dayBadge, isDone && [styles.dayBadgeDone, { backgroundColor: activeGoal.bg }]]}>
                                <Text style={[styles.dayBadgeText, isDone && [styles.dayBadgeTextDone, { color: activeGoal.accentColor }]]}>
                                  {dayNum}
                                </Text>
                              </View>
                              <View>
                                <Text style={styles.dayTitle}>Day {dayNum} Routine</Text>
                                <Text style={styles.dayMeta}>
                                  {dayNum === 5 ? `Today • ${w.routine}` : w.routine}
                                </Text>
                              </View>
                            </View>

                            <CheckCircle2
                              size={20}
                              color={isDone ? activeGoal.accentColor : '#D1E0D1'}
                              strokeWidth={isDone ? 2.5 : 1.5}
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* 4 Feature Guidance Pills */}
        <View style={styles.pillsGrid}>
          {bottomPills.map((p, idx) => {
            const Icon = p.icon;
            return (
              <View key={idx} style={styles.guidePill}>
                <Icon size={16} color={colors.primary} />
                <Text style={styles.guidePillText}>{p.title}</Text>
              </View>
            );
          })}
        </View>

        {/* Action button to open today's checklist */}
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigateTo('Screen10DailyChecklist')}
          activeOpacity={0.85}
        >
          <Text style={styles.actionBtnText}>Open Today's Checklist (Day 5)</Text>
          <ChevronRight size={20} color="#FFFFFF" />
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
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 4,
    lineHeight: 16,
  },
  progressRow: {
    marginTop: 10,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#E5EFE5',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  heroThumb: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  timeline: {
    marginBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  nodeColumn: {
    width: 24,
    alignItems: 'center',
    marginRight: 10,
    paddingTop: 16,
  },
  nodeCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#98C998',
    backgroundColor: '#FFFFFF',
  },
  nodeCircleActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  nodeLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#D7E7D7',
    marginVertical: 4,
  },
  weekCardContainer: {
    flex: 1,
  },
  weekCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  weekCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#FAFEFA',
  },
  weekCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  weekIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  weekDesc: {
    fontSize: 11,
    color: colors.secondaryText,
    marginTop: 2,
    lineHeight: 15,
  },
  daysList: {
    marginTop: 8,
    paddingLeft: 6,
    gap: 6,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7FCF7',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8F2E8',
  },
  dayRowDone: {
    backgroundColor: '#EBF2EA',
    borderColor: '#CDEACD',
  },
  dayRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dayBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E0EFE0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBadgeDone: {
    backgroundColor: colors.primary,
  },
  dayBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
  },
  dayBadgeTextDone: {
    color: '#FFFFFF',
  },
  dayTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  dayMeta: {
    fontSize: 11,
    color: colors.secondaryText,
  },
  pillsGrid: {
    gap: 8,
    marginVertical: 12,
  },
  guidePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5EFE5',
  },
  guidePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  goalSwitchScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 10,
    marginBottom: 6,
  },
  goalSwitchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  goalSwitchText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
  },
  goalSwitchTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  actionBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 8,
    marginTop: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

