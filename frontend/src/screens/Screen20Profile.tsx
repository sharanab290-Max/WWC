import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Modal, TextInput } from 'react-native';
import {
  Crown, Calendar, BarChart2, Users, Gift, Settings, HelpCircle, LogOut,
  ChevronRight, Edit3, RotateCcw, Video, Bell, Clock, Sparkles, MapPin, Globe, Check, X
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen20Profile = () => {
  const {
    navigateTo,
    user,
    logoutUser,
    openModal,
    resetAppData,
    meetingsData,
    joinMeetingCall,
    toggleMeetingReminder,
    updateUserProfile,
  } = useApp();

  // Place Preference & Language Preference State
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [placeInput, setPlaceInput] = useState(user.place || '');
  const [placeSavedMessage, setPlaceSavedMessage] = useState('');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(user.preferred_language || '');

  // Suggestions only for 3 languages: Kannada, Hindi, English
  const languageOptions = [
    { label: 'Kannada', native: 'ಕನ್ನಡ', icon: '🇮🇳' },
    { label: 'Hindi', native: 'हिन्दी', icon: '🇮🇳' },
    { label: 'English', native: 'English', icon: '🇬🇧' },
  ];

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

  const handleSaveLanguage = async (lang: string) => {
    setSelectedLanguage(lang);
    await updateUserProfile({ preferred_language: lang });
    setShowLanguageModal(false);
  };

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__profileControls = {
        openPlaceModal: () => setShowPlaceModal(true),
        closePlaceModal: () => setShowPlaceModal(false),
        setPlaceInput,
        savePlace: handleSavePlace,
        getPlace: () => user.place || placeInput,
        openLanguageModal: () => setShowLanguageModal(true),
        saveLanguage: handleSaveLanguage,
        getLanguage: () => user.preferred_language || selectedLanguage,
      };
    }
  }, [user, placeInput, selectedLanguage]);

  const upcomingMeeting = meetingsData?.upcoming?.[0] || {
    id: 'meet_up_default',
    coach_name: 'Priya Sharma',
    coach_title: 'Senior Wellness Coach',
    coach_avatar: '/assets/priya_coach.png',
    meeting_date: 'Today, Nov 16, 2026',
    meeting_time: '05:00 PM - 05:45 PM',
    duration: '45 mins',
    meeting_purpose: 'Weekly Nutrition & Progress Calibration',
    meeting_url: 'https://meet.wellbeing.app/coach-priya-wellness',
    status: 'Scheduled',
    reminder_enabled: 1,
  };

  const resolveCoachAvatar = (url?: string) => {
    if (!url) return images.priyaCoach;
    if (url.includes('rahul')) return images.coachRahul;
    if (url.includes('neha')) return images.coachNeha;
    if (url.includes('arjun')) return images.coachArjun;
    return images.priyaCoach;
  };

  const menuItems = [
    {
      id: 'membership',
      title: 'My Membership',
      subtitle: user.membership_plan || '1 Month Plan (Active)',
      icon: Crown,
      badge: `${user.membership_days_left || 25} Days Left`,
      badgeColor: '#EBF2EA',
      badgeTextColor: colors.primary,
      action: () => navigateTo('Screen07MembershipPlan'),
    },
    {
      id: 'meetings',
      title: 'Online Meetings',
      subtitle: upcomingMeeting
        ? `${upcomingMeeting.meeting_time} • ${upcomingMeeting.coach_name}`
        : 'View scheduled video calls & history',
      icon: Video,
      badge: `${meetingsData?.upcoming_count || 1} Upcoming`,
      badgeColor: '#EBF2EA',
      badgeTextColor: colors.primary,
      action: () => openModal('OnlineMeetings'),
    },
    {
      id: 'appointments',
      title: 'My Appointments',
      subtitle: 'View and manage coach sessions',
      icon: Calendar,
      action: () => openModal('OnlineMeetings'),
    },
    {
      id: 'progress',
      title: 'My Progress',
      subtitle: 'Weight, habits and overall results',
      icon: BarChart2,
      action: () => navigateTo('Screen21DailyTrackingAnalytics'),
    },
    {
      id: 'family',
      title: 'My Family',
      subtitle: 'Manage family members',
      icon: Users,
      action: () => navigateTo('Screen15FamilyWellness'),
    },
    {
      id: 'refer',
      title: 'Refer & Earn',
      subtitle: 'Invite friends & get rewards',
      icon: Gift,
      action: () => navigateTo('Screen18ReferEarn'),
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'App, privacy and preferences',
      icon: Settings,
      action: () => navigateTo('Screen05WellnessGoals'),
    },
    {
      id: 'help',
      title: 'Help & Support',
      subtitle: 'Get assistance from our team',
      icon: HelpCircle,
      action: () => navigateTo('Screen11ChatCoach'),
    },
  ];

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true} hideFloatingNav={true}>
      <Header
        title="My Profile"
        showBack={false}
        showBell={true}
        onBellPress={() => navigateTo('Screen14FollowUpPlan')}
      />

      <View style={styles.container}>
        {/* User Card */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarWrapper}>
            <Image
              source={images.userAvatar}
              style={styles.avatar}
            />
            <View style={styles.editBadge}>
              <Edit3 size={12} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.userName}>{user.name || 'Wellness Member'}</Text>
          <View style={styles.userTagBadge}>
            <Text style={styles.userTagText}>@{user.username || 'member'}</Text>
          </View>
          <Text style={styles.userSince}>Member since Oct 2026</Text>
        </View>

        {/* Featured Upcoming Online Meeting Section */}
        {upcomingMeeting ? (
          <View style={styles.upcomingMeetingCard}>
            <View style={styles.meetingCardHeader}>
              <View style={styles.meetingBadge}>
                <View style={styles.meetingLiveDot} />
                <Text style={styles.meetingBadgeText}>Upcoming Online Meeting</Text>
              </View>

              <TouchableOpacity
                style={styles.meetingReminderPill}
                onPress={() => toggleMeetingReminder(upcomingMeeting.id, !upcomingMeeting.reminder_enabled, 15)}
                activeOpacity={0.7}
              >
                <Bell size={11} color="#234733" />
                <Text style={styles.meetingReminderText}>
                  {upcomingMeeting.reminder_enabled ? '15m reminder on' : 'Reminder off'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.meetingCardBody}>
              <Image
                source={resolveCoachAvatar(upcomingMeeting.coach_avatar)}
                style={styles.meetingCoachAvatar as any}
              />
              <View style={styles.meetingInfoCol}>
                <Text style={styles.meetingCoachName}>{upcomingMeeting.coach_name}</Text>
                <Text style={styles.meetingPurpose}>{upcomingMeeting.meeting_purpose}</Text>
                <View style={styles.meetingTimeRow}>
                  <Calendar size={12} color="#234733" />
                  <Text style={styles.meetingTimeText}>
                    {upcomingMeeting.meeting_date} • {upcomingMeeting.meeting_time}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.meetingBtnRow}>
              <TouchableOpacity
                style={styles.meetingJoinBtn}
                onPress={() => joinMeetingCall(upcomingMeeting)}
                activeOpacity={0.85}
              >
                <Video size={15} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.meetingJoinBtnText}>Join Video Meeting</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.meetingDetailsBtn}
                onPress={() => openModal('OnlineMeetings')}
                activeOpacity={0.8}
              >
                <Text style={styles.meetingDetailsBtnText}>All Meetings ({meetingsData?.upcoming_count || 1})</Text>
                <ChevronRight size={14} color="#234733" />
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* My Preferences Section (Place Preference & Language Preference) */}
        <View style={styles.preferencesCard} testID="preferences-card">
          <View style={styles.prefHeader}>
            <View style={styles.prefTitleRow}>
              <Sparkles size={16} color="#234733" />
              <Text style={styles.prefCardTitle}>My Preferences</Text>
            </View>
            <Text style={styles.prefCardSubtitle}>Customize your center location and coaching language</Text>
          </View>

          {/* Place Preference Row */}
          <TouchableOpacity
            style={styles.prefRow}
            onPress={() => {
              setPlaceInput(user.place || '');
              setShowPlaceModal(true);
            }}
            activeOpacity={0.7}
            testID="row-place-preference"
          >
            <View style={styles.prefIconCircle}>
              <MapPin size={18} color="#234733" strokeWidth={2.4} />
            </View>
            <View style={styles.prefTextCol}>
              <Text style={styles.prefRowLabel}>Place Preference</Text>
              <Text
                style={[
                  styles.prefRowValue,
                  !user.place && styles.prefRowValuePlaceholder,
                ]}
                testID="text-current-place"
              >
                {user.place || 'Select Your Place'}
              </Text>
              <Text style={styles.prefRowDesc}>City / Center location for coaching & delivery</Text>
            </View>
            <View style={styles.changePill}>
              <Text style={styles.changePillText}>Change</Text>
              <ChevronRight size={14} color="#234733" />
            </View>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.prefDivider} />

          {/* Language Preference Row */}
          <TouchableOpacity
            style={styles.prefRow}
            onPress={() => setShowLanguageModal(true)}
            activeOpacity={0.7}
            testID="row-language-preference"
          >
            <View style={styles.prefIconCircle}>
              <Globe size={18} color="#234733" strokeWidth={2.4} />
            </View>
            <View style={styles.prefTextCol}>
              <Text style={styles.prefRowLabel}>Language Preference</Text>
              <Text
                style={[
                  styles.prefRowValue,
                  !(user.preferred_language || selectedLanguage) && styles.prefRowValuePlaceholder,
                ]}
                testID="text-current-language"
              >
                {user.preferred_language || selectedLanguage || 'Select Your Preferred Language'}
              </Text>
              <Text style={styles.prefRowDesc}>Coaching sessions & app content language</Text>
            </View>
            <View style={styles.changePill}>
              <Text style={styles.changePillText}>Change</Text>
              <ChevronRight size={14} color="#234733" />
            </View>
          </TouchableOpacity>

          {/* Quick 3-Language Suggestions (Kannada, Hindi, English) */}
          <View style={styles.prefLangSuggestions}>
            <Text style={styles.prefLangSuggestionsLabel}>Suggested Languages:</Text>
            <View style={styles.prefLangChipsRow}>
              {languageOptions.map((lang) => {
                const isSelected = !!(user.preferred_language || selectedLanguage) && (user.preferred_language || selectedLanguage) === lang.label;
                return (
                  <TouchableOpacity
                    key={lang.label}
                    style={[styles.prefLangChip, isSelected && styles.prefLangChipActive]}
                    onPress={() => handleSaveLanguage(lang.label)}
                    activeOpacity={0.7}
                    testID={`chip-profile-lang-${lang.label}`}
                  >
                    <Text style={[styles.prefLangChipText, isSelected && styles.prefLangChipTextActive]}>
                      {lang.label} ({lang.native})
                    </Text>
                    {isSelected && <Check size={11} color="#FFFFFF" strokeWidth={3} style={{ marginLeft: 3 }} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Menu List */}
        <View style={styles.menuCard}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.menuRow}
                onPress={item.action}
                activeOpacity={0.7}
              >
                <View style={styles.iconCircle}>
                  <Icon size={18} color={colors.primary} />
                </View>

                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSub}>{item.subtitle}</Text>
                </View>

                {item.badge && (
                  <View style={[styles.badge, { backgroundColor: item.badgeColor }]}>
                    <Text style={[styles.badgeText, { color: item.badgeTextColor }]}>
                      {item.badge}
                    </Text>
                  </View>
                )}

                <ChevronRight size={18} color={colors.secondaryText} />
              </TouchableOpacity>
            );
          })}
        </View>
        {/* Reset App Data Button */}
        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() => resetAppData('clean')}
          activeOpacity={0.8}
        >
          <RotateCcw size={16} color="#DC2626" />
          <Text style={styles.resetBtnText}>Reset App Data (Start Fresh at Day 1)</Text>
        </TouchableOpacity>

        {/* Log Out Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={logoutUser}
          activeOpacity={0.8}
        >
          <LogOut size={18} color="#EF4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        {/* Brand App Footer */}
        <View style={styles.footerBrand}>
          <Image source={images.wwcLogo} style={styles.footerLogo} resizeMode="contain" />
          <Text style={styles.footerBrandName}>Well-Being Wellness Center (WWC)</Text>
          <Text style={styles.footerVersion}>Version 1.0.0 • AI-Powered Health</Text>
        </View>
      </View>

      {/* Place Preference Modal */}
      <Modal
        visible={showPlaceModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPlaceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard} testID="modal-place-preference">
            {/* Modal Header */}
            <View style={styles.modalHeaderRow}>
              <View style={styles.modalHeaderIcon}>
                <MapPin size={20} color="#234733" strokeWidth={2.4} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Update Place Preference</Text>
                <Text style={styles.modalSubtitle}>Enter or select your preferred location</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowPlaceModal(false)}
                style={styles.modalCloseBtn}
                testID="btn-close-place-modal"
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
                testID="input-modal-place"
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
              testID="btn-save-place-preference"
            >
              <Text style={styles.savePlaceBtnText}>Save Place Preference</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Language Preference Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard} testID="modal-language-preference">
            <View style={styles.modalHeaderRow}>
              <View style={styles.modalHeaderIcon}>
                <Globe size={20} color="#234733" strokeWidth={2.4} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Language Preference</Text>
                <Text style={styles.modalSubtitle}>Select your preferred coaching language</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowLanguageModal(false)}
                style={styles.modalCloseBtn}
                testID="btn-close-language-modal"
              >
                <X size={18} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 320, marginTop: 10 }}>
              {languageOptions.map((lang) => {
                const isSelected = !!(user.preferred_language || selectedLanguage) && (user.preferred_language || selectedLanguage) === lang.label;
                return (
                  <TouchableOpacity
                    key={lang.label}
                    style={[styles.langOptionRow, isSelected && styles.langOptionRowActive]}
                    onPress={() => handleSaveLanguage(lang.label)}
                    activeOpacity={0.7}
                    testID={`lang-option-${lang.label}`}
                  >
                    <Text style={styles.langIcon}>{lang.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.langLabel, isSelected && styles.langLabelActive]}>
                        {lang.label}
                      </Text>
                      <Text style={styles.langNative}>{lang.native}</Text>
                    </View>
                    {isSelected && (
                      <View style={styles.langCheckBadge}>
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    width: '100%',
    alignSelf: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    marginVertical: 14,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  userTagBadge: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 3,
    marginBottom: 2,
  },
  userTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#234733',
  },
  userSince: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
    marginBottom: 10,
  },
  upcomingMeetingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#D4EAD7',
    padding: 14,
    marginBottom: 16,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  meetingCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  meetingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  meetingLiveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#234733',
  },
  meetingBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#234733',
    letterSpacing: 0.1,
  },
  meetingReminderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  meetingReminderText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  meetingCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FCF9',
    borderRadius: 12,
    padding: 10,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E8EFE8',
  },
  meetingCoachAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#234733',
  },
  meetingInfoCol: {
    flex: 1,
  },
  meetingCoachName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#173A24',
  },
  meetingPurpose: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0D9488',
    marginTop: 1,
  },
  meetingTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  meetingTimeText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  meetingBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  meetingJoinBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#234733',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  meetingJoinBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  meetingDetailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F6F1',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 4,
  },
  meetingDetailsBtnText: {
    color: '#234733',
    fontSize: 11.5,
    fontWeight: '700',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F7F2',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  menuSub: {
    fontSize: 11,
    color: colors.secondaryText,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginRight: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1.5,
    borderColor: '#FECACA',
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
    marginBottom: 10,
  },
  resetBtnText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FEE2E2',
    paddingVertical: 13,
    borderRadius: 24,
    gap: 8,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },
  footerBrand: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 8,
    gap: 4,
  },
  footerLogo: {
    width: 36,
    height: 36,
    borderRadius: 8,
    marginBottom: 2,
  },
  footerBrandName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.darkGreen,
  },
  footerVersion: {
    fontSize: 10,
    color: colors.secondaryText,
  },

  /* My Preferences Card */
  preferencesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#D4EAD7',
    marginBottom: 16,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  prefHeader: {
    marginBottom: 14,
  },
  prefTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prefCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1C2B22',
  },
  prefCardSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  prefIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#C8E6CE',
  },
  prefTextCol: {
    flex: 1,
  },
  prefRowLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  prefRowValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1C2B22',
    marginTop: 1,
  },
  prefRowValuePlaceholder: {
    color: '#94A3B8',
    fontWeight: '500',
  },
  prefRowDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#C8E6CE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 2,
  },
  changePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#234733',
  },
  prefDivider: {
    height: 1,
    backgroundColor: '#F0F5F0',
    marginVertical: 4,
  },
  prefLangSuggestions: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F2F7F2',
  },
  prefLangSuggestionsLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  prefLangChipsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  prefLangChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F6F1',
    borderWidth: 1,
    borderColor: '#D4EAD4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  prefLangChipActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  prefLangChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
  },
  prefLangChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* Modals */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalCard: {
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
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  modalHeaderIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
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
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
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
  langOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
    gap: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  langOptionRowActive: {
    backgroundColor: '#EBF2EA',
    borderColor: '#C8E6CE',
  },
  langIcon: {
    fontSize: 18,
  },
  langLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#1E293B',
  },
  langLabelActive: {
    color: '#234733',
    fontWeight: '800',
  },
  langNative: {
    fontSize: 11,
    color: '#64748B',
  },
  langCheckBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

