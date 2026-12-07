import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Image } from 'react-native';
import { X, CheckCircle2, ChevronRight, Layers, RotateCcw, Sparkles } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp, ScreenName } from '../context/AppContext';

export const QuickNavigatorModal = () => {
  const { activeModal, closeModal, currentScreen, navigateTo, resetAppData } = useApp();

  if (activeModal !== 'QuickNavigator') return null;

  const modules = [
    {
      moduleTitle: 'MODULE 1: SPLASH, WELCOME & AUTH',
      screens: [
        { id: 'Screen01Splash', num: '01', title: 'Splash Screen' },
        { id: 'Screen02Welcome', num: '02', title: 'Welcome Screen' },
        { id: 'Screen04CreateAccount', num: '03', title: 'Create Account' },
        { id: 'Screen03Login', num: '04', title: 'Login Screen' },
      ],
    },
    {
      moduleTitle: 'MODULE 2: REGISTRATION & ONBOARDING',
      screens: [
        { id: 'Screen05WellnessGoals', num: '05', title: 'Wellness Goals (Multi-select)' },
        { id: 'ScreenWellnessAssessment', num: '05B', title: 'Wellness Assessment & Personalization' },
        { id: 'Screen06FreeTrial', num: '06', title: 'Get 2 Days Free Trial' },
        { id: 'ScreenFreeTrialFeedback', num: '06B', title: 'Free Trial Feedback & Confirmation' },
      ],
    },
    {
      moduleTitle: 'MODULE 3: MEMBERSHIP & PROGRAMME',
      screens: [
        { id: 'Screen07MembershipPlan', num: '07', title: 'Choose Membership Plan' },
        { id: 'ScreenPaymentCheckout', num: '07B', title: 'Payment Method & Checkout' },
        { id: 'Screen08MembershipBenefits', num: '08', title: 'Membership Includes (Benefits)' },
        { id: 'Screen09Programme', num: '09', title: '25-Day Guided Programme' },
      ],
    },
    {
      moduleTitle: 'MODULE 4: DAILY TRACKING & AI COACHING',
      screens: [
        { id: 'Screen10DailyChecklist', num: '10', title: 'Today\'s Checklist & Habits' },
        { id: 'Screen11ChatCoach', num: '11', title: 'Chat with AI Coach (Live)' },
        { id: 'Screen12CoachSupport', num: '12', title: 'Wellness Coach Directory' },
      ],
    },
    {
      moduleTitle: 'MODULE 5: ANALYTICS & FAMILY WELLNESS',
      screens: [
        { id: 'Screen13Analytics', num: '13', title: 'Analytics & Progress Overview' },
        { id: 'Screen14FollowUpPlan', num: '14', title: 'Your Follow-Up Plan' },
        { id: 'Screen15FamilyWellness', num: '15', title: 'Family Wellness Session' },
      ],
    },
    {
      moduleTitle: 'MODULE 6: HOME, MEAL UPLOAD & REFERRALS',
      screens: [
        { id: 'Screen16HomeDashboard', num: '16', title: 'Home Dashboard' },
        { id: 'Screen17UploadMeals', num: '17', title: 'Upload Meals (AI Vision)' },
        { id: 'Screen18ReferEarn', num: '18', title: 'Refer & Earn (₹200 Rewards)' },
      ],
    },
    {
      moduleTitle: 'MODULE 7: COMPLETION, PROFILE & TRACKING',
      screens: [
        { id: 'Screen19ProgrammeCompletion', num: '19', title: 'Programme Completion Results' },
        { id: 'Screen20Profile', num: '20', title: 'My Profile & Account' },
        { id: 'Screen21DailyTrackingAnalytics', num: '21', title: 'Daily Tracking Analytics' },
      ],
    },
  ];

  const handleSelect = (screenId: ScreenName) => {
    navigateTo(screenId);
    closeModal();
  };

  return (
    <Modal visible={true} transparent={true} animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Image
                source={images.wwcLogo}
                style={styles.navLogoIcon}
                resizeMode="contain"
              />
              <View>
                <Text style={styles.title}>All 21 Reference Screens</Text>
                <Text style={styles.subtitle}>Direct 1-tap navigation for review</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={closeModal}>
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Reset Data Toolbar */}
          <View style={styles.dataToolbar}>
            <TouchableOpacity
              style={styles.cleanResetBtn}
              onPress={() => {
                resetAppData('clean');
                closeModal();
              }}
              activeOpacity={0.8}
            >
              <RotateCcw size={13} color="#B91C1C" />
              <Text style={styles.cleanResetText}>Reset Data to Clean (Day 1)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.demoResetBtn}
              onPress={() => {
                resetAppData('demo');
                closeModal();
              }}
              activeOpacity={0.8}
            >
              <Sparkles size={13} color={colors.primary} />
              <Text style={styles.demoResetText}>Fill Demo Data (Day 5)</Text>
            </TouchableOpacity>
          </View>

          {/* List */}
          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {modules.map((m, mIdx) => (
              <View key={mIdx} style={styles.moduleGroup}>
                <Text style={styles.moduleHeader}>{m.moduleTitle}</Text>
                {m.screens.map((s) => {
                  const isCurrent = currentScreen === s.id;
                  return (
                    <TouchableOpacity
                      key={s.id}
                      style={[styles.screenItem, isCurrent && styles.screenItemActive]}
                      onPress={() => handleSelect(s.id as ScreenName)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.screenItemLeft}>
                        <View style={[styles.numBadge, isCurrent && styles.numBadgeActive]}>
                          <Text style={[styles.numText, isCurrent && styles.numTextActive]}>
                            {s.num}
                          </Text>
                        </View>
                        <Text style={[styles.screenTitle, isCurrent && styles.screenTitleActive]}>
                          {s.title}
                        </Text>
                      </View>
                      {isCurrent ? (
                        <CheckCircle2 size={18} color={colors.primary} />
                      ) : (
                        <ChevronRight size={16} color={colors.secondaryText} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 92, 43, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingTop: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF4EE',
  },
  dataToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F7F6F1',
    borderBottomWidth: 1,
    borderBottomColor: '#EAF2EA',
    gap: 8,
  },
  cleanResetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 5,
  },
  cleanResetText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B91C1C',
  },
  demoResetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#CBE8CE',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 5,
  },
  demoResetText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  navLogoIcon: {
    width: 38,
    height: 38,
    borderRadius: 9,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F6F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  moduleGroup: {
    marginBottom: 16,
  },
  moduleHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.5,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  screenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FCF9',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#EAF2EA',
  },
  screenItemActive: {
    backgroundColor: '#EBF7EE',
    borderColor: colors.primary,
  },
  screenItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  numBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E4EFE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numBadgeActive: {
    backgroundColor: colors.primary,
  },
  numText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  numTextActive: {
    color: '#FFFFFF',
  },
  screenTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  screenTitleActive: {
    color: colors.darkGreen,
    fontWeight: '700',
  },
});

