import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import {
  Scale, Sparkles, Zap, HeartPulse, Flower2, Brain, ArrowRight, Check,
  ChevronLeft, Info, Droplets, Activity, Moon, Sun, Apple, ShieldCheck,
  TrendingDown, TrendingUp, MinusCircle, Dumbbell, Flame, AlertCircle
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

// -------------------------------------------------------------
// Category & Subcategory Catalog Definitions
// -------------------------------------------------------------
export interface SubcategoryOption {
  id: string;
  title: string;
  subtitle: string;
  icon?: any;
}

export interface CategoryDef {
  id: string;
  title: string;
  shortTitle: string;
  icon: any;
  bg: string;
  iconColor: string;
  subcategories: SubcategoryOption[];
}

export const CATEGORIES_CATALOG: CategoryDef[] = [
  {
    id: 'goal_weight',
    title: 'Weight\nManagement',
    shortTitle: 'Weight Management',
    icon: Scale,
    bg: '#EBF2EA',
    iconColor: '#234733',
    subcategories: [
      { id: 'sub_weight_loss', title: 'Weight Loss', subtitle: 'Burn excess body fat & slim waistline', icon: TrendingDown },
      { id: 'sub_weight_gain', title: 'Weight Gain', subtitle: 'Healthy mass gain with nutrient surplus', icon: TrendingUp },
      { id: 'sub_weight_maintain', title: 'Weight Maintenance', subtitle: 'Maintain ideal weight & steady metabolism', icon: MinusCircle },
      { id: 'sub_muscle_gain', title: 'Muscle Gain', subtitle: 'Build lean muscle mass & tone physique', icon: Dumbbell },
      { id: 'sub_fat_loss', title: 'Fat Loss', subtitle: 'Target stubborn visceral & body fat', icon: Flame },
    ],
  },
  {
    id: 'goal_skin',
    title: 'Skin\nHealth',
    shortTitle: 'Skin Health',
    icon: Sparkles,
    bg: '#FFF4ED',
    iconColor: '#E06A2E',
    subcategories: [
      { id: 'sub_skin_deep_cleanse', title: 'Deep Cleansing and Skin Rejuvenation', subtitle: 'Unclog pores, stimulate cell turnover & renew glow' },
      { id: 'sub_skin_smooth_lines', title: 'Smooth Fine Lines', subtitle: 'Target early expression lines & skin elasticity' },
      { id: 'sub_skin_reduce_wrinkles', title: 'Reduce Wrinkles', subtitle: 'Promote natural collagen synthesis & firming' },
      { id: 'sub_skin_inner_nutrition', title: 'Inner Nutrition', subtitle: 'Daily source nutrition for cellular radiance' },
    ],
  },
  {
    id: 'goal_energy',
    title: 'Energy &\nFitness',
    shortTitle: 'Energy & Fitness',
    icon: Zap,
    bg: '#FFFBEA',
    iconColor: '#DF7836',
    subcategories: [
      { id: 'sub_energy_tiredness', title: 'Tiredness', subtitle: 'Overcome daytime sluggishness & heavy limbs' },
      { id: 'sub_energy_fatigue', title: 'Fatigue', subtitle: 'Restore cellular mitochondrial stamina & endurance' },
      { id: 'sub_energy_low_enthusiasm', title: 'Low Energy / Low Enthusiasm', subtitle: 'Elevate mental drive, focus & daily vitality' },
    ],
  },
  {
    id: 'goal_digest',
    title: 'Digestive\nHealth',
    shortTitle: 'Digestive Health',
    icon: HeartPulse,
    bg: '#FFF0EB',
    iconColor: '#E11D48',
    subcategories: [
      { id: 'sub_digest_low_metabolism', title: 'Low Metabolism', subtitle: 'Rev up sluggish digestion & optimize absorption' },
      { id: 'sub_digest_acidity_gastric', title: 'Acidity and Gastric Problems', subtitle: 'Soothe stomach acid, reflux & balance gut pH' },
      { id: 'sub_digest_issues', title: 'Digestive Issues', subtitle: 'Relieve bloating, irregular bowels & discomfort' },
    ],
  },
  {
    id: 'goal_overall',
    title: 'Overall\nWellness',
    shortTitle: 'Overall Wellness',
    icon: Flower2,
    bg: '#F3EEFF',
    iconColor: '#7C3AED',
    subcategories: [
      { id: 'sub_overall_stress', title: 'Stress Management', subtitle: 'Nervous system regulation & stress relief' },
      { id: 'sub_overall_joint_bone', title: 'Joint and Bone Health', subtitle: 'Cartilage mobility, flexibility & bone density' },
      { id: 'sub_overall_hormonal', title: 'Hormonal Imbalance', subtitle: 'Endocrine balance, mood & metabolic harmony' },
      { id: 'sub_overall_lifestyle', title: 'Lifestyle-Related Concerns', subtitle: 'Circadian habits & chronic risk prevention' },
      { id: 'sub_overall_womens', title: "Women's Health", subtitle: 'Hormonal cycles, PCOS support & vitality' },
      { id: 'sub_overall_mens', title: "Men's Health", subtitle: 'Metabolic stamina, heart health & vigor' },
      { id: 'sub_overall_children', title: "Children's Wellness", subtitle: 'Growth nutrition, immunity & healthy habits' },
    ],
  },
  {
    id: 'goal_mental',
    title: 'Mental\nHealth',
    shortTitle: 'Mental Health',
    icon: Brain,
    bg: '#EFF6FF',
    iconColor: '#2563EB',
    subcategories: [
      { id: 'sub_mental_stress', title: 'Stress Management', subtitle: 'Calm anxious thoughts, cortisol & emotional balance' },
      { id: 'sub_mental_sleep_improve', title: 'Sleep Improvement', subtitle: 'Fall asleep faster & prevent night waking' },
      { id: 'sub_mental_deep_sleep', title: 'Deep Sleep and Comfort', subtitle: 'Restorative sleep cycles & waking refreshed' },
    ],
  },
];

// Helper to calculate BMI and Category
export const computeBmi = (weightKg: number, heightCm: number) => {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const hM = heightCm / 100;
  const bmiVal = weightKg / (hM * hM);
  let category = 'Normal';
  let color = '#234733';
  let bg = '#EBF2EA';

  if (bmiVal < 18.5) {
    category = 'Underweight';
    color = '#2563EB';
    bg = '#EFF6FF';
  } else if (bmiVal < 25.0) {
    category = 'Normal / Healthy';
    color = '#234733';
    bg = '#EBF2EA';
  } else if (bmiVal < 30.0) {
    category = 'Overweight';
    color = '#DF7836';
    bg = '#FFFBEA';
  } else {
    category = 'Obese Range';
    color = '#DC2626';
    bg = '#FEE2E2';
  }

  const minNormalWeight = 18.5 * (hM * hM);
  const maxNormalWeight = 24.9 * (hM * hM);

  return {
    value: parseFloat(bmiVal.toFixed(1)),
    category,
    color,
    bg,
    minNormalWeight: parseFloat(minNormalWeight.toFixed(1)),
    maxNormalWeight: parseFloat(maxNormalWeight.toFixed(1)),
  };
};

export const Screen05WellnessGoals = () => {
  const {
    navigateTo,
    userGoals,
    activeGoalId,
    setActiveGoalId,
    saveSelectedGoals,
    user,
    updateUserProfile,
  } = useApp();

  // Navigation steps within this screen:
  // 'CATEGORIES' -> 'SUBCATEGORIES' -> 'QUESTIONNAIRE'
  const [currentStep, setCurrentStep] = useState<'CATEGORIES' | 'SUBCATEGORIES' | 'QUESTIONNAIRE'>('CATEGORIES');

  // Currently focused main category (e.g. 'goal_weight')
  const [activeCategory, setActiveCategory] = useState<string>('goal_weight');

  // Multi-selected main categories
  const [selectedGoals, setSelectedGoals] = useState<string[]>(() => {
    return Array.isArray(userGoals) && userGoals.length > 0 ? [...userGoals] : [];
  });

  // Selected subcategories per category: Record<goalId, string[]>
  const [selectedSubcategories, setSelectedSubcategories] = useState<Record<string, string[]>>({});

  // Active subcategory being filled in Questionnaire: string
  const [activeSubcategory, setActiveSubcategory] = useState<string>('');

  // Questionnaire responses per category: Record<goalId, Record<string, any>>
  const [questionnaireData, setQuestionnaireData] = useState<Record<string, any>>({
    goal_weight: {
      weight_kg: user?.current_weight_kg ? String(user.current_weight_kg) : '',
      height_cm: user?.height_cm ? String(user.height_cm) : '',
      age: user?.age ? String(user.age) : '28',
      gender: user?.gender || 'Female',
      activity_level: 'Lightly Active',
      timeline: '3 Months',
    },
    goal_skin: {
      skin_type: 'Combination',
      main_concern: 'Uneven Tone & Hydration',
      sun_exposure: 'Moderate (1-2 hrs)',
      water_intake: '1.5 - 2.5 Liters',
      daily_fruits_veg: '2-3 servings',
      protein_collagen_source: 'Plant-based',
      hydration_source: 'Filtered Water + Herbal Teas',
      nutrition_focus: 'Antioxidant Boost',
    },
    goal_energy: {
      slump_time: 'Post-Lunch (2-4 PM)',
      exercise_freq: '1-2 days/week',
      preferred_activity: 'Brisk Walking & Yoga',
      water_cups: '2-3 Liters',
      caffeine_cups: '1-2 cups',
    },
    goal_digest: {
      discomfort_freq: 'After heavy meals',
      common_triggers: 'Spicy/Fried Foods',
      meal_regularity: 'Mostly regular timings',
      daily_fiber: 'Moderate salads & fruit',
    },
    goal_overall: {
      primary_focus: 'Preventive Health & Vitality',
      routine_consistency: 'Moderate',
      stress_level: 'Manageable',
      coaching_pref: 'Weekly check-in & Meal Plans',
    },
    goal_mental: {
      sleep_hours: '6-7 hours',
      sleep_quality_issue: 'Difficulty falling asleep',
      relaxation_routine: 'Guided meditation & Deep breathing',
      screen_before_bed: '30-60 minutes',
    },
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync selected goals when userGoals updates
  useEffect(() => {
    if (Array.isArray(userGoals) && userGoals.length > 0 && selectedGoals.length === 0) {
      setSelectedGoals(userGoals);
      setActiveCategory(userGoals[0]);
    }
  }, [userGoals]);

  // Expose test automation hooks on window
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__wellnessGoalsControls = {
        getStep: () => currentStep,
        setStep: (s: any) => setCurrentStep(s),
        getSelectedGoals: () => selectedGoals,
        setSelectedGoals,
        getActiveCategory: () => activeCategory,
        setActiveCategory,
        getSelectedSubcategories: () => selectedSubcategories,
        setSelectedSubcategories,
        getActiveSubcategory: () => activeSubcategory,
        setActiveSubcategory,
        getQuestionnaireData: () => questionnaireData,
        setQuestionnaireData,
        handleSelectCategory,
        handleSelectSubcategory,
        handleContinueFromCategories,
        handleContinueFromSubcategories,
        handleSaveQuestionnaire,
      };
    }
  }, [currentStep, activeCategory, selectedGoals, selectedSubcategories, activeSubcategory, questionnaireData]);

  // Active Category Definition
  const activeCatDef = useMemo(() => {
    return CATEGORIES_CATALOG.find((c) => c.id === activeCategory) || CATEGORIES_CATALOG[0];
  }, [activeCategory]);

  // Live BMI Calculation for Weight Management
  const currentWeightNum = parseFloat(questionnaireData.goal_weight?.weight_kg || '0');
  const currentHeightNum = parseFloat(questionnaireData.goal_weight?.height_cm || '0');
  const bmiInfo = useMemo(() => {
    return computeBmi(currentWeightNum, currentHeightNum);
  }, [currentWeightNum, currentHeightNum]);

  // -------------------------------------------------------------
  // Navigation & Action Handlers
  // -------------------------------------------------------------

  // Step 1: When user clicks a category card (Toggle selection on/off)
  const handleToggleCategory = (catId: string) => {
    setErrorMsg('');
    setActiveCategory(catId);
    setSelectedGoals((prev) => {
      const isAlreadySelected = prev.includes(catId);
      if (isAlreadySelected) {
        // Deselect
        const updated = prev.filter((id) => id !== catId);
        if (activeCategory === catId) {
          setActiveCategory(updated[0] || 'goal_weight');
        }
        return updated;
      } else {
        // Select
        return [...prev, catId];
      }
    });
  };

  // Step 1: When user clicks "Subsections >" pill to directly open that category's subsections
  const handleOpenCategorySubsections = (catId: string) => {
    setErrorMsg('');
    setActiveCategory(catId);
    setSelectedGoals((prev) => (prev.includes(catId) ? prev : [...prev, catId]));
    setCurrentStep('SUBCATEGORIES');
  };

  // Legacy/compatibility: handleSelectCategory toggles category
  const handleSelectCategory = (catId: string) => {
    handleToggleCategory(catId);
  };

  // Step 1: Main category selection continue
  const handleContinueFromCategories = () => {
    if (selectedGoals.length === 0) {
      setErrorMsg('Please select at least one wellness category to continue.');
      return;
    }
    setErrorMsg('');
    const targetCat = selectedGoals.includes(activeCategory) ? activeCategory : selectedGoals[0];
    setActiveCategory(targetCat);
    setCurrentStep('SUBCATEGORIES');
  };

  // Step 2: Toggle or select subcategory
  const handleToggleSubcategory = (subId: string) => {
    setErrorMsg('');
    setSelectedSubcategories((prev) => {
      const currentList = prev[activeCategory] || [];
      const updated = currentList.includes(subId)
        ? currentList.filter((id) => id !== subId)
        : [...currentList, subId];
      return { ...prev, [activeCategory]: updated };
    });
  };

  // Step 2: Click a specific subcategory to directly open its dedicated questionnaire
  const handleSelectSubcategory = (subId: string) => {
    setErrorMsg('');
    setSelectedSubcategories((prev) => {
      const currentList = prev[activeCategory] || [];
      const updated = currentList.includes(subId) ? currentList : [...currentList, subId];
      return { ...prev, [activeCategory]: updated };
    });
    setActiveSubcategory(subId);
    setCurrentStep('QUESTIONNAIRE');
  };

  // Step 2: Continue button from subcategories
  const handleContinueFromSubcategories = () => {
    const chosen = selectedSubcategories[activeCategory] || [];
    if (chosen.length === 0) {
      setErrorMsg('Please select at least one subcategory to personalize your plan.');
      return;
    }
    setErrorMsg('');
    setActiveSubcategory(chosen[0]);
    setCurrentStep('QUESTIONNAIRE');
  };

  // Step 3: Save questionnaire responses and advance
  const handleSaveQuestionnaire = async () => {
    setErrorMsg('');
    // Validate Weight Management if active
    if (activeCategory === 'goal_weight') {
      const w = parseFloat(questionnaireData.goal_weight?.weight_kg || '0');
      const h = parseFloat(questionnaireData.goal_weight?.height_cm || '0');
      if (!w || w < 25 || w > 300) {
        setErrorMsg('Please enter a valid weight in kg (e.g. 70).');
        return;
      }
      if (!h || h < 80 || h > 250) {
        setErrorMsg('Please enter a valid height in cm (e.g. 172).');
        return;
      }
    }

    setLoading(true);
    try {
      // If weight management was filled, update user profile
      if (activeCategory === 'goal_weight') {
        const w = parseFloat(questionnaireData.goal_weight?.weight_kg || '0');
        const h = parseFloat(questionnaireData.goal_weight?.height_cm || '0');
        if (updateUserProfile) {
          await updateUserProfile({
            current_weight_kg: w,
            height_cm: h,
            bmi: bmiInfo?.value || 0,
          });
        }
      }

      // Check if there are other selected categories not yet configured
      const currentIndex = selectedGoals.indexOf(activeCategory);
      const remainingCategories = selectedGoals.filter((gid) => {
        const hasSubs = (selectedSubcategories[gid] || []).length > 0;
        return gid !== activeCategory && !hasSubs;
      });

      if (remainingCategories.length > 0) {
        // Automatically guide user to the next selected category
        const nextCat = remainingCategories[0];
        setActiveCategory(nextCat);
        setCurrentStep('SUBCATEGORIES');
      } else {
        // All selected categories configured! Save to backend & proceed to Wellness Assessment
        await saveSelectedGoals(selectedGoals, selectedSubcategories, questionnaireData);
        navigateTo('ScreenWellnessAssessment');
      }
    } catch (e) {
      console.log('Error saving questionnaire responses:', e);
      navigateTo('ScreenWellnessAssessment');
    } finally {
      setLoading(false);
    }
  };

  // Back button handler depending on current step
  const handleHeaderBack = () => {
    setErrorMsg('');
    if (currentStep === 'QUESTIONNAIRE') {
      setCurrentStep('SUBCATEGORIES');
    } else if (currentStep === 'SUBCATEGORIES') {
      setCurrentStep('CATEGORIES');
    } else {
      // From categories screen, go back to Create Account or Login
      if (!user?.membership_plan || user.membership_plan === 'No Active Plan') {
        navigateTo('Screen04CreateAccount');
      } else {
        navigateTo('Screen03Login');
      }
    }
  };

  // Questionnaire field update helper
  const updateQuestionnaireField = (category: string, field: string, value: any) => {
    setQuestionnaireData((prev) => ({
      ...prev,
      [category]: {
        ...(prev[category] || {}),
        [field]: value,
      },
    }));
  };

  return (
    <ScreenWrapper scrollable={true}>
      <Header
        title="Wellness Goals"
        subtitle="Select your primary health objective"
        showModuleTabBar={false}
        onBack={handleHeaderBack}
      />

      <View style={styles.container}>
        {/* ========================================================= */}
        {/* VIEW 1: MAIN CATEGORIES SELECTION                         */}
        {/* ========================================================= */}
        {currentStep === 'CATEGORIES' && (
          <View>
            <View style={styles.titleBox}>
              <Text style={styles.heading} testID="heading-wellness-goals">
                What brings you to Well-Being Wellness Center?
              </Text>
              <Text style={styles.subtitle}>
                Select all that apply. Tap any category to open its personalized subsections.
              </Text>
            </View>

            {errorMsg ? (
              <View style={styles.errorBanner}>
                <AlertCircle size={15} color="#DC2626" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            {/* Categories Grid */}
            <View style={styles.grid}>
              {CATEGORIES_CATALOG.map((c) => {
                const isSelected = selectedGoals.includes(c.id);
                const Icon = c.icon;
                return (
                  <TouchableOpacity
                    key={c.id}
                    testID={`goal-card-${c.id}`}
                    style={[
                      styles.card,
                      { backgroundColor: c.bg },
                      isSelected && styles.cardSelected,
                    ]}
                    onPress={() => handleToggleCategory(c.id)}
                    activeOpacity={0.8}
                  >
                    {/* Checkbox in Top-Right: Checked or Empty */}
                    <TouchableOpacity
                      testID={`goal-check-${c.id}`}
                      style={isSelected ? styles.checkBadge : styles.checkBadgeEmpty}
                      onPress={() => handleToggleCategory(c.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      activeOpacity={0.7}
                    >
                      {isSelected ? (
                        <Check size={12} color="#FFFFFF" strokeWidth={3} />
                      ) : null}
                    </TouchableOpacity>

                    <View style={styles.iconCircle}>
                      <Icon size={24} color={c.iconColor} />
                    </View>

                    <Text style={[styles.cardTitle, isSelected && styles.cardTitleSelected]}>
                      {c.title}
                    </Text>

                    {/* Dedicated Subsections Touchable Pill */}
                    <TouchableOpacity
                      testID={`goal-subsections-btn-${c.id}`}
                      style={[styles.subPillBtn, isSelected && styles.subPillBtnActive]}
                      onPress={() => handleOpenCategorySubsections(c.id)}
                      activeOpacity={0.75}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Text style={[styles.subPillText, isSelected && styles.subPillTextActive]}>
                        {c.subcategories.length} Subsections &gt;
                      </Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Notice banner */}
            <TouchableOpacity
              style={styles.infoNoticeCard}
              onPress={() => {
                if (selectedGoals.length > 0) {
                  handleContinueFromCategories();
                }
              }}
              activeOpacity={0.9}
            >
              <Sparkles size={16} color="#234733" />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoNoticeTitle}>Personalized Category Journeys</Text>
                <Text style={styles.infoNoticeSub}>
                  Each category opens dedicated questions and tailored metrics. Weight & height are only asked for Weight Management.
                </Text>
              </View>
            </TouchableOpacity>

            {/* Continue Button */}
            <TouchableOpacity
              style={styles.continueBtn}
              onPress={handleContinueFromCategories}
              testID="btn-continue-goals"
              activeOpacity={0.85}
            >
              <Text style={styles.continueBtnText}>
                {selectedGoals.length > 0
                  ? `Continue with ${selectedGoals.length} Selected Goal${selectedGoals.length > 1 ? 's' : ''}`
                  : 'Continue'}
              </Text>
              <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: DEDICATED SUBCATEGORIES FOR ACTIVE CATEGORY       */}
        {/* ========================================================= */}
        {currentStep === 'SUBCATEGORIES' && (
          <View>
            {/* Category Breadcrumb / Selector if multiple chosen */}
            {selectedGoals.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryPillsScroll}>
                {selectedGoals.map((gid) => {
                  const cat = CATEGORIES_CATALOG.find((c) => c.id === gid);
                  if (!cat) return null;
                  const isActive = gid === activeCategory;
                  return (
                    <TouchableOpacity
                      key={gid}
                      style={[styles.categoryPill, isActive && styles.categoryPillActive]}
                      onPress={() => setActiveCategory(gid)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.categoryPillText, isActive && styles.categoryPillTextActive]}>
                        {cat.shortTitle}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {/* Active Category Header Banner */}
            <View style={[styles.activeCategoryHeader, { backgroundColor: activeCatDef.bg }]}>
              <View style={[styles.activeCatIconWrap, { backgroundColor: '#FFFFFF' }]}>
                <activeCatDef.icon size={22} color={activeCatDef.iconColor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.activeCatBadgeText}>WELLNESS CATEGORY</Text>
                <Text style={styles.activeCatTitleText}>{activeCatDef.shortTitle}</Text>
              </View>
            </View>

            <View style={styles.subTitleBox}>
              <Text style={styles.subHeading}>Choose Your Specific Focus Area</Text>
              <Text style={styles.subSubtitle}>
                Select the subsections that apply to your personalized journey.
              </Text>
            </View>

            {errorMsg ? (
              <View style={styles.errorBanner}>
                <AlertCircle size={15} color="#DC2626" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            {/* Subcategories List */}
            <View style={styles.subcategoriesList}>
              {activeCatDef.subcategories.map((sub) => {
                const chosenSubs = selectedSubcategories[activeCategory] || [];
                const isSelected = chosenSubs.includes(sub.id);
                const SubIcon = sub.icon || Check;
                return (
                  <TouchableOpacity
                    key={sub.id}
                    testID={`subcategory-item-${sub.id}`}
                    style={[styles.subCard, isSelected && styles.subCardSelected]}
                    onPress={() => handleToggleSubcategory(sub.id)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.subCardIconCircle, isSelected && styles.subCardIconCircleSelected]}>
                      <SubIcon size={18} color={isSelected ? '#FFFFFF' : activeCatDef.iconColor} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={[styles.subCardTitle, isSelected && styles.subCardTitleSelected]}>
                        {sub.title}
                      </Text>
                      <Text style={styles.subCardSubtitle}>{sub.subtitle}</Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.checkboxRound, isSelected && styles.checkboxRoundActive]}
                      onPress={() => handleToggleSubcategory(sub.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Continue to questionnaire button */}
            <TouchableOpacity
              style={styles.continueBtn}
              onPress={handleContinueFromSubcategories}
              testID="btn-continue-subcategories"
              activeOpacity={0.85}
            >
              <Text style={styles.continueBtnText}>
                Continue to Personalized Questions
              </Text>
              <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        )}

        {/* ========================================================= */}
        {/* VIEW 3: DEDICATED PERSONALIZED QUESTIONNAIRE              */}
        {/* ========================================================= */}
        {currentStep === 'QUESTIONNAIRE' && (
          <View>
            {/* Header chip */}
            <View style={styles.questionnaireHeaderBadge}>
              <View style={[styles.microIconCircle, { backgroundColor: activeCatDef.bg }]}>
                <activeCatDef.icon size={14} color={activeCatDef.iconColor} />
              </View>
              <Text style={styles.questionnaireCategoryLabel}>
                {activeCatDef.shortTitle} &gt;{' '}
                {activeCatDef.subcategories.find((s) => s.id === activeSubcategory)?.title || 'Personalized Details'}
              </Text>
            </View>

            <View style={styles.subTitleBox}>
              <Text style={styles.subHeading}>
                Personalized Assessment: {activeCatDef.shortTitle}
              </Text>
              <Text style={styles.subSubtitle}>
                Questions customized specifically for your selected goal.
              </Text>
            </View>

            {errorMsg ? (
              <View style={styles.errorBanner}>
                <AlertCircle size={15} color="#DC2626" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            {/* ----------------------------------------------------- */}
            {/* CATEGORY A: WEIGHT MANAGEMENT QUESTIONNAIRE            */}
            {/* ----------------------------------------------------- */}
            {activeCategory === 'goal_weight' && (
              <View style={styles.formContainer}>
                {/* Weight & Height Inputs */}
                <View style={styles.twoColRow}>
                  {/* Current Weight (kg) */}
                  <View style={styles.inputCol}>
                    <Text style={styles.inputLabel}>Current Weight</Text>
                    <View style={styles.inputBox}>
                      <TextInput
                        style={styles.textInput}
                        testID="input-weight-kg"
                        placeholder="e.g. 74"
                        placeholderTextColor="#94A3B8"
                        keyboardType="numeric"
                        value={questionnaireData.goal_weight?.weight_kg || ''}
                        onChangeText={(txt) => updateQuestionnaireField('goal_weight', 'weight_kg', txt)}
                      />
                      <Text style={styles.inputUnit}>kg</Text>
                    </View>
                  </View>

                  {/* Height (cm) */}
                  <View style={styles.inputCol}>
                    <Text style={styles.inputLabel}>Height</Text>
                    <View style={styles.inputBox}>
                      <TextInput
                        style={styles.textInput}
                        testID="input-height-cm"
                        placeholder="e.g. 172"
                        placeholderTextColor="#94A3B8"
                        keyboardType="numeric"
                        value={questionnaireData.goal_weight?.height_cm || ''}
                        onChangeText={(txt) => updateQuestionnaireField('goal_weight', 'height_cm', txt)}
                      />
                      <Text style={styles.inputUnit}>cm</Text>
                    </View>
                  </View>
                </View>

                {/* Age & Gender */}
                <View style={styles.twoColRow}>
                  {/* Age */}
                  <View style={styles.inputCol}>
                    <Text style={styles.inputLabel}>Age</Text>
                    <View style={styles.inputBox}>
                      <TextInput
                        style={styles.textInput}
                        testID="input-weight-age"
                        placeholder="e.g. 28"
                        placeholderTextColor="#94A3B8"
                        keyboardType="numeric"
                        value={questionnaireData.goal_weight?.age || ''}
                        onChangeText={(txt) => updateQuestionnaireField('goal_weight', 'age', txt)}
                      />
                      <Text style={styles.inputUnit}>yrs</Text>
                    </View>
                  </View>

                  {/* Gender Selector */}
                  <View style={styles.inputCol}>
                    <Text style={styles.inputLabel}>Gender</Text>
                    <View style={styles.genderRow}>
                      {['Female', 'Male'].map((g) => {
                        const isG = (questionnaireData.goal_weight?.gender || 'Female') === g;
                        return (
                          <TouchableOpacity
                            key={g}
                            style={[styles.genderChip, isG && styles.genderChipActive]}
                            onPress={() => updateQuestionnaireField('goal_weight', 'gender', g)}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.genderChipText, isG && styles.genderChipTextActive]}>
                              {g}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>

                {/* Auto Calculated BMI Card */}
                {bmiInfo ? (
                  <View style={[styles.bmiCard, { backgroundColor: bmiInfo.bg, borderColor: bmiInfo.color }]} testID="card-bmi-result">
                    <View style={styles.bmiTopRow}>
                      <View>
                        <Text style={styles.bmiTitle}>BODY MASS INDEX (BMI)</Text>
                        <Text style={[styles.bmiValue, { color: bmiInfo.color }]}>
                          {bmiInfo.value} <Text style={styles.bmiUnit}>kg/m²</Text>
                        </Text>
                      </View>
                      <View style={[styles.bmiBadge, { backgroundColor: bmiInfo.color }]}>
                        <Text style={styles.bmiBadgeText}>{bmiInfo.category}</Text>
                      </View>
                    </View>

                    <View style={styles.bmiAdviceRow}>
                      <ShieldCheck size={14} color={bmiInfo.color} />
                      <Text style={styles.bmiAdviceText}>
                        Healthy weight for your height: {bmiInfo.minNormalWeight} kg – {bmiInfo.maxNormalWeight} kg
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.bmiPromptCard}>
                    <Info size={16} color="#64748B" />
                    <Text style={styles.bmiPromptText}>
                      Enter height and weight to automatically compute your live Body Mass Index (BMI).
                    </Text>
                  </View>
                )}

                {/* Daily Activity Level */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Physical Activity Level</Text>
                  <View style={styles.optionsWrap}>
                    {['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'].map((act) => {
                      const isSel = questionnaireData.goal_weight?.activity_level === act;
                      return (
                        <TouchableOpacity
                          key={act}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_weight', 'activity_level', act)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {act}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Target Timeline */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Target Goal Timeline</Text>
                  <View style={styles.optionsWrap}>
                    {['1 Month Plan', '3 Months Plan', '6 Months Plan'].map((tl) => {
                      const isSel = questionnaireData.goal_weight?.timeline === tl;
                      return (
                        <TouchableOpacity
                          key={tl}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_weight', 'timeline', tl)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {tl}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {/* ----------------------------------------------------- */}
            {/* CATEGORY B: SKIN HEALTH QUESTIONNAIRE                  */}
            {/* ----------------------------------------------------- */}
            {activeCategory === 'goal_skin' && (
              <View style={styles.formContainer}>
                {/* Notice: Weight & Height NOT displayed here */}
                {/* Skin Type */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Skin Type</Text>
                  <View style={styles.optionsWrap}>
                    {['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'].map((opt) => {
                      const isSel = questionnaireData.goal_skin?.skin_type === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_skin', 'skin_type', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Main Skin Concern */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Primary Skin Concern</Text>
                  <View style={styles.optionsWrap}>
                    {[
                      'Fine Lines & Wrinkles',
                      'Dullness / Uneven Tone',
                      'Pore Cleansing & Acne',
                      'Deep Hydration Loss',
                    ].map((opt) => {
                      const isSel = questionnaireData.goal_skin?.main_concern === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_skin', 'main_concern', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Daily Sun Exposure */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Daily Sun Exposure</Text>
                  <View style={styles.optionsWrap}>
                    {['Minimal (< 30 mins)', 'Moderate (1-2 hours)', 'High (> 2 hours)'].map((opt) => {
                      const isSel = questionnaireData.goal_skin?.sun_exposure === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_skin', 'sun_exposure', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Dedicated Inner Nutrition Section */}
                <View style={styles.specialNutritionSection}>
                  <View style={styles.nutritionHeaderRow}>
                    <Apple size={18} color="#234733" />
                    <Text style={styles.nutritionHeaderTitle}>Dedicated Daily Nutrition Section</Text>
                  </View>
                  <Text style={styles.nutritionHeaderSub}>
                    Inner nutrition habits directly fuel dermal repair and collagen retention.
                  </Text>

                  {/* Daily Fruits & Veggies */}
                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.fieldHeadingSub}>Daily Fresh Fruits & Vegetables</Text>
                    <View style={styles.optionsWrap}>
                      {['0-1 servings', '2-3 servings', '4+ servings daily'].map((opt) => {
                        const isSel = questionnaireData.goal_skin?.daily_fruits_veg === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            style={[styles.choicePill, isSel && styles.choicePillActive]}
                            onPress={() => updateQuestionnaireField('goal_skin', 'daily_fruits_veg', opt)}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Daily Hydration Source */}
                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.fieldHeadingSub}>Primary Hydration Source</Text>
                    <View style={styles.optionsWrap}>
                      {['Filtered Water', 'Herbal Teas', 'Coconut Water & Electrolytes'].map((opt) => {
                        const isSel = questionnaireData.goal_skin?.hydration_source === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            style={[styles.choicePill, isSel && styles.choicePillActive]}
                            onPress={() => updateQuestionnaireField('goal_skin', 'hydration_source', opt)}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* ----------------------------------------------------- */}
            {/* CATEGORY C: ENERGY & FITNESS QUESTIONNAIRE             */}
            {/* ----------------------------------------------------- */}
            {activeCategory === 'goal_energy' && (
              <View style={styles.formContainer}>
                {/* Slump Timing */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>When do you feel lowest energy?</Text>
                  <View style={styles.optionsWrap}>
                    {['Morning Sluggishness', 'Post-Lunch (2-4 PM)', 'Late Evening (6-9 PM)', 'All Day Tiredness'].map((opt) => {
                      const isSel = questionnaireData.goal_energy?.slump_time === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_energy', 'slump_time', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Exercise Frequency */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Current Exercise Frequency</Text>
                  <View style={styles.optionsWrap}>
                    {['Rarely / None', '1-2 days / week', '3-4 days / week', 'Daily Active'].map((opt) => {
                      const isSel = questionnaireData.goal_energy?.exercise_freq === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_energy', 'exercise_freq', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Preferred Workout */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Preferred Activity for Vitality</Text>
                  <View style={styles.optionsWrap}>
                    {['Brisk Walking', 'Yoga & Stretching', 'Gym & Strength', 'Outdoor Cycling / Jogging'].map((opt) => {
                      const isSel = questionnaireData.goal_energy?.preferred_activity === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_energy', 'preferred_activity', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {/* ----------------------------------------------------- */}
            {/* CATEGORY D: DIGESTIVE HEALTH QUESTIONNAIRE             */}
            {/* ----------------------------------------------------- */}
            {activeCategory === 'goal_digest' && (
              <View style={styles.formContainer}>
                {/* Discomfort Frequency */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Frequency of Digestive Discomfort</Text>
                  <View style={styles.optionsWrap}>
                    {['Daily After Meals', 'A Few Times Weekly', 'Only with Specific Foods', 'Occasional'].map((opt) => {
                      const isSel = questionnaireData.goal_digest?.discomfort_freq === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_digest', 'discomfort_freq', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Common Triggers */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Noticeable Food Triggers</Text>
                  <View style={styles.optionsWrap}>
                    {['Spicy / Oily Foods', 'Coffee & Tea', 'Dairy Products', 'Late-Night Dinners', 'Stress'].map((opt) => {
                      const isSel = questionnaireData.goal_digest?.common_triggers === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_digest', 'common_triggers', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Meal Regularity */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Daily Meal Timing Routine</Text>
                  <View style={styles.optionsWrap}>
                    {['Fixed Timings Daily', 'Irregular Hours', 'Frequent Snacking', 'Long Gaps Between Meals'].map((opt) => {
                      const isSel = questionnaireData.goal_digest?.meal_regularity === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_digest', 'meal_regularity', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {/* ----------------------------------------------------- */}
            {/* CATEGORY E: OVERALL WELLNESS QUESTIONNAIRE             */}
            {/* ----------------------------------------------------- */}
            {activeCategory === 'goal_overall' && (
              <View style={styles.formContainer}>
                {/* Primary Focus */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Primary Wellness Focus</Text>
                  <View style={styles.optionsWrap}>
                    {[
                      'Joint & Mobility Support',
                      'Hormonal Balance',
                      'Stress & Lifestyle Harmony',
                      'Family / Children Wellness',
                    ].map((opt) => {
                      const isSel = questionnaireData.goal_overall?.primary_focus === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_overall', 'primary_focus', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Routine Consistency */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Daily Routine Consistency</Text>
                  <View style={styles.optionsWrap}>
                    {['High (Disciplined Routine)', 'Moderate (Occasional slips)', 'Needs Structure & Help'].map((opt) => {
                      const isSel = questionnaireData.goal_overall?.routine_consistency === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_overall', 'routine_consistency', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Preferred Coaching Style */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Preferred Coaching Support</Text>
                  <View style={styles.optionsWrap}>
                    {['1-on-1 Dietitian Check-in', 'Customized Meal Recipes', 'Daily Habit Tracking'].map((opt) => {
                      const isSel = questionnaireData.goal_overall?.coaching_pref === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_overall', 'coaching_pref', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {/* ----------------------------------------------------- */}
            {/* CATEGORY F: MENTAL HEALTH QUESTIONNAIRE                */}
            {/* ----------------------------------------------------- */}
            {activeCategory === 'goal_mental' && (
              <View style={styles.formContainer}>
                {/* Sleep Duration */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Average Sleep Duration</Text>
                  <View style={styles.optionsWrap}>
                    {['Under 5 hours', '5-6 hours', '7-8 hours', 'Irregular hours'].map((opt) => {
                      const isSel = questionnaireData.goal_mental?.sleep_hours === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_mental', 'sleep_hours', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Main Sleep / Stress Concern */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Main Sleep & Comfort Need</Text>
                  <View style={styles.optionsWrap}>
                    {[
                      'Difficulty Falling Asleep',
                      'Waking Up During Night',
                      'Waking Unrefreshed',
                      'Restless Mind / Overthinking',
                    ].map((opt) => {
                      const isSel = questionnaireData.goal_mental?.sleep_quality_issue === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_mental', 'sleep_quality_issue', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Evening Relaxation Routine */}
                <View style={styles.questionSection}>
                  <Text style={styles.fieldHeading}>Current Evening Relaxation Routine</Text>
                  <View style={styles.optionsWrap}>
                    {['Guided Meditation', 'Deep Breathing / Pranayama', 'Reading a Book', 'No routine currently'].map((opt) => {
                      const isSel = questionnaireData.goal_mental?.relaxation_routine === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.choicePill, isSel && styles.choicePillActive]}
                          onPress={() => updateQuestionnaireField('goal_mental', 'relaxation_routine', opt)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {/* Save & Continue Button */}
            <TouchableOpacity
              style={styles.continueBtn}
              onPress={handleSaveQuestionnaire}
              testID="btn-save-questionnaire"
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.continueBtnText}>
                {loading ? 'Saving Your Profile...' : 'Save & Continue'}
              </Text>
              <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    width: '100%',
    alignSelf: 'center',
  },
  titleBox: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C2B22',
    textAlign: 'center',
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 13,
    color: colors.secondaryText,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 18,
  },
  subTitleBox: {
    marginBottom: 16,
  },
  subHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C2B22',
    lineHeight: 26,
  },
  subSubtitle: {
    fontSize: 13,
    color: colors.secondaryText,
    marginTop: 4,
    lineHeight: 18,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  card: {
    width: '48%',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 124,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardSelected: {
    borderColor: '#234733',
    borderWidth: 2,
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  checkBadgeEmpty: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    lineHeight: 17,
  },
  cardTitleSelected: {
    color: '#1C2B22',
    fontWeight: '800',
  },
  subPillBtn: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(22,139,53,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  subPillBtnActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  subPillRow: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  subPillText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#234733',
  },
  subPillTextActive: {
    color: '#FFFFFF',
  },
  infoNoticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#CBE8CE',
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
    gap: 10,
  },
  infoNoticeTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#1C2B22',
  },
  infoNoticeSub: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2,
    lineHeight: 15,
  },
  continueBtn: {
    backgroundColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 10,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
    marginTop: 10,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  categoryPillsScroll: {
    marginBottom: 14,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryPillActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  activeCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 16,
    gap: 12,
  },
  activeCatIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  activeCatBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#234733',
    letterSpacing: 0.5,
  },
  activeCatTitleText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1C2B22',
  },
  subcategoriesList: {
    gap: 10,
    marginBottom: 20,
  },
  subCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  subCardSelected: {
    borderColor: '#234733',
    backgroundColor: '#F7F6F1',
  },
  subCardIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subCardIconCircleSelected: {
    backgroundColor: '#234733',
  },
  subCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  subCardTitleSelected: {
    color: '#1C2B22',
    fontWeight: '800',
  },
  subCardSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 15,
  },
  checkboxRound: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxRoundActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  questionnaireHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignSelf: 'flex-start',
    marginBottom: 12,
    gap: 8,
  },
  microIconCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionnaireCategoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1C2B22',
  },
  formContainer: {
    gap: 16,
    marginBottom: 20,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputCol: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '600',
  },
  inputUnit: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    marginLeft: 6,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
    height: 48,
  },
  genderChip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 14,
  },
  genderChipActive: {
    backgroundColor: '#EBF2EA',
    borderColor: '#234733',
  },
  genderChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  genderChipTextActive: {
    color: '#234733',
    fontWeight: '800',
  },
  bmiCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginTop: 4,
  },
  bmiTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bmiTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.5,
  },
  bmiValue: {
    fontSize: 26,
    fontWeight: '900',
    marginTop: 2,
  },
  bmiUnit: {
    fontSize: 13,
    fontWeight: '600',
  },
  bmiBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  bmiBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  bmiAdviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    gap: 6,
  },
  bmiAdviceText: {
    fontSize: 11.5,
    color: '#334155',
    fontWeight: '600',
    flex: 1,
  },
  bmiPromptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  bmiPromptText: {
    fontSize: 11.5,
    color: '#64748B',
    flex: 1,
  },
  questionSection: {
    gap: 8,
  },
  fieldHeading: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  fieldHeadingSub: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  optionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choicePill: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  choicePillActive: {
    backgroundColor: '#EBF2EA',
    borderColor: '#234733',
  },
  choicePillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  choicePillTextActive: {
    color: '#234733',
    fontWeight: '800',
  },
  specialNutritionSection: {
    backgroundColor: '#F4FAF5',
    borderWidth: 1.5,
    borderColor: '#CBE8CE',
    borderRadius: 16,
    padding: 14,
    marginTop: 6,
  },
  nutritionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nutritionHeaderTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1C2B22',
  },
  nutritionHeaderSub: {
    fontSize: 11,
    color: '#475569',
    marginTop: 3,
    lineHeight: 15,
  },
});
