import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Platform, Share } from 'react-native';
import {
  Bell, Calendar, Scale, Award, Info, ChevronRight, Utensils, Droplet, Activity,
  Gift, BarChart2, Users, ArrowUpRight, Flower2, LogOut, Camera, Sparkles, Zap,
  HeartPulse, Dumbbell, Moon, Brain, Apple, CheckSquare, Target, CheckCircle2,
  Clock, Flame, TrendingDown, ArrowRight, ShieldCheck, Heart, Share2, Crown
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { ModuleTabBar } from '../components/ModuleTabBar';
import { RingGauge } from '../components/RingGauge';
import { getGoalData } from '../data/wellnessGoalsData';
import { useResponsive } from '../theme/responsive';

export type DashboardTabKey = 'focus' | 'habits' | 'metrics' | 'plan';

export const Screen16HomeDashboard = () => {
  const {
    navigateTo,
    user,
    checklistData,
    programmeData,
    openModal,
    logoutUser,
    verificationsData,
    userGoals,
    activeGoalId,
    referralData,
    refreshReferrals,
  } = useApp();

  useEffect(() => {
    refreshReferrals();
  }, []);

  // Internal Dashboard Tab State (Module Tab Interface)
  const [activeTab, setActiveTab] = useState<DashboardTabKey>('focus');
  const { isWide, horizontalPadding, cardGap } = useResponsive();

  const activeGoal = getGoalData(activeGoalId || (userGoals && userGoals[0]) || 'goal_weight');
  const GoalIcon = activeGoal.icon;

  const startWeight = user.start_weight_kg || 87.0;
  const currentWeight = user.current_weight_kg || 82.5;
  const goalWeight = user.goal_weight_kg || 78.0;
  const weightLossDiff = (startWeight - currentWeight).toFixed(1);
  const lossLabel = Number(weightLossDiff) > 0 ? `-${weightLossDiff} kg` : `${Math.abs(Number(weightLossDiff))} kg`;

  // Quick Links for Plan & Perks tab
  const quickLinks = [
    { title: 'My Plan', icon: Calendar, screen: 'Screen09Programme', bg: '#EBF2EA', color: colors.primary },
    { title: 'Progress', icon: BarChart2, screen: 'Screen13Analytics', bg: '#EEF7FF', color: '#2563EB' },
    { title: 'Coach', icon: Users, screen: 'Screen12CoachSupport', bg: '#FFF4ED', color: '#E06A2E' },
    { title: 'Refer & Earn', icon: Gift, screen: 'Screen18ReferEarn', bg: '#FFFBEA', color: '#DF7836' },
  ];

  // Dashboard Tabs Configuration
  const dashboardTabs = [
    { key: 'focus' as DashboardTabKey, label: 'Daily Focus', icon: Target },
    { key: 'habits' as DashboardTabKey, label: 'Daily Habits', icon: CheckSquare },
    { key: 'metrics' as DashboardTabKey, label: 'Metrics', icon: BarChart2 },
    { key: 'plan' as DashboardTabKey, label: 'My Plan', icon: Gift },
  ];

  // Calculate habit completion percentage
  const mealsCompleted = checklistData.meals_completed || 2;
  const mealsTarget = checklistData.meals_target || 3;
  const waterL = checklistData.water_current_l || 2.0;
  const waterTarget = checklistData.water_target_l || 2.5;
  const exerciseMin = checklistData.exercise_current_min || 25;
  const exerciseTarget = checklistData.exercise_target_min || 30;
  const steps = checklistData.steps_current || 6420;
  const stepsTarget = checklistData.steps_target || 10000;

  return (
    <ScreenWrapper
      scrollable={true}
      showBottomNav={true}
      hideFloatingNav={false}
      header={
        <View style={styles.stickyTopHeader}>
          <View style={styles.topHeader}>
            <View style={styles.logoRow}>
              <Image
                source={images.wwcLogo}
                style={styles.homeLogoIcon}
                resizeMode="contain"
              />
              <View>
                <Text style={styles.brandTitle}>Well-Being</Text>
                <Text style={styles.brandSub}>Wellness Center</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.bellBtn}
                onPress={() => navigateTo('Screen14FollowUpPlan')}
                activeOpacity={0.7}
                accessibilityLabel="Notifications"
              >
                <Bell size={18} color={colors.primary} />
                <View style={styles.bellBadge} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.logoutBtn}
                onPress={logoutUser}
                activeOpacity={0.7}
                accessibilityLabel="Log Out"
              >
                <LogOut size={17} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Global Module Navigation Bar (Dashboard / Upload Meals / Refer & Earn) */}
          <ModuleTabBar />

          {/* Modular Segmented Tab Interface Bar */}
          <View style={styles.segmentedTabBar} testID="dashboard-segmented-tab-bar">
            {dashboardTabs.map((tab) => {
              const isActive = activeTab === tab.key;
              const TabIcon = tab.icon;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.segmentedTabItem, isActive && styles.segmentedTabItemActive]}
                  onPress={() => setActiveTab(tab.key)}
                  activeOpacity={0.75}
                  testID={`dashboard-tab-${tab.key}`}
                >
                  <TabIcon
                    size={14}
                    color={isActive ? '#FFFFFF' : '#475569'}
                    strokeWidth={isActive ? 2.4 : 1.9}
                  />
                  <Text style={[styles.segmentedTabLabel, isActive && styles.segmentedTabLabelActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      }
    >
      <View style={styles.container}>
        {/* =========================================================================
            TAB MODULE 1: DAILY FOCUS
           ========================================================================= */}
        {activeTab === 'focus' && (
          <View style={styles.tabContentFade}>
            {/* User Greeting Card */}
            <TouchableOpacity
              style={styles.greetingCard}
              onPress={() => navigateTo('Screen20Profile')}
              activeOpacity={0.85}
            >
              <Image source={images.userAvatar} style={styles.userAvatar} />
              <View style={styles.greetingTextCol}>
                <View style={styles.nameBadgeRow}>
                  <Text style={styles.greetingTitle}>
                    Good Morning, {user.name ? user.name.split(' ')[0] : 'Wellness Member'}! 👋
                  </Text>
                  <View style={styles.userTag}>
                    <Text style={styles.userTagText}>@{user.username || 'member'}</Text>
                  </View>
                </View>
                <Text style={styles.greetingSub}>
                  Stay consistent, you're on track for your {activeGoal.name} goals!
                </Text>
              </View>
            </TouchableOpacity>

            {/* 25-Day Programme Progress Card */}
            <TouchableOpacity
              style={styles.programmeCard}
              onPress={() => navigateTo('Screen09Programme')}
              activeOpacity={0.85}
            >
              <View style={styles.programmeTop}>
                <View style={[styles.calBadge, { backgroundColor: activeGoal.accentColor }]}>
                  <Text style={styles.calNum}>25</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={[styles.progLabel, { color: activeGoal.accentColor }]}>
                    {activeGoal.programmeTitle || 'Your 25-Day Programme'}
                  </Text>
                  <Text style={styles.progDay}>Day {programmeData.completed_count || 5} of 25 • {activeGoal.name}</Text>
                </View>
                <Text style={[styles.progPct, { color: activeGoal.accentColor }]}>
                  {programmeData.progress_percentage || 20}%
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${programmeData.progress_percentage || 20}%`, backgroundColor: activeGoal.accentColor },
                  ]}
                />
              </View>
            </TouchableOpacity>

            {/* NutriZen-Style Today's Progress Circular Rings + Inspirational Banner */}
            <View
              style={
                isWide
                  ? { flexDirection: 'row', gap: cardGap, alignItems: 'stretch', marginTop: 12 }
                  : { flexDirection: 'column', gap: 12, marginTop: 12 }
              }
            >
              <View
                style={{
                  ...(isWide ? { flex: 1.35 } : {}),
                  backgroundColor: '#FFFFFF',
                  borderRadius: 20,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: '#E6E3DA',
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: colors.text }}>Today's Progress</Text>
                  <TouchableOpacity onPress={() => navigateTo('Screen10DailyChecklist')}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.leaf }}>Track All &gt;</Text>
                  </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <RingGauge
                    size={68}
                    progress={Math.round((mealsCompleted / Math.max(1, mealsTarget)) * 100)}
                    color={colors.leaf}
                    valueText={`${mealsCompleted}/${mealsTarget}`}
                    labelText="meals"
                  />
                  <RingGauge
                    size={68}
                    progress={Math.round((waterL / Math.max(0.1, waterTarget)) * 100)}
                    color={colors.slateBlue}
                    valueText={`${waterL}L`}
                    labelText="water"
                  />
                  <RingGauge
                    size={68}
                    progress={Math.round((exerciseMin / Math.max(1, exerciseTarget)) * 100)}
                    color={colors.accent}
                    valueText={`${exerciseMin}m`}
                    labelText="active"
                  />
                  <RingGauge
                    size={68}
                    progress={Math.round((steps / Math.max(1, stepsTarget)) * 100)}
                    color={colors.primary}
                    valueText={steps >= 1000 ? `${(steps / 1000).toFixed(1)}k` : `${steps}`}
                    labelText="steps"
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={() => navigateTo('Screen13Analytics')}
                activeOpacity={0.88}
                style={{
                  ...(isWide ? { flex: 1 } : {}),
                  backgroundColor: '#EBF2EA',
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: '#E6E3DA',
                  overflow: 'hidden',
                  flexDirection: 'row',
                  alignItems: 'center',
                  minHeight: 112,
                }}
              >
                <View style={{ flex: 1, padding: 16, justifyContent: 'space-between', gap: 10 }}>
                  <Text style={{ fontSize: 15.5, fontWeight: '800', color: colors.text, lineHeight: 20 }}>
                    {'Small steps\nmake big changes.'}
                  </Text>
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.4} />
                  </View>
                </View>
                <Image
                  source={images.welcomeMeditationBgWide}
                  style={{ width: 126, height: '100%', minHeight: 112 }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            </View>

            {/* Responsive 2-Column Grid on Tablet & Desktop; Single-Column on Mobile */}
            <View
              style={
                isWide
                  ? { flexDirection: 'row', gap: cardGap, alignItems: 'flex-start', marginTop: 12 }
                  : { flexDirection: 'column' }
              }
            >
              <View style={isWide ? { flex: 1, minWidth: 0 } : undefined}>
                {/* Today's Focus Card */}
                <View style={[styles.focusCard, isWide && { marginTop: 0 }]}>
                  <View style={styles.focusHeaderRow}>
                    <View style={[styles.focusIconWrap, { backgroundColor: activeGoal.bg }]}>
                      <GoalIcon size={18} color={activeGoal.iconColor} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.focusPillarLabel}>ACTIVE WELLNESS FOCUS</Text>
                      <Text style={styles.focusPillarTitle}>{activeGoal.name}</Text>
                    </View>
                    <View style={styles.activeGoalBadge}>
                      <CheckCircle2 size={12} color="#234733" />
                      <Text style={styles.activeGoalBadgeText}>Active Goal</Text>
                    </View>
                  </View>

                  <Text style={styles.focusDescription}>
                    {(activeGoal as any).description || 'Dedicated evidence-based protocols customized for your health journey.'}
                  </Text>

                  <View style={styles.focusDivider} />

                  <View style={styles.focusActionRow}>
                    <TouchableOpacity
                      style={styles.focusActionBtn}
                      onPress={() => navigateTo('Screen11ChatCoach')}
                      activeOpacity={0.8}
                    >
                      <Users size={14} color="#234733" />
                      <Text style={styles.focusActionBtnText}>Coach Advice</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.focusActionBtn, styles.focusActionBtnPrimary]}
                      onPress={() => setActiveTab('habits')}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.focusActionBtnPrimaryText}>View Today's Habits</Text>
                      <ArrowRight size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Photo Evidence Quick Bar */}
                <TouchableOpacity
                  style={styles.evidenceBar}
                  onPress={() => openModal('PhotoVerification')}
                  activeOpacity={0.8}
                >
                  <View style={styles.evidenceBarLeft}>
                    <View style={styles.evidenceCameraIcon}>
                      <Camera size={14} color="#234733" strokeWidth={2.4} />
                    </View>
                    <Text style={styles.evidenceBarTitle}>
                      Photo Verification: {verificationsData?.approved_count || 0} Verified • {verificationsData?.pending_count || 0} Pending
                    </Text>
                  </View>
                  <Text style={styles.evidenceBarAction}>Verify Proofs &gt;</Text>
                </TouchableOpacity>
              </View>

              {/* Your Achievements & Rewards Section */}
              <View
                testID="section-achievements-rewards"
                style={{
                  ...(isWide ? { flex: 1, minWidth: 0, marginTop: 0 } : { marginTop: 14 }),
                  backgroundColor: '#FFFFFF',
                  borderRadius: 18,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: '#E6E3DA',
                  gap: 12,
                }}
              >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: '#EBF2EA', alignItems: 'center', justifyContent: 'center' }}>
                    <Award size={18} color="#234733" />
                  </View>
                  <View>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: '#193626' }}>
                      Your Achievements & Rewards
                    </Text>
                    <Text style={{ fontSize: 11.5, color: '#68776D' }}>
                      Earn wellness gifts & unlock a FREE renewal
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => navigateTo('Screen18ReferEarn')}
                  style={{ backgroundColor: '#EBF2EA', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 }}
                >
                  <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#234733' }}>View All &gt;</Text>
                </TouchableOpacity>
              </View>

              {/* Achievement Summary Pills */}
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1, backgroundColor: '#F0FDF4', borderRadius: 10, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: '#BBF7D0' }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: '#234733' }}>
                    {(referralData?.achievements || []).filter((a: any) => a.status === 'earned').length}
                  </Text>
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#234733' }}>Earned Gifts</Text>
                </View>
                <View style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: 10, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: '#334155' }}>
                    {(referralData?.achievements || []).filter((a: any) => a.status === 'available').length}
                  </Text>
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#64748B' }}>Available</Text>
                </View>
                <View style={{ flex: 1, backgroundColor: '#EFF6FF', borderRadius: 10, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: '#BFDBFE' }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: '#1D4ED8' }}>
                    {(referralData?.achievements || []).filter((a: any) => a.status === 'redeemed').length}
                  </Text>
                  <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#1E40AF' }}>Redeemed</Text>
                </View>
              </View>

              {/* Refer 5 Friends – Get Your Next Renewal FREE Card */}
              <View style={{ backgroundColor: '#F7FCF7', borderRadius: 14, padding: 13, borderWidth: 1, borderColor: '#E6E3DA', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Crown size={15} color="#DF7836" />
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#193626' }}>
                      Refer 5 Friends – Get Your Next Renewal FREE!
                    </Text>
                  </View>
                  <View style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: '#234733' }}>
                      {referralData?.progress_milestone_label || '0/5 – Start Referring'}
                    </Text>
                  </View>
                </View>

                {/* Progress Bar */}
                <View style={{ height: 8, backgroundColor: '#E6E3DA', borderRadius: 4, overflow: 'hidden' }}>
                  <View
                    style={{
                      height: '100%',
                      width: `${Math.min(100, ((referralData?.successful_paid_count || 0) / 5) * 100)}%`,
                      backgroundColor: '#234733',
                      borderRadius: 4,
                    }}
                  />
                </View>

                {(referralData?.free_renewal_unlocked || (referralData?.successful_paid_count || 0) >= 5) && (
                  <View style={{ backgroundColor: '#234733', borderRadius: 10, padding: 10 }}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: '#FFFFFF' }}>
                      {referralData?.free_renewal_message || 'Congratulations! You have successfully referred 5 friends. Your next membership renewal is FREE!'}
                    </Text>
                  </View>
                )}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <View>
                    <Text style={{ fontSize: 11, color: '#64748B' }}>
                      Code: <Text style={{ fontWeight: '800', color: '#193626' }}>{referralData?.invite_code || 'WELL200'}</Text> • Paid: {referralData?.successful_paid_count || 0}/5 • Pending: {referralData?.pending_count || 0}
                    </Text>
                    <Text style={{ fontSize: 11, color: '#234733', fontWeight: '700', marginTop: 2 }}>
                      Free Renewal Status: {referralData?.free_renewal_status || 'Locked'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      const code = referralData?.invite_code || 'WELL200';
                      const link = referralData?.referral_link || `https://wellbeingcoach.app/join?ref=${code}`;
                      Share.share({
                        message: `Join Well-Being Wellness Center with my referral code ${code}: ${link}`,
                      }).catch(() => {});
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#234733', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 }}
                  >
                    <Share2 size={13} color="#FFFFFF" />
                    <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' }}>Share Referral Link</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            </View>
          </View>
        )}

        {/* =========================================================================
            TAB MODULE 2: DAILY HABITS
           ========================================================================= */}
        {activeTab === 'habits' && (
          <View style={styles.tabContentFade}>
            {/* Habits Summary Header */}
            <View style={styles.habitsSummaryCard}>
              <View style={styles.habitsSummaryLeft}>
                <Text style={styles.habitsSummaryTitle}>Daily Wellness Habits</Text>
                <Text style={styles.habitsSummarySubtitle}>Track your routine for real, sustainable results</Text>
              </View>
              <View style={styles.habitsCompletionPill}>
                <Text style={styles.habitsCompletionText}>4/5 Done</Text>
              </View>
            </View>

            {/* Habit Items Grid */}
            <View style={styles.habitItemsList}>
              {/* 1. Meals Habit */}
              <TouchableOpacity
                style={styles.habitItemCard}
                onPress={() => navigateTo('Screen17UploadMeals')}
                activeOpacity={0.8}
              >
                <View style={[styles.habitIconCircle, { backgroundColor: '#EBF2EA' }]}>
                  <Utensils size={18} color="#234733" />
                </View>
                <View style={styles.habitItemCenter}>
                  <Text style={styles.habitItemName}>Balanced Nutrition Meals</Text>
                  <Text style={styles.habitItemStatus}>{mealsCompleted} of {mealsTarget} logged today</Text>
                </View>
                <View style={[styles.habitStatusChip, { backgroundColor: '#EBF2EA' }]}>
                  <Text style={[styles.habitStatusChipText, { color: '#234733' }]}>Upload Meal</Text>
                </View>
              </TouchableOpacity>

              {/* 2. Hydration Habit */}
              <View style={styles.habitItemCard}>
                <View style={[styles.habitIconCircle, { backgroundColor: '#EEF7FF' }]}>
                  <Droplet size={18} color="#2563EB" />
                </View>
                <View style={styles.habitItemCenter}>
                  <Text style={styles.habitItemName}>Water Intake</Text>
                  <Text style={styles.habitItemStatus}>{waterL}L / {waterTarget}L Target</Text>
                </View>
                <View style={[styles.habitStatusChip, { backgroundColor: '#EEF7FF' }]}>
                  <Text style={[styles.habitStatusChipText, { color: '#2563EB' }]}>80% Reached</Text>
                </View>
              </View>

              {/* 3. Physical Exercise */}
              <View style={styles.habitItemCard}>
                <View style={[styles.habitIconCircle, { backgroundColor: '#FFF4ED' }]}>
                  <Activity size={18} color="#E06A2E" />
                </View>
                <View style={styles.habitItemCenter}>
                  <Text style={styles.habitItemName}>Daily Exercise & Movement</Text>
                  <Text style={styles.habitItemStatus}>{exerciseMin} min / {exerciseTarget} min Target</Text>
                </View>
                <View style={[styles.habitStatusChip, { backgroundColor: '#FFF4ED' }]}>
                  <Text style={[styles.habitStatusChipText, { color: '#E06A2E' }]}>Completed</Text>
                </View>
              </View>

              {/* 4. Daily Steps */}
              <View style={styles.habitItemCard}>
                <View style={[styles.habitIconCircle, { backgroundColor: '#F3EEFF' }]}>
                  <Dumbbell size={18} color="#7C3AED" />
                </View>
                <View style={styles.habitItemCenter}>
                  <Text style={styles.habitItemName}>Step Counter</Text>
                  <Text style={styles.habitItemStatus}>{steps.toLocaleString()} / {stepsTarget.toLocaleString()} Steps</Text>
                </View>
                <View style={[styles.habitStatusChip, { backgroundColor: '#F3EEFF' }]}>
                  <Text style={[styles.habitStatusChipText, { color: '#7C3AED' }]}>64%</Text>
                </View>
              </View>

              {/* 5. Healthy Snack / Protein pacing */}
              <View style={styles.habitItemCard}>
                <View style={[styles.habitIconCircle, { backgroundColor: '#FFFBEA' }]}>
                  <Apple size={18} color="#DF7836" />
                </View>
                <View style={styles.habitItemCenter}>
                  <Text style={styles.habitItemName}>Protein & Healthy Snack</Text>
                  <Text style={styles.habitItemStatus}>Mid-morning & evening fuel</Text>
                </View>
                <View style={[styles.habitStatusChip, { backgroundColor: '#FFFBEA' }]}>
                  <Text style={[styles.habitStatusChipText, { color: '#DF7836' }]}>On Track</Text>
                </View>
              </View>
            </View>

            {/* Checklist Full View Link */}
            <TouchableOpacity
              style={styles.fullChecklistLink}
              onPress={() => navigateTo('Screen10DailyChecklist')}
              activeOpacity={0.8}
            >
              <Text style={styles.fullChecklistLinkText}>Open Full Interactive Daily Checklist</Text>
              <ArrowRight size={14} color="#234733" />
            </TouchableOpacity>
          </View>
        )}

        {/* =========================================================================
            TAB MODULE 3: METRICS & PROGRESS
           ========================================================================= */}
        {activeTab === 'metrics' && (
          <View style={styles.tabContentFade}>
            {/* Wellness Score Card */}
            <View style={styles.scoreCard}>
              <View style={[styles.scoreCircle, { backgroundColor: activeGoal.bg }]}>
                <Text style={[styles.scoreNum, { color: activeGoal.accentColor }]}>
                  {checklistData.score ?? 80}%
                </Text>
              </View>
              <View style={styles.scoreInfo}>
                <View style={styles.scoreTitleRow}>
                  <Text style={styles.scoreTitle}>Your Wellness Score</Text>
                  <Info size={14} color={colors.secondaryText} />
                </View>
                <Text style={styles.scoreDesc}>
                  {activeGoal.wellnessScoreDesc ||
                    (checklistData.score >= 80
                      ? "You're doing great! Keep up the healthy momentum!"
                      : 'Complete daily habits below to boost your score!')}
                </Text>
              </View>
            </View>

            {/* 3 Metric Pills Row (Dynamic for Active Wellness Goal) */}
            <View style={styles.metricRow}>
              {activeGoal.dashboardMetrics.map((m, idx) => {
                const isLossOrAccent = m.isAccent;
                const PillIcon = idx === 0 ? GoalIcon : (idx === 1 ? Award : Sparkles);
                return (
                  <View
                    key={idx}
                    style={[
                      styles.metricCard,
                      isLossOrAccent && [
                        styles.metricCardLoss,
                        { backgroundColor: activeGoal.bg, borderColor: activeGoal.cardBorder },
                      ],
                    ]}
                  >
                    {!isLossOrAccent && (
                      <PillIcon size={16} color={idx === 0 ? activeGoal.iconColor : '#2563EB'} />
                    )}
                    <Text
                      style={[
                        styles.metricVal,
                        isLossOrAccent && [styles.metricLossVal, { color: activeGoal.accentColor }],
                      ]}
                    >
                      {m.value}
                    </Text>
                    <Text
                      style={[
                        styles.metricLabel,
                        isLossOrAccent && [styles.metricLossLabel, { color: activeGoal.accentColor }],
                      ]}
                    >
                      {m.label}
                    </Text>
                    {m.sub ? (
                      <Text style={styles.metricSubText}>{m.sub}</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>

            {/* Clinical Body Composition Metrics Card */}
            <View style={styles.clinicalMetricsCard}>
              <View style={styles.clinicalHeaderRow}>
                <Scale size={16} color="#234733" />
                <Text style={styles.clinicalTitle}>Clinical Body Composition</Text>
                <View style={styles.clinicalBadge}>
                  <Text style={styles.clinicalBadgeText}>Verified</Text>
                </View>
              </View>

              <View style={styles.clinicalGrid}>
                <View style={styles.clinicalItem}>
                  <Text style={styles.clinicalLabel}>Starting Weight</Text>
                  <Text style={styles.clinicalVal}>{startWeight} kg</Text>
                  <Text style={styles.clinicalSub}>Day 1 Baseline</Text>
                </View>

                <View style={styles.clinicalItem}>
                  <Text style={styles.clinicalLabel}>Current Weight</Text>
                  <Text style={[styles.clinicalVal, { color: '#234733' }]}>{currentWeight} kg</Text>
                  <Text style={[styles.clinicalSub, { color: '#234733', fontWeight: '700' }]}>{lossLabel}</Text>
                </View>

                <View style={styles.clinicalItem}>
                  <Text style={styles.clinicalLabel}>Goal Target</Text>
                  <Text style={styles.clinicalVal}>{goalWeight} kg</Text>
                  <Text style={styles.clinicalSub}>Planned Target</Text>
                </View>

                <View style={styles.clinicalItem}>
                  <Text style={styles.clinicalLabel}>BMI Index</Text>
                  <Text style={styles.clinicalVal}>{user.bmi || '24.2'}</Text>
                  <Text style={styles.clinicalSub}>Normal Range</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.analyticsButton}
                onPress={() => navigateTo('Screen13Analytics')}
                activeOpacity={0.8}
              >
                <Text style={styles.analyticsButtonText}>View Full Analytics & Weight Trends</Text>
                <ArrowRight size={14} color="#234733" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* =========================================================================
            TAB MODULE 4: MY PLAN & PERKS
           ========================================================================= */}
        {activeTab === 'plan' && (
          <View style={styles.tabContentFade}>
            {/* Active Membership Banner Card */}
            <View style={styles.membershipCard}>
              <View style={styles.membershipTopRow}>
                <View style={styles.membershipIconWrap}>
                  <ShieldCheck size={20} color="#234733" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.membershipLabel}>ACTIVE MEMBERSHIP</Text>
                  <Text style={styles.membershipPlanName}>{user.membership_plan || '3 Months Plan (Active)'}</Text>
                </View>
                <View style={styles.membershipBadgeActive}>
                  <Text style={styles.membershipBadgeActiveText}>Active</Text>
                </View>
              </View>

              <View style={styles.membershipDivider} />

              <View style={styles.membershipDetailsRow}>
                <View style={styles.membershipCol}>
                  <Text style={styles.membershipColLabel}>Days Remaining</Text>
                  <Text style={styles.membershipColVal}>{user.membership_days_left || 85} Days</Text>
                </View>
                <View style={styles.membershipCol}>
                  <Text style={styles.membershipColLabel}>Customer ID</Text>
                  <Text style={styles.membershipColVal}>{user.customer_id || 'WWC-2026-0001'}</Text>
                </View>
                <View style={styles.membershipCol}>
                  <Text style={styles.membershipColLabel}>Assigned Coach</Text>
                  <Text style={styles.membershipColVal}>Priya Sharma</Text>
                </View>
              </View>
            </View>

            {/* 25-Day Startup Kit Order Tracker */}
            <View style={styles.kitCard}>
              <View style={styles.kitHeaderRow}>
                <Gift size={16} color="#E06A2E" />
                <Text style={styles.kitTitle}>25-Day Healthy Breakfast Kit</Text>
                <View style={styles.kitStatusBadge}>
                  <Text style={styles.kitStatusBadgeText}>Dispatched</Text>
                </View>
              </View>
              <Text style={styles.kitSubtitle}>
                Essential nutritional breakfast kit & customized supplements for your 25-day cycle.
              </Text>
              <View style={styles.kitAddressRow}>
                <Clock size={12} color="#64748B" />
                <Text style={styles.kitAddressText}>Expected delivery: 2-3 business days</Text>
              </View>
            </View>

            {/* Quick Links Header */}
            <Text style={[styles.sectionTitle, { marginTop: 14, marginBottom: 10 }]}>
              Wellness Quick Links
            </Text>

            <View style={styles.quickGrid}>
              {quickLinks.map((q, idx) => {
                const Icon = q.icon;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={styles.quickCard}
                    onPress={() => navigateTo(q.screen as any)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.quickIconCircle, { backgroundColor: q.bg }]}>
                      <Icon size={20} color={q.color} />
                    </View>
                    <Text style={styles.quickTitle}>{q.title}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
    width: '100%',
    alignSelf: 'center',
  },
  stickyTopHeader: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6E3DA',
    zIndex: 100,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 6,
    width: '100%',
    alignSelf: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  homeLogoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C2B22',
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : 'serif',
  },
  brandSub: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C2B22',
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : 'serif',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  logoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  bellBadge: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#EF4444',
  },

  // Segmented Tab Interface Bar
  segmentedTabBar: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F2',
    borderRadius: 12,
    padding: 3,
    marginTop: 6,
    marginBottom: 4,
  },
  segmentedTabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 9,
    gap: 5,
  },
  segmentedTabItemActive: {
    backgroundColor: '#234733',
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentedTabLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
  },
  segmentedTabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  tabContentFade: {
    marginTop: 4,
  },

  // Greetings
  greetingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 12,
    shadowColor: '#193626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  userAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: '#EBF2EA',
  },
  greetingTextCol: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  greetingTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#173A24',
  },
  userTag: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  userTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  greetingSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },

  // Programme
  programmeCard: {
    backgroundColor: '#EBF2EA',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D4EAD4',
  },
  programmeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  calBadge: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calNum: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  progLabel: {
    fontSize: 11,
    color: '#234733',
    fontWeight: '700',
  },
  progDay: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#173A24',
  },
  progPct: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#C7E8CE',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },

  // Focus Card
  focusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  focusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  focusIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusPillarLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  focusPillarTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#173A24',
  },
  activeGoalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeGoalBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#234733',
  },
  focusDescription: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
    marginTop: 10,
  },
  focusDivider: {
    height: 1,
    backgroundColor: '#F1F5F2',
    marginVertical: 12,
  },
  focusActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  focusActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#F1F5F2',
  },
  focusActionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#234733',
  },
  focusActionBtnPrimary: {
    backgroundColor: '#234733',
  },
  focusActionBtnPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Habits Tab
  habitsSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 10,
  },
  habitsSummaryLeft: {
    flex: 1,
  },
  habitsSummaryTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#173A24',
  },
  habitsSummarySubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  habitsCompletionPill: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CCE6D0',
  },
  habitsCompletionText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#234733',
  },
  habitItemsList: {
    gap: 8,
  },
  habitItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  habitIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitItemCenter: {
    flex: 1,
  },
  habitItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#173A24',
  },
  habitItemStatus: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  habitStatusChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  habitStatusChipText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  fullChecklistLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EBF2EA',
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#CCE6D0',
  },
  fullChecklistLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#234733',
  },

  // Metrics Tab
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    gap: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
  },
  scoreCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EBF2EA',
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNum: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  scoreInfo: {
    flex: 1,
  },
  scoreTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scoreTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#173A24',
  },
  scoreDesc: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  metricCardLoss: {
    backgroundColor: '#FFF4ED',
    borderColor: '#FEE8DC',
  },
  metricVal: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#173A24',
    marginTop: 3,
  },
  metricLabel: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  metricLossVal: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#E06A2E',
    marginTop: 3,
  },
  metricLossLabel: {
    fontSize: 10.5,
    color: '#E06A2E',
    fontWeight: '600',
    marginTop: 1,
  },
  metricSubText: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 1,
    textAlign: 'center',
  },

  // Clinical Metrics
  clinicalMetricsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 10,
  },
  clinicalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  clinicalTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#173A24',
    flex: 1,
  },
  clinicalBadge: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  clinicalBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#234733',
  },
  clinicalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  clinicalItem: {
    width: '48%',
    backgroundColor: '#F8FAF8',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EAF0EA',
  },
  clinicalLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  clinicalVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#173A24',
    marginVertical: 2,
  },
  clinicalSub: {
    fontSize: 9.5,
    color: '#94A3B8',
  },
  analyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EBF2EA',
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 12,
  },
  analyticsButtonText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#234733',
  },

  // Plan & Perks Tab
  membershipCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 10,
  },
  membershipTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  membershipIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  membershipLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  membershipPlanName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#173A24',
  },
  membershipBadgeActive: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  membershipBadgeActiveText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#234733',
  },
  membershipDivider: {
    height: 1,
    backgroundColor: '#F1F5F2',
    marginVertical: 12,
  },
  membershipDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  membershipCol: {
    alignItems: 'flex-start',
  },
  membershipColLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  membershipColVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#173A24',
    marginTop: 2,
  },

  kitCard: {
    backgroundColor: '#FFF8F4',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FEE8DC',
    marginBottom: 10,
  },
  kitHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  kitTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#173A24',
    flex: 1,
  },
  kitStatusBadge: {
    backgroundColor: '#FFE8DB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  kitStatusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#E06A2E',
  },
  kitSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
  },
  kitAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  kitAddressText: {
    fontSize: 10.5,
    color: '#94A3B8',
    fontWeight: '600',
  },

  evidenceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EAF5EC',
    borderWidth: 1,
    borderColor: '#CCE6D0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 0,
  },
  evidenceBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  evidenceCameraIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  evidenceBarTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#173A24',
    flex: 1,
  },
  evidenceBarAction: {
    fontSize: 11,
    fontWeight: '700',
    color: '#234733',
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#173A24',
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  quickCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
  },
  quickIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#173A24',
  },
});
