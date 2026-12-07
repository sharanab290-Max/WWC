import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import {
  Utensils, Coffee, Droplet, Activity, Footprints, Apple, Scale, Plus, Check, ChevronRight,
  Calendar, Camera, ShieldCheck, CheckCircle, Zap, HeartPulse, Dumbbell, Flower2, Moon, Brain, Info
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';
import { WELLNESS_GOALS_DATA, getGoalData } from '../data/wellnessGoalsData';

export const Screen10DailyChecklist = () => {
  const {
    navigateTo,
    checklistData,
    toggleChecklistItem,
    openModal,
    verificationsData,
    userGoals,
    activeGoalId,
    setActiveGoalId,
    goalActivityDoneMap,
    toggleGoalActivity,
  } = useApp();

  // Customer's wellness goal submitted during registration (retained from profile)
  const activeGoal = getGoalData(activeGoalId || (userGoals && userGoals[0]) || 'goal_weight');
  const currentFocusGoal = activeGoal;

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__dailyChecklistControls = {
        getActiveGoal: () => activeGoal,
      };
    }
  }, [activeGoal]);

  const resolvePhotoSource = (url: string) => {
    if (!url) return images.foodOats;
    if (typeof url === 'number') return url;
    if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
      return { uri: url };
    }
    if (url.includes('shake_verify')) return images.shakeVerify;
    if (url.includes('water_verify')) return images.waterVerify;
    if (url.includes('exercise_verify')) return images.exerciseVerify;
    if (url.includes('steps_verify')) return images.stepsVerify;
    if (url.includes('snack_verify')) return images.snackVerify;
    if (url.includes('food_oats_bowl')) return images.foodOats;
    if (url.includes('rec_dinner_bowl')) return images.recDinnerBowl;
    return { uri: `http://localhost:8000${url}` };
  };

  const renderCategoryEvidence = (category: string) => {
    const items = (verificationsData?.by_category && verificationsData.by_category[category]) || [];

    return (
      <View style={styles.evidenceRow}>
        {items.length > 0 ? (
          <View style={styles.foodThumbRow}>
            {items.slice(0, 3).map((item: any, idx: number) => {
              const isApproved = item.status === 'approved';
              const isPending = item.status === 'pending';
              return (
                <View key={idx} style={styles.thumbWrapper}>
                  <Image source={resolvePhotoSource(item.photo_url)} style={styles.foodMini} />
                  <View
                    style={[
                      styles.miniStatusDot,
                      isApproved ? styles.dotApproved : isPending ? styles.dotPending : styles.dotRejected,
                    ]}
                  />
                </View>
              );
            })}
            <View style={styles.verifyTag}>
              <Text style={styles.verifyTagText}>
                {items[0].status === 'approved' ? '✓ Verified' : '⏳ Pending'}
              </Text>
            </View>
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.verifyPillBtn}
          onPress={() => openModal('PhotoVerification', { category })}
          activeOpacity={0.75}
        >
          <Camera size={11} color="#234733" strokeWidth={2.4} />
          <Text style={styles.verifyPillText}>
            {items.length > 0 ? '+ Photo' : 'Verify'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title={`${activeGoal.name} Checklist`}
        showBack={true}
        onBack={() => navigateTo('Screen16HomeDashboard')}
        showBell={true}
      />

      <View style={styles.container}>
        {/* Day Milestone Badge */}
        <View style={styles.badgeRow}>
          <View style={styles.dayBadge}>
            <Calendar size={14} color={colors.primary} />
            <Text style={styles.dayBadgeText}>Day {checklistData.day_number} of {checklistData.total_days} • {activeGoal.name}</Text>
          </View>
        </View>

        {/* Daily Goal Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreNumber}>{checklistData.score}%</Text>
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressTitle}>Daily Goal Progress</Text>
            <Text style={styles.progressSubtitle}>
              {checklistData.completed_items} of {checklistData.total_items} completed
            </Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${checklistData.score}%` }]} />
            </View>
          </View>
        </View>

        {/* Photo Verification Banner */}
        <TouchableOpacity
          style={styles.verificationBanner}
          onPress={() => openModal('PhotoVerification', { category: 'meals' })}
          activeOpacity={0.8}
        >
          <View style={styles.verifBannerLeft}>
            <View style={styles.cameraIconBadge}>
              <Camera size={16} color="#FFFFFF" strokeWidth={2.4} />
            </View>
            <View>
              <Text style={styles.verifBannerTitle}>Photo Verification Evidence</Text>
              <Text style={styles.verifBannerSub}>
                {verificationsData?.approved_count || 0} Approved • {verificationsData?.pending_count || 0} Pending Review
              </Text>
            </View>
          </View>
          <View style={styles.verifBannerAction}>
            <Text style={styles.verifBannerActionText}>Review Proofs</Text>
            <ChevronRight size={14} color="#234733" strokeWidth={2.4} />
          </View>
        </TouchableOpacity>

        {/* Section Title for Core Nutrition Habits */}
        <View style={styles.coreHabitsHeaderRow}>
          <Text style={styles.coreHabitsHeading}>
            {currentFocusGoal.id === 'goal_weight' ? 'Core Weight Loss & Nutrition Habits' : 'Foundational Daily Support'}
          </Text>
          <Text style={styles.coreHabitsSub}>
            {currentFocusGoal.id === 'goal_weight'
              ? 'Foundational 25-day weight management routine'
              : `Foundational hydration, nutrition & movement supporting ${currentFocusGoal.name}`}
          </Text>
        </View>

        {/* Habit Checklist Rows */}
        <View style={styles.list}>
          {/* 1. Meals */}
          <View style={styles.itemCard}>
            <TouchableOpacity
              style={styles.itemLeft}
              onPress={() => openModal('PhotoVerification', { category: 'meals' })}
              activeOpacity={0.75}
            >
              <View style={[styles.iconBox, { backgroundColor: '#FFF4ED' }]}>
                <Utensils size={20} color="#E06A2E" />
              </View>
              <View style={styles.itemMetaCol}>
                <Text style={styles.itemTitle}>
                  Meals ({checklistData.meals.completed} / {checklistData.meals.target})
                </Text>
                {renderCategoryEvidence('meals')}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.checkBtn, checklistData.meals.done && styles.checkBtnDone]}
              onPress={() => toggleChecklistItem('meals')}
              activeOpacity={0.7}
            >
              {checklistData.meals.done && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </TouchableOpacity>
          </View>

          {/* 2. Shake / Drink - Only for Weight Loss */}
          {currentFocusGoal.id === 'goal_weight' && (
            <View style={styles.itemCard}>
              <TouchableOpacity
                style={styles.itemLeft}
                onPress={() => openModal('PhotoVerification', { category: 'shake' })}
                activeOpacity={0.75}
              >
                <View style={[styles.iconBox, { backgroundColor: '#FFFBEA' }]}>
                  <Coffee size={20} color="#DF7836" />
                </View>
                <View style={styles.itemMetaCol}>
                  <Text style={styles.itemTitle}>
                    Shake / Drink ({checklistData.shake.completed} / {checklistData.shake.target})
                  </Text>
                  <Text style={styles.itemMeta}>Nutritional wellness shake</Text>
                  {renderCategoryEvidence('shake')}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.checkBtn, checklistData.shake.done && styles.checkBtnDone]}
                onPress={() => toggleChecklistItem('shake')}
                activeOpacity={0.7}
              >
                {checklistData.shake.done && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
              </TouchableOpacity>
            </View>
          )}

          {/* 3. Water Intake */}
          <View style={styles.itemCard}>
            <TouchableOpacity
              style={styles.itemLeft}
              onPress={() => openModal('PhotoVerification', { category: 'water' })}
              activeOpacity={0.75}
            >
              <View style={[styles.iconBox, { backgroundColor: '#EEF7FF' }]}>
                <Droplet size={20} color="#2563EB" />
              </View>
              <View style={styles.itemMetaCol}>
                <Text style={styles.itemTitle}>
                  Water Intake ({checklistData.water.current} L)
                </Text>
                <Text style={styles.itemMeta}>{checklistData.water.current} / {checklistData.water.target} L</Text>
                <View style={styles.miniBar}>
                  <View style={[styles.miniBarFill, { width: `${Math.min(100, (checklistData.water.current / checklistData.water.target) * 100)}%` }]} />
                </View>
                {renderCategoryEvidence('water')}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.checkBtn, checklistData.water.done && styles.checkBtnDone]}
              onPress={() => toggleChecklistItem('water')}
              activeOpacity={0.7}
            >
              {checklistData.water.done && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </TouchableOpacity>
          </View>

          {/* 4. Physical Exercise */}
          <View style={styles.itemCard}>
            <TouchableOpacity
              style={styles.itemLeft}
              onPress={() => openModal('PhotoVerification', { category: 'exercise' })}
              activeOpacity={0.75}
            >
              <View style={[styles.iconBox, { backgroundColor: '#EBF2EA' }]}>
                <Activity size={20} color={colors.primary} />
              </View>
              <View style={styles.itemMetaCol}>
                <Text style={styles.itemTitle}>Physical Exercise</Text>
                <Text style={styles.itemMeta}>{checklistData.exercise.current} / {checklistData.exercise.target} min</Text>
                <View style={styles.miniBar}>
                  <View style={[styles.miniBarFill, { width: `${Math.min(100, (checklistData.exercise.current / checklistData.exercise.target) * 100)}%` }]} />
                </View>
                {renderCategoryEvidence('exercise')}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.checkBtn, checklistData.exercise.done && styles.checkBtnDone]}
              onPress={() => toggleChecklistItem('exercise')}
              activeOpacity={0.7}
            >
              {checklistData.exercise.done && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </TouchableOpacity>
          </View>

          {/* 5. Steps */}
          <View style={styles.itemCard}>
            <TouchableOpacity
              style={styles.itemLeft}
              onPress={() => openModal('PhotoVerification', { category: 'steps' })}
              activeOpacity={0.75}
            >
              <View style={[styles.iconBox, { backgroundColor: '#FFF0EB' }]}>
                <Footprints size={20} color="#E11D48" />
              </View>
              <View style={styles.itemMetaCol}>
                <Text style={styles.itemTitle}>Steps</Text>
                <Text style={styles.itemMeta}>{checklistData.steps.current.toLocaleString()} / {checklistData.steps.target.toLocaleString()}</Text>
                <View style={styles.miniBar}>
                  <View style={[styles.miniBarFill, { width: `${Math.min(100, (checklistData.steps.current / checklistData.steps.target) * 100)}%` }]} />
                </View>
                {renderCategoryEvidence('steps')}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.checkBtn, checklistData.steps.done && styles.checkBtnDone]}
              onPress={() => toggleChecklistItem('steps')}
              activeOpacity={0.7}
            >
              {checklistData.steps.done && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </TouchableOpacity>
          </View>

          {/* 6. Healthy Snacks */}
          <View style={styles.itemCard}>
            <TouchableOpacity
              style={styles.itemLeft}
              onPress={() => openModal('PhotoVerification', { category: 'snacks' })}
              activeOpacity={0.75}
            >
              <View style={[styles.iconBox, { backgroundColor: '#FFF4ED' }]}>
                <Apple size={20} color="#EA580C" />
              </View>
              <View style={styles.itemMetaCol}>
                <Text style={styles.itemTitle}>Healthy Snacks (1 / 1)</Text>
                <Text style={styles.itemMeta}>Nuts, seeds & fresh fruit</Text>
                {renderCategoryEvidence('snacks')}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.checkBtn, checklistData.snacks.done && styles.checkBtnDone]}
              onPress={() => toggleChecklistItem('snacks')}
              activeOpacity={0.7}
            >
              {checklistData.snacks.done && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
            </TouchableOpacity>
          </View>

          {/* 7. Weight Daily - Only for Weight Loss */}
          {currentFocusGoal.id === 'goal_weight' && (
            <TouchableOpacity
              style={styles.itemCard}
              onPress={() => navigateTo('Screen13Analytics')}
              activeOpacity={0.8}
            >
              <View style={styles.itemLeft}>
                <View style={[styles.iconBox, { backgroundColor: '#FFFBEA' }]}>
                  <Scale size={20} color="#DF7836" />
                </View>
                <View>
                  <Text style={styles.itemTitle}>Weight (Daily)</Text>
                  <Text style={styles.itemMeta}>Logged: 82.5 kg</Text>
                </View>
              </View>
              <View style={styles.weightBadge}>
                <Text style={styles.weightText}>{checklistData.weight.current} kg</Text>
                <ChevronRight size={16} color={colors.secondaryText} />
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Proceed to Main Dashboard Button */}
        <TouchableOpacity
          style={styles.goToDashboardBtn}
          onPress={() => navigateTo('Screen16HomeDashboard')}
          testID="btn-go-to-dashboard"
          activeOpacity={0.85}
        >
          <Text style={styles.goToDashboardBtnText}>Proceed to Main Dashboard</Text>
          <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>

        {/* Log Activity Button */}
        <TouchableOpacity
          style={styles.logBtn}
          onPress={() => openModal('LogActivity')}
          activeOpacity={0.85}
        >
          <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          <Text style={styles.logBtnText}>Log Activity</Text>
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
  badgeRow: {
    marginBottom: 12,
  },
  dayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  dayBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 12,
    gap: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  scoreCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4FAF4',
  },
  scoreNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  progressInfo: {
    flex: 1,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  progressSubtitle: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5EFE5',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  verificationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EAF5EC',
    borderWidth: 1,
    borderColor: '#CCE6D0',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  verifBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cameraIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#173A24',
  },
  verifBannerSub: {
    fontSize: 11,
    color: '#234733',
    fontWeight: '600',
    marginTop: 1,
  },
  verifBannerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  verifBannerActionText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#234733',
  },
  list: {
    gap: 12,
    marginBottom: 20,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E8EFE8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    paddingRight: 6,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemMetaCol: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.text,
  },
  itemMeta: {
    fontSize: 11,
    color: colors.secondaryText,
    marginTop: 2,
  },
  evidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  verifyPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#CCE6D0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  verifyPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#234733',
  },
  foodThumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  thumbWrapper: {
    position: 'relative',
  },
  foodMini: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EAF5EC',
  },
  miniStatusDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  dotApproved: {
    backgroundColor: '#234733',
  },
  dotPending: {
    backgroundColor: '#F59E0B',
  },
  dotRejected: {
    backgroundColor: '#DC2626',
  },
  verifyTag: {
    backgroundColor: '#F1F6F1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 2,
  },
  verifyTagText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#234733',
  },
  foodPlaceholder: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F1F5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBar: {
    width: '75%',
    maxWidth: 160,
    height: 4,
    backgroundColor: '#E5EFE5',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  miniBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  itemRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  cameraQuickBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EAF5EC',
    borderWidth: 1,
    borderColor: '#CCE6D0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#C5D8C5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  weightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  weightText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  goToDashboardBtn: {
    backgroundColor: '#1C2B22',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 30,
    gap: 8,
    marginBottom: 10,
    shadowColor: '#1C2B22',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  goToDashboardBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  logBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  logBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  coreHabitsHeaderRow: {
    marginTop: 8,
    marginBottom: 10,
  },
  coreHabitsHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  coreHabitsSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
});

