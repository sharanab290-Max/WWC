import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, ScrollView, TextInput } from 'react-native';
import {
  ArrowRight,
  Gift,
  Scale,
  Flame,
  Users,
  Utensils,
  Calendar,
  Truck,
  CheckCircle2,
  ChevronRight,
  X,
  Clock,
  Sparkles,
  Info,
  CalendarCheck,
  Package,
  MapPin,
  Check,
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

interface BenefitItem {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: any;
  image: any;
  tag: string;
  actionLabel?: string;
  details: string[];
}

const CATEGORY_NAMES: Record<string, string> = {
  goal_weight: 'Weight Management',
  goal_skin: 'Skin Health',
  goal_energy: 'Energy & Fitness',
  goal_digest: 'Digestive Health',
  goal_overall: 'Overall Wellness',
  goal_mental: 'Mental Health',
};

export const Screen08MembershipBenefits = () => {
  const {
    navigateTo,
    programmeData,
    setProgramSchedule,
    openModal,
    user,
    updateUserProfile,
    userGoals,
    activeGoalId,
  } = useApp();

  // Program Management State (25-Day Cycle, Start Date, Delivery Date)
  const [startDate, setStartDate] = useState<string>(() => {
    return programmeData?.start_date || '2026-11-23';
  });
  const [deliveryDate, setDeliveryDate] = useState<string>(() => {
    return programmeData?.delivery_date || '2026-11-25';
  });
  const [kitReceived, setKitReceived] = useState<boolean>(() => {
    return programmeData?.kit_received !== undefined ? !!programmeData.kit_received : true;
  });

  // Place Preference state (Customer fills place freely - No suggestions, No PIN or postal code)
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [placeInput, setPlaceInput] = useState(user.place || '');
  const [placeSavedMessage, setPlaceSavedMessage] = useState('');

  const handleSavePlace = async () => {
    const trimmed = placeInput.trim();
    if (!trimmed) {
      setPlaceSavedMessage('Please enter your place.');
      return;
    }
    await updateUserProfile({ place: trimmed });
    setPlaceSavedMessage('Place preference updated successfully!');
    setTimeout(() => {
      setPlaceSavedMessage('');
      setShowPlaceModal(false);
    }, 1000);
  };

  // Modal inspection for individual benefit
  const [selectedBenefit, setSelectedBenefit] = useState<BenefitItem | null>(null);

  // Category & Goal identification
  const selectedGoalsList = useMemo(() => {
    if (userGoals && userGoals.length > 0) return userGoals;
    if (activeGoalId) return [activeGoalId];
    return ['goal_weight'];
  }, [userGoals, activeGoalId]);

  const hasWeightManagement = useMemo(() => {
    return selectedGoalsList.includes('goal_weight');
  }, [selectedGoalsList]);

  // Primary active category for food menu and journey title
  const primaryGoalId = useMemo(() => {
    if (activeGoalId && selectedGoalsList.includes(activeGoalId)) {
      return activeGoalId;
    }
    return selectedGoalsList[0] || 'goal_weight';
  }, [activeGoalId, selectedGoalsList]);

  const journeyLabel = useMemo(() => {
    if (selectedGoalsList.length > 1) {
      return selectedGoalsList
        .map((gid) => CATEGORY_NAMES[gid] || gid)
        .slice(0, 2)
        .join(' & ');
    }
    return CATEGORY_NAMES[primaryGoalId] || 'Wellness';
  }, [selectedGoalsList, primaryGoalId]);

  // Dynamic Food Menu based on selected wellness category
  const foodMenuContent = useMemo(() => {
    switch (primaryGoalId) {
      case 'goal_skin':
        return {
          title: 'Food Menu – Calorie Customization',
          subtitle: 'Personalized Daily Nutrition Plan',
          desc: 'Food menu customized according to antioxidant, hydration, and nutritional requirements across breakfast, lunch, dinner, and snacks for healthy skin radiance.',
          tag: 'Skin Nutrition Menus',
          details: [
            'Antioxidant and micronutrient-rich meal structure for radiant dermis',
            'Slot 1: Hydrating antioxidant breakfast smoothie with active inner nutrition (approx. 240 kcal)',
            'Slot 2: High-collagen booster lunch plate with fresh greens & healthy fats (approx. 450 kcal)',
            'Slot 3: Skin-cleansing herbal elixir & mixed nutrient seed bowl (approx. 140 kcal)',
            'Slot 4: Anti-inflammatory light dinner bowl for cellular repair (approx. 330 kcal)',
          ],
        };
      case 'goal_energy':
        return {
          title: 'Food Menu – Calorie Customization',
          subtitle: 'Personalized Daily Nutrition Plan',
          desc: 'Food menu customized according to stamina, protein synthesis, and sustained metabolic energy across breakfast, lunch, dinner, and snacks.',
          tag: 'Vitality-Targeted Menus',
          details: [
            'Sustained energy pacing to eliminate daytime fatigue & sluggishness',
            'Slot 1: High-protein power breakfast shake for long-lasting stamina (approx. 280 kcal)',
            'Slot 2: Complex-carb & lean protein lunch plate for steady blood glucose (approx. 480 kcal)',
            'Slot 3: Electrolyte & endurance mid-day snack with trail mix (approx. 160 kcal)',
            'Slot 4: Restorative recovery dinner with essential branched amino acids (approx. 360 kcal)',
          ],
        };
      case 'goal_digest':
        return {
          title: 'Food Menu – Calorie Customization',
          subtitle: 'Personalized Daily Nutrition Plan',
          desc: 'Food menu customized according to gut microbiome balance, fiber pacing, and digestion soothing across breakfast, lunch, dinner, and snacks.',
          tag: 'Gut-Friendly Menus',
          details: [
            'Alkaline, easily digestible meal plan to soothe acidity, reflux, and gastric bloating',
            'Slot 1: Soothing probiotic & soluble-fiber morning shake (approx. 230 kcal)',
            'Slot 2: Easy-to-digest enzyme-rich wholesome lunch bowl (approx. 430 kcal)',
            'Slot 3: Herbal digestive tea with prebiotic active fiber blend (approx. 110 kcal)',
            'Slot 4: Light gut-resting evening broth & steamed greens (approx. 320 kcal)',
          ],
        };
      case 'goal_overall':
        return {
          title: 'Food Menu – Calorie Customization',
          subtitle: 'Personalized Daily Nutrition Plan',
          desc: 'Food menu customized according to balanced daily nutrition, micronutrient density, and vital organ wellness across breakfast, lunch, dinner, and snacks.',
          tag: 'Holistic Nutrition Menus',
          details: [
            'Holistic nutritional harmony supporting immunity, joints & hormonal balance',
            'Slot 1: Complete multi-nutrient breakfast fuel with vitamins & minerals (approx. 260 kcal)',
            'Slot 2: Rainbow phytonutrient lunch plate with whole grains & legumes (approx. 460 kcal)',
            'Slot 3: Vitality booster snack with nuts, seeds & herbal infusion (approx. 150 kcal)',
            'Slot 4: Balanced restorative dinner supporting circadian recovery (approx. 340 kcal)',
          ],
        };
      case 'goal_mental':
        return {
          title: 'Food Menu – Calorie Customization',
          subtitle: 'Personalized Daily Nutrition Plan',
          desc: 'Food menu customized according to neurotransmitter support, cortisol regulation, and evening calmness across breakfast, lunch, dinner, and snacks.',
          tag: 'Mind & Mood Menus',
          details: [
            'Brain-nourishing meal structure to regulate cortisol & promote deep sleep',
            'Slot 1: Omega-3 & B-complex morning smoothie for mental focus & calm (approx. 250 kcal)',
            'Slot 2: Steady-glycemic lunch bowl to stabilize mood & prevent crashes (approx. 440 kcal)',
            'Slot 3: Serotonin-support afternoon chamomile & magnesium-rich snack (approx. 130 kcal)',
            'Slot 4: Tryptophan & melatonin-friendly light evening meal for restful sleep (approx. 320 kcal)',
          ],
        };
      case 'goal_weight':
      default:
        return {
          title: 'Food Menu – Calorie Customization',
          subtitle: 'Personalized Daily Nutrition Plan',
          desc: 'Food menu customized according to individual calorie and nutritional requirements across breakfast, lunch, dinner, and snacks for healthy weight control.',
          tag: 'Calorie-Targeted Menus',
          details: [
            'Personalized daily calorie pacing calculated to your exact metabolic rate',
            'Slot 1: Energizing metabolic breakfast shake (approx. 250 kcal)',
            'Slot 2: Balanced, high-fiber regional lunch plate (approx. 450 kcal)',
            'Slot 3: 4:00 PM low-glycemic energizing snack (approx. 150 kcal)',
            'Slot 4: Light, restorative dinner bowl (approx. 350 kcal)',
          ],
        };
    }
  }, [primaryGoalId]);

  // Dynamic Benefits List:
  // - 3 Common Benefits across ALL 6 Categories: Breakfast Kit, Family Free Session, Food Menu
  // - 2 Additional Benefits EXCLUSIVELY for Weight Management: Weight Loss Target, Weight Loss Marathon & Challenge
  const benefits: BenefitItem[] = useMemo(() => {
    // 1. 25-Day Healthy Breakfast Kit (Essential Nutrition Delivered)
    const benBreakfastKit: BenefitItem = {
      id: 'ben_healthy_breakfast_kit',
      title: '25-Day Healthy Breakfast Kit',
      subtitle: 'Essential Nutrition Delivered',
      desc: 'Complete healthy breakfast kit delivered to your doorstep with essential nutrition products, metabolic shakes, and daily shaker cup.',
      icon: Gift,
      image: images.startupKitThumb,
      tag: 'Product Delivery Included',
      details: [
        'Doorstep product delivery of authentic WWC nutritional products',
        '25-day supply of morning breakfast nutrition & metabolic shakes',
        'Active fiber complex and revitalizing wellness energy tea',
        'Ergonomic shaker cup, portion scoop & detailed preparation guide',
      ],
    };

    // 2. Family Free Session (1 Complimentary Family Wellness Experience)
    const benFamilySession: BenefitItem = {
      id: 'ben_family_free_session',
      title: 'Family Free Session',
      subtitle: '1 Complimentary Family Wellness Experience',
      desc: 'Includes one complimentary family wellness session providing a separate, holistic healthy lifestyle consultation for your family.',
      icon: Users,
      image: images.familyHero,
      tag: '1 Free Family Booking',
      actionLabel: 'Book Free Session',
      details: [
        'One complimentary 45-minute family consultation session',
        'Separate household lifestyle assessment covering nutrition, sleep & movement',
        'Kid-friendly healthy snacking ideas and senior wellness guidance',
        'Available virtually or at your nearest Well-Being Wellness Center',
      ],
    };

    // 3. Food Menu – Calorie Customization (Personalized Daily Nutrition Plan)
    const benFoodMenu: BenefitItem = {
      id: 'ben_food_menu_customization',
      title: foodMenuContent.title,
      subtitle: foodMenuContent.subtitle,
      desc: foodMenuContent.desc,
      icon: Utensils,
      image: images.recDinnerBowl,
      tag: foodMenuContent.tag,
      details: foodMenuContent.details,
    };

    // Additional Benefit 1 for Weight Management: Weight Loss Target (Approx. 3–4 kg in 1 Month*)
    const benWeightTarget: BenefitItem = {
      id: 'ben_weight_loss_target',
      title: 'Weight Loss Target',
      subtitle: 'Approx. 3 – 4 kg in 1 Month*',
      desc: 'Target approx. 3–4 kg weight loss in one month. Presented as an indicative milestone based on program adherence, not a guaranteed result.',
      icon: Scale,
      image: images.waistTapeThumb,
      tag: 'Indicative Goal (Non-Guaranteed)',
      details: [
        'Target: 3–4 kg fat loss in 30 days (0.75 – 1.0 kg healthy weekly pace)',
        'Focus on body composition: preserve lean muscle while eliminating visceral fat',
        'Weekly waist, hip, and weight metric reviews with your coach',
        '*Indicative goal: individual outcomes vary based on adherence and metabolic profile',
      ],
    };

    // Additional Benefit 2 for Weight Management: Weight Loss Marathon & Challenge
    const benMarathonChallenge: BenefitItem = {
      id: 'ben_marathon_challenge',
      title: 'Weight Loss Marathon & Challenge',
      subtitle: 'Supporting Group & Group Captain',
      desc: 'Organized weight-loss marathon and challenge with a dedicated supporting group led by a group captain to inspire consistency and healthy competition.',
      icon: Flame,
      image: images.marathonThumb,
      tag: 'Led by Group Captain',
      details: [
        'Dedicated supporting squad guided by Lead Group Captain Priya Sharma',
        'Structured 10-day sprint challenges within the 25-day cycle',
        'Daily habit checkpoints, streak badges, and active team leaderboard',
        'Peer encouragement to build unbreakable long-term consistency',
      ],
    };

    if (hasWeightManagement) {
      // Weight Management displays all 5 benefits in exact reference sequence:
      // Breakfast Kit -> Weight Loss Target -> Marathon & Challenge -> Family Free Session -> Food Menu
      return [benBreakfastKit, benWeightTarget, benMarathonChallenge, benFamilySession, benFoodMenu];
    }

    // All other 5 categories display ONLY the 3 common benefits:
    // Breakfast Kit -> Family Free Session -> Food Menu
    return [benBreakfastKit, benFamilySession, benFoodMenu];
  }, [hasWeightManagement, foodMenuContent]);

  const formatDateDisplay = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const mIdx = parseInt(parts[1], 10) - 1;
        return `${parts[2]} ${months[mIdx] || parts[1]} ${parts[0]}`;
      }
    } catch (_) {}
    return dateStr;
  };

  const cycleStartDate = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleContinue = async () => {
    // Save program schedule & kit delivery status
    await setProgramSchedule(startDate, deliveryDate, kitReceived);
    // Proceed to Home Dashboard (wellness tracking system)
    navigateTo('Screen16HomeDashboard');
  };

  return (
    <ScreenWrapper scrollable={true}>
      <Header
        title="Plan Benefits"
        subtitle="Everything included in your membership"
        showModuleTabBar={false}
        onBack={() => navigateTo('Screen07MembershipPlan')}
      />

      <View style={styles.container}>
        {/* Title & Subtitle */}
        <View style={styles.titleBox}>
          <Text style={styles.heading}>Your Membership{'\n'}Includes</Text>
          <Text style={styles.subtitle}>
            A complete 25-day wellness experience designed for real, sustainable results.
          </Text>
        </View>

        {/* Dynamic Benefits Cards (3 common for all categories, 5 for Weight Management) */}
        <View style={styles.list}>
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <TouchableOpacity
                key={b.id}
                testID={`benefit-card-${b.id}`}
                style={styles.benefitCard}
                onPress={() => setSelectedBenefit(b)}
                activeOpacity={0.85}
              >
                {/* Left Green Square Icon Badge */}
                <View style={styles.iconBox}>
                  <Icon size={20} color="#234733" strokeWidth={2.4} />
                </View>

                {/* Text Content */}
                <View style={styles.textCol}>
                  <Text style={styles.benefitTitle}>{b.title}</Text>
                  {b.subtitle && <Text style={styles.benefitSubtitle}>{b.subtitle}</Text>}
                  <Text style={styles.benefitDesc} numberOfLines={2}>
                    {b.desc}
                  </Text>
                  {/* Tag Pill */}
                  <View style={styles.cardTagRow}>
                    <Text style={styles.cardTagText}>{b.tag}</Text>
                    <ChevronRight size={12} color="#234733" style={{ marginLeft: 2 }} />
                  </View>
                </View>

                {/* Right Image Thumbnail */}
                <Image source={b.image} style={styles.thumbImage} resizeMode="cover" />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Additional Program Management Section */}
        <View style={styles.programScheduleCard} testID="program-schedule-card">
          <View style={styles.scheduleHeaderRow}>
            <View style={styles.scheduleHeaderIconBox}>
              <CalendarCheck size={18} color="#234733" strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.scheduleTitle}>25-Day Program Schedule & Kit Delivery</Text>
              <Text style={styles.scheduleSub}>Configured for your {journeyLabel} journey</Text>
            </View>
            <View style={styles.cycleBadge}>
              <Text style={styles.cycleBadgeText}>25 Days</Text>
            </View>
          </View>

          {/* Dates Configuration Grid */}
          <View style={styles.datesGrid}>
            {/* Program Start Date */}
            <View style={styles.dateBlock}>
              <Text style={styles.dateBlockLabel}>PROGRAM START DATE</Text>
              <View style={styles.dateDisplayRow}>
                <Calendar size={14} color="#234733" style={{ marginRight: 6 }} />
                <Text style={styles.dateDisplayText}>{formatDateDisplay(startDate)}</Text>
              </View>
              {/* Quick cycle start selector */}
              <View style={styles.presetRow}>
                <TouchableOpacity
                  style={[styles.presetBtn, startDate === cycleStartDate(0) && styles.presetBtnActive]}
                  onPress={() => setStartDate(cycleStartDate(0))}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.presetBtnText, startDate === cycleStartDate(0) && styles.presetBtnTextActive]}>
                    Today
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.presetBtn, startDate === cycleStartDate(1) && styles.presetBtnActive]}
                  onPress={() => setStartDate(cycleStartDate(1))}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.presetBtnText, startDate === cycleStartDate(1) && styles.presetBtnTextActive]}>
                    Tomorrow
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Product Delivery / Received Date */}
            <View style={styles.dateBlock}>
              <Text style={styles.dateBlockLabel}>BREAKFAST KIT DELIVERY</Text>
              <View style={styles.dateDisplayRow}>
                <Truck size={14} color="#234733" style={{ marginRight: 6 }} />
                <Text style={styles.dateDisplayText}>{formatDateDisplay(deliveryDate)}</Text>
              </View>
              {/* Kit Received Toggle */}
              <TouchableOpacity
                style={[styles.kitStatusToggle, kitReceived && styles.kitStatusToggleReceived]}
                onPress={() => setKitReceived(!kitReceived)}
                activeOpacity={0.7}
                testID="toggle-kit-received"
              >
                <View style={[styles.kitStatusDot, kitReceived ? styles.kitStatusDotReceived : styles.kitStatusDotTransit]} />
                <Text style={[styles.kitStatusToggleText, kitReceived && styles.kitStatusToggleTextReceived]}>
                  {kitReceived ? 'Kit Received ✓' : 'In Transit 🚚'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Delivery Place Preference (Strictly Place Only - No PIN or postal code) */}
          <View style={styles.deliveryPlaceRow} testID="membership-place-preference-row">
            <View style={styles.deliveryPlaceIconCircle}>
              <MapPin size={16} color="#234733" strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryPlaceLabel}>DELIVERY & CENTER PLACE PREFERENCE</Text>
              <Text
                style={[
                  styles.deliveryPlaceValue,
                  !user.place && styles.deliveryPlaceValuePlaceholder,
                ]}
                testID="text-delivery-place"
              >
                {user.place || 'Select Your Place'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.changePlaceBtn}
              onPress={() => {
                setPlaceInput(user.place || '');
                setShowPlaceModal(true);
              }}
              activeOpacity={0.7}
              testID="btn-change-delivery-place"
            >
              <Text style={styles.changePlaceBtnText}>Change</Text>
              <ChevronRight size={13} color="#234733" />
            </TouchableOpacity>
          </View>

          {/* Tracking System Integration Status */}
          <View style={styles.trackingIntegrationBanner}>
            <CheckCircle2 size={14} color="#234733" strokeWidth={2.4} />
            <Text style={styles.trackingIntegrationText}>
              Connected to Daily Checklist, Meals Evidence & 25-Day Tracking
            </Text>
          </View>
        </View>

        {/* Bottom CTA Button */}
        <TouchableOpacity
          testID="benefits-continue-btn"
          style={styles.continueBtn}
          onPress={handleContinue}
          activeOpacity={0.88}
        >
          <Text style={styles.continueBtnText}>Continue</Text>
          <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.6} />
        </TouchableOpacity>

        {/* Organic Light-Green Wave Decoration at Bottom */}
        <View style={styles.bottomWaveContainer}>
          <View style={styles.bottomWaveShape} />
        </View>
      </View>

      {/* Benefit Detail Modal */}
      <Modal
        visible={selectedBenefit !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedBenefit(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedBenefit && (
              <>
                <View style={styles.modalHeader}>
                  <View style={styles.modalIconBox}>
                    {React.createElement(selectedBenefit.icon, { size: 24, color: '#234733', strokeWidth: 2.4 })}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>{selectedBenefit.title}</Text>
                    <Text style={styles.modalSubtitle}>{selectedBenefit.subtitle}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setSelectedBenefit(null)}
                    testID="close-benefit-modal"
                  >
                    <X size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalBody}>
                  <Image source={selectedBenefit.image} style={styles.modalHeroImage} resizeMode="cover" />

                  <Text style={styles.modalDesc}>{selectedBenefit.desc}</Text>

                  <Text style={styles.modalSectionHeading}>What's Included in This Feature:</Text>
                  <View style={styles.modalBulletList}>
                    {selectedBenefit.details.map((item, idx) => (
                      <View key={idx} style={styles.modalBulletRow}>
                        <CheckCircle2 size={16} color="#234733" strokeWidth={2.2} style={{ marginTop: 2 }} />
                        <Text style={styles.modalBulletText}>{item}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Special Action Button for Family Session */}
                  {selectedBenefit.id === 'ben_family_free_session' && (
                    <TouchableOpacity
                      style={styles.modalActionBtn}
                      onPress={() => {
                        setSelectedBenefit(null);
                        openModal('BookFamily');
                      }}
                      activeOpacity={0.85}
                    >
                      <Users size={18} color="#FFFFFF" />
                      <Text style={styles.modalActionBtnText}>Book Complimentary Family Session</Text>
                    </TouchableOpacity>
                  )}
                </ScrollView>

                <TouchableOpacity
                  style={styles.modalDoneBtn}
                  onPress={() => setSelectedBenefit(null)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.modalDoneBtnText}>Got It</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Place Preference Modal */}
      <Modal
        visible={showPlaceModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPlaceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.placeModalCard} testID="modal-delivery-place">
            <View style={styles.modalHeader}>
              <View style={styles.placeModalHeaderIcon}>
                <MapPin size={20} color="#234733" strokeWidth={2.4} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.placeModalTitle}>Delivery Place Preference</Text>
                <Text style={styles.placeModalSubtitle}>Choose or enter your preferred delivery location</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowPlaceModal(false)}
                style={styles.modalCloseBtn}
                testID="btn-close-delivery-place-modal"
              >
                <X size={18} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Note: NO PIN code or postal code constraint */}
            <View style={styles.placeNoticeBox}>
              <Check size={14} color="#234733" strokeWidth={2.5} />
              <Text style={styles.placeNoticeText}>
                Only your preferred place or city is required. No PIN code or postal address needed.
              </Text>
            </View>

            {/* Single Place Input Field (Customer fills their place freely - No suggestions, No PIN or postal code) */}
            <View style={styles.placeInputContainer}>
              <MapPin size={18} color="#234733" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.placeTextInput}
                placeholder="Select Your Place"
                placeholderTextColor="#94A3B8"
                value={placeInput}
                onChangeText={setPlaceInput}
                testID="input-modal-delivery-place"
              />
              {placeInput.length > 0 && (
                <TouchableOpacity onPress={() => setPlaceInput('')} style={{ padding: 4 }}>
                  <X size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Success message */}
            {placeSavedMessage ? (
              <View style={styles.successBanner}>
                <Check size={14} color="#234733" strokeWidth={2.6} />
                <Text style={styles.successBannerText}>{placeSavedMessage}</Text>
              </View>
            ) : null}

            {/* Save Button */}
            <TouchableOpacity
              style={styles.savePlaceBtn}
              onPress={handleSavePlace}
              activeOpacity={0.85}
              testID="btn-save-delivery-place"
            >
              <Text style={styles.savePlaceBtnText}>Save Place Preference</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 22,
    paddingBottom: 32,
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  titleBox: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C2B22',
    textAlign: 'center',
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  list: {
    gap: 12,
    marginBottom: 20,
  },
  benefitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    gap: 12,
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 18,
  },
  benefitSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#234733',
    marginTop: 1,
  },
  benefitDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 15,
  },
  cardTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  cardTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  thumbImage: {
    width: 66,
    height: 66,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  // Program Schedule & Management Card
  programScheduleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: '#C8E6C9',
    padding: 14,
    marginBottom: 22,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  scheduleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  scheduleHeaderIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1C2B22',
  },
  scheduleSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  cycleBadge: {
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  cycleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#234733',
  },
  datesGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  dateBlock: {
    flex: 1,
    backgroundColor: '#F8FAF8',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dateBlockLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  dateDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dateDisplayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
  },
  presetBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  presetBtnActive: {
    backgroundColor: '#EBF2EA',
    borderColor: '#234733',
  },
  presetBtnText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  presetBtnTextActive: {
    color: '#234733',
    fontWeight: '700',
  },
  kitStatusToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignSelf: 'flex-start',
    gap: 5,
  },
  kitStatusToggleReceived: {
    backgroundColor: '#EBF2EA',
    borderColor: '#C8E6C9',
  },
  kitStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  kitStatusDotTransit: {
    backgroundColor: '#DF7836',
  },
  kitStatusDotReceived: {
    backgroundColor: '#234733',
  },
  kitStatusToggleText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
  },
  kitStatusToggleTextReceived: {
    color: '#234733',
  },
  trackingIntegrationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 8,
  },
  trackingIntegrationText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1C2B22',
    flex: 1,
  },
  continueBtn: {
    width: '100%',
    backgroundColor: '#0F5128',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 30,
    gap: 8,
    shadowColor: '#0F5128',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  bottomWaveContainer: {
    width: '100%',
    height: 24,
    overflow: 'hidden',
    marginTop: 14,
    alignItems: 'center',
  },
  bottomWaveShape: {
    width: '85%',
    maxWidth: 420,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EBF2EA',
    opacity: 0.55,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C2B22',
  },
  modalSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#234733',
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
  },
  modalBody: {
    marginBottom: 16,
  },
  modalHeroImage: {
    width: '100%',
    height: 140,
    borderRadius: 16,
    marginBottom: 12,
    backgroundColor: '#F1F5F9',
  },
  modalDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 14,
  },
  modalSectionHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1C2B22',
    marginBottom: 8,
  },
  modalBulletList: {
    gap: 8,
    marginBottom: 16,
  },
  modalBulletRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modalBulletText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
    flex: 1,
  },
  modalActionBtn: {
    backgroundColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
    marginTop: 6,
    marginBottom: 12,
  },
  modalActionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  modalDoneBtn: {
    backgroundColor: '#0F5128',
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDoneBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  /* Delivery Place Row & Modal Styles */
  deliveryPlaceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FCF9',
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#D4EAD7',
    gap: 10,
  },
  deliveryPlaceIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryPlaceLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.4,
  },
  deliveryPlaceValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1C2B22',
    marginTop: 1,
  },
  deliveryPlaceValuePlaceholder: {
    color: '#94A3B8',
    fontWeight: '500',
  },
  changePlaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#C8E6CE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 2,
  },
  changePlaceBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#234733',
  },
  placeModalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  placeModalHeaderIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeModalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C2B22',
  },
  placeModalSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  placeNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#C8E6CE',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    marginBottom: 14,
    marginTop: 6,
  },
  placeNoticeText: {
    flex: 1,
    fontSize: 11,
    color: '#234733',
    fontWeight: '600',
    lineHeight: 15,
  },
  placeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAF8',
    borderWidth: 1.5,
    borderColor: '#234733',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 14,
  },
  placeTextInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1C2B22',
  },
  suggestionsHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F1',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  suggestionChipActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  suggestionChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
  },
  suggestionChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#234733',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    marginBottom: 12,
  },
  successBannerText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#234733',
  },
  savePlaceBtn: {
    backgroundColor: '#234733',
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  savePlaceBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
