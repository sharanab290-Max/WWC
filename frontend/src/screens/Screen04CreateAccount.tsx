import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform } from 'react-native';
import {
  User, Mail, Lock, Calendar, Eye, EyeOff, ArrowRight, Check, ChevronDown, UserCircle2,
  Scale, Sparkles, Zap, HeartPulse, Dumbbell, Flower2, Moon, Brain, Info, MapPin, Globe, X
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';
import { WellBeingLogo } from '../components/WellBeingLogo';
import { useResponsive } from '../theme/responsive';

export const Screen04CreateAccount = () => {
  const { navigateTo, registerUser, openModal, deviceViewMode } = useApp();
  const { width: respWidth, isLandscape } = useResponsive();
  const isMobileView = deviceViewMode === 'mobile' || respWidth < 768;
  const isTabletView = !isMobileView && respWidth >= 768 && respWidth <= 1024;
  const isTabletLandscape = isTabletView && isLandscape;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [place, setPlace] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [showPass, setShowPass] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Suggestions for 3 primary languages
  const languageOptions = [
    { label: 'Kannada', native: 'ಕನ್ನಡ', icon: '🇮🇳' },
    { label: 'Hindi', native: 'हिन्दी', icon: '🇮🇳' },
    { label: 'English', native: 'English', icon: '🇬🇧' },
  ];

  // Gender options
  const genderOptions = [
    { label: 'Male', icon: '♂' },
    { label: 'Female', icon: '♀' },
    { label: 'Other', icon: '⚧' },
    { label: 'Prefer not to say', icon: '🔒' },
  ];

  // Web CSS Injection: Eliminate any browser-native outline, black border, or shadow around inputs
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const styleId = 'wwc-input-clean-style';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
          input, input:focus, input:hover, input:active {
            outline: none !important;
            outline-style: none !important;
            outline-width: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background-color: transparent !important;
            -webkit-tap-highlight-color: transparent !important;
          }
          input::-ms-reveal, input::-ms-clear {
            display: none !important;
          }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

  // Dropdown toggle helper (only one dropdown open at a time)
  const toggleDropdown = (name: 'gender' | 'language') => {
    setShowGenderModal((prev) => (name === 'gender' ? !prev : false));
    setShowLanguageModal((prev) => (name === 'language' ? !prev : false));
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__createAccountControls = {
        setFullName,
        setEmail,
        setPassword,
        setAge,
        setGender,
        setPlace,
        setPreferredLanguage,
        setSelectedGoals,
        setAgreeTerms,
        handleToggleGoal,
        handleRegister,
        setShowGenderModal,
        setShowLanguageModal,
        setShowAgeModal: () => {},
        fillDemoData,
        getSelectedGoals: () => selectedGoals,
        getGender: () => gender,
        getPlace: () => place,
        getLanguage: () => preferredLanguage,
        getAgreeTerms: () => agreeTerms,
        getAge: () => age,
      };
    }
  }, [fullName, email, password, age, gender, place, preferredLanguage, selectedGoals, agreeTerms]);

  const handleToggleGoal = (goalId: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goalId) ? prev.filter((id) => id !== goalId) : [...prev, goalId]
    );
  };

  const fillDemoData = () => {
    setFullName('Pooja Hegde');
    setEmail(`pooja_${Date.now().toString().slice(-4)}@wellbeing.com`);
    setPassword('wellness123');
    setAge('28');
    setGender('Female');
    setPlace('Bengaluru');
    setPreferredLanguage('Kannada');
    setSelectedGoals(['goal_skin', 'goal_energy', 'goal_weight']);
    setAgreeTerms(true);
    setErrorMsg('');
  };

  const handleRegister = async () => {
    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password.trim() || password.length < 6) {
      setErrorMsg('Please enter a password (min 6 characters).');
      return;
    }
    if (!age || !age.trim()) {
      setErrorMsg('Please enter your age.');
      return;
    }
    if (!gender || !gender.trim()) {
      setErrorMsg('Please select your gender.');
      return;
    }
    if (!place || !place.trim()) {
      setErrorMsg('Please enter or select your place.');
      return;
    }
    if (!preferredLanguage || !preferredLanguage.trim()) {
      setErrorMsg('Please select your preferred language.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please agree to Terms & Conditions and Privacy Policy.');
      return;
    }

    const goalsToSubmit = selectedGoals.length > 0 ? selectedGoals : [];

    setLoading(true);
    setErrorMsg('');
    try {
      const ok = await registerUser({
        name: fullName.trim(),
        email: email.trim(),
        password: password.trim(),
        age: parseInt(age, 10),
        gender: gender,
        place: place.trim(),
        preferred_language: preferredLanguage,
        wellness_goals: goalsToSubmit,
      });
      if (!ok) {
        setErrorMsg('Registration failed. Please check your inputs.');
      }
    } catch (e) {
      setErrorMsg('Registration failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper scrollable={true}>
      <Header
        title="Create Account"
        subtitle="Join Well-Being Wellness Center"
        showModuleTabBar={false}
        onBack={() => navigateTo('Screen01Splash')}
      />

      <View
        style={[
          styles.container,
          isTabletView && styles.tabletCardContainer,
          isTabletLandscape && styles.tabletCardContainerLandscape,
        ]}
        testID={isTabletView ? 'create-account-tablet-card' : 'create-account-container'}
      >
        {/* Brand Logo with Official WWC Logo */}
        <View style={styles.brandHeader}>
          <WellBeingLogo size="small" showSubtitle={true} useOfficialLogo={true} />
        </View>

        {/* Title */}
        <View style={styles.titleBox}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Start your wellness journey today</Text>
          <TouchableOpacity
            style={styles.demoFillBtn}
            onPress={fillDemoData}
            testID="btn-quick-demo"
            activeOpacity={0.7}
          >
            <Text style={styles.demoFillText}>⚡ Quick Demo Fill</Text>
          </TouchableOpacity>
        </View>

        {errorMsg ? (
          <View style={styles.errorBox} testID="register-error-msg">
            <Info size={14} color="#DC2626" style={{ marginRight: 6 }} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Registration Form Inputs */}
        <View style={styles.form}>
          {/* 1. Full Name */}
          <View
            style={[
              styles.inputContainer,
              focusedField === 'fullname' && styles.inputContainerFocused,
            ]}
          >
            <User
              size={18}
              color={focusedField === 'fullname' || fullName ? '#234733' : '#64748B'}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Full Name"
              placeholderTextColor="#94A3B8"
              value={fullName}
              onChangeText={setFullName}
              onFocus={() => setFocusedField('fullname')}
              onBlur={() => setFocusedField(null)}
              testID="input-fullname"
            />
          </View>

          {/* 2. Email Address */}
          <View
            style={[
              styles.inputContainer,
              focusedField === 'email' && styles.inputContainerFocused,
            ]}
          >
            <Mail
              size={18}
              color={focusedField === 'email' || email ? '#234733' : '#64748B'}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Email Address"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              autoCapitalize="none"
              keyboardType="email-address"
              testID="input-email"
            />
          </View>

          {/* 3. Password */}
          <View
            style={[
              styles.inputContainer,
              focusedField === 'password' && styles.inputContainerFocused,
            ]}
          >
            <Lock
              size={18}
              color={focusedField === 'password' || password ? '#234733' : '#64748B'}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              secureTextEntry={!showPass}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="password"
              testID="input-password"
            />
            <TouchableOpacity
              onPress={() => setShowPass(!showPass)}
              style={styles.eyeBtn}
              activeOpacity={0.7}
              testID="btn-toggle-password"
            >
              {showPass ? (
                <EyeOff size={18} color="#64748B" />
              ) : (
                <Eye size={18} color="#64748B" />
              )}
            </TouchableOpacity>
          </View>

          {/* 4 & 5. Age + Gender (Side-by-side in Tablet Landscape, stacked in Mobile & Tablet Portrait) */}
          <View style={isTabletLandscape ? styles.tabletTwoColRow : undefined}>
            {/* 4. Age Field (Direct numeric text input) */}
            <View
              style={[
                styles.inputContainer,
                isTabletLandscape && styles.tabletColHalf,
                focusedField === 'age' && styles.inputContainerFocused,
              ]}
            >
              <Calendar
                size={18}
                color={focusedField === 'age' || age ? '#234733' : '#64748B'}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.textInput}
                placeholder="Age"
                placeholderTextColor="#94A3B8"
                value={age}
                onChangeText={(text) => setAge(text.replace(/[^0-9]/g, ''))}
                onFocus={() => setFocusedField('age')}
                onBlur={() => setFocusedField(null)}
                keyboardType="numeric"
                maxLength={3}
                testID="input-age"
              />
              {age.length > 0 && (
                <TouchableOpacity onPress={() => setAge('')} style={styles.eyeBtn}>
                  <X size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {/* 5. Gender Selection Field (Interactive dropdown with 'Select Gender' placeholder) */}
            <View style={[styles.fieldWrapper, isTabletLandscape && styles.tabletColHalf]}>
              <TouchableOpacity
                style={[
                  styles.inputContainer,
                  showGenderModal && styles.inputContainerActive,
                ]}
                onPress={() => toggleDropdown('gender')}
                testID="gender-selector"
                activeOpacity={0.8}
              >
                <UserCircle2 size={18} color={gender ? '#234733' : '#64748B'} style={styles.inputIcon} />
                <Text
                  style={[styles.selectInputText, !gender && styles.selectInputPlaceholder]}
                  testID="gender-current-val"
                >
                  {gender || 'Select Gender'}
                </Text>
                <ChevronDown
                  size={18}
                  color="#64748B"
                  style={[showGenderModal && { transform: [{ rotate: '180deg' }] }]}
                />
              </TouchableOpacity>

              {/* Gender Options Dropdown */}
              {showGenderModal && (
                <View style={styles.dropdownContainer} testID="gender-dropdown">
                  {genderOptions.map((opt) => {
                    const isSelected = gender === opt.label;
                    return (
                      <TouchableOpacity
                        key={opt.label}
                        style={[styles.dropdownOptionRow, isSelected && styles.dropdownOptionRowActive]}
                        onPress={() => {
                          setGender(opt.label);
                          setShowGenderModal(false);
                        }}
                        testID={`gender-option-${opt.label}`}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.dropdownOptionIcon}>{opt.icon}</Text>
                        <Text style={[styles.dropdownOptionText, isSelected && styles.dropdownOptionTextActive]}>
                          {opt.label}
                        </Text>
                        {isSelected && <Check size={16} color="#234733" strokeWidth={3} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          </View>

          {/* 6. Place Field (Manual entry + Location icon + Suggestions) */}
          <View style={styles.fieldWrapper}>
            <View
              style={[
                styles.inputContainer,
                focusedField === 'place' && styles.inputContainerFocused,
              ]}
            >
              <MapPin size={18} color={place ? '#234733' : '#64748B'} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="Select Your Place"
                placeholderTextColor="#94A3B8"
                value={place}
                onChangeText={setPlace}
                onFocus={() => setFocusedField('place')}
                onBlur={() => setFocusedField(null)}
                testID="input-place-preference"
              />
              {place.length > 0 && (
                <TouchableOpacity onPress={() => setPlace('')} style={styles.eyeBtn}>
                  <X size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* 7. Preferred Language Field (Interactive dropdown + Suggestions) */}
          <View style={styles.fieldWrapper}>
            <TouchableOpacity
              style={[
                styles.inputContainer,
                showLanguageModal && styles.inputContainerActive,
              ]}
              onPress={() => toggleDropdown('language')}
              testID="language-selector"
              activeOpacity={0.8}
            >
              <Globe size={18} color={preferredLanguage ? '#234733' : '#64748B'} style={styles.inputIcon} />
              <View style={styles.languageDisplayCol}>
                <Text
                  style={[styles.selectInputText, !preferredLanguage && styles.selectInputPlaceholder]}
                  testID="language-current-val"
                >
                  {preferredLanguage || 'Select Your Preferred Language'}
                </Text>
              </View>
              <ChevronDown
                size={18}
                color="#64748B"
                style={[showLanguageModal && { transform: [{ rotate: '180deg' }] }]}
              />
            </TouchableOpacity>

            {/* Quick 3-Language Suggestion Chips (Kannada, Hindi, English) */}
            <View style={styles.inlineSuggestionsBox}>
              <Text style={styles.suggestionsTitle}>Suggested Languages:</Text>
              <View style={styles.suggestionChipsRow}>
                {languageOptions.map((opt) => {
                  const isMatch = !!preferredLanguage && preferredLanguage === opt.label;
                  return (
                    <TouchableOpacity
                      key={opt.label}
                      style={[styles.smallChip, isMatch && styles.smallChipActive]}
                      onPress={() => setPreferredLanguage(opt.label)}
                      activeOpacity={0.7}
                      testID={`chip-lang-${opt.label}`}
                    >
                      <Text style={[styles.smallChipText, isMatch && styles.smallChipTextActive]}>
                        {opt.label} ({opt.native})
                      </Text>
                      {isMatch && (
                        <Check size={11} color="#FFFFFF" strokeWidth={3} style={{ marginLeft: 3 }} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Language Options Dropdown */}
            {showLanguageModal && (
              <View style={styles.dropdownContainer} testID="language-dropdown">
                {languageOptions.map((opt) => {
                  const isSelected = !!preferredLanguage && preferredLanguage === opt.label;
                  return (
                    <TouchableOpacity
                      key={opt.label}
                      style={[styles.dropdownOptionRow, isSelected && styles.dropdownOptionRowActive]}
                      onPress={() => {
                        setPreferredLanguage(opt.label);
                        setShowLanguageModal(false);
                      }}
                      testID={`lang-option-${opt.label}`}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.dropdownOptionIcon}>{opt.icon}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dropdownOptionText, isSelected && styles.dropdownOptionTextActive]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.langNativeSubtitle}>{opt.native}</Text>
                      </View>
                      {isSelected && <Check size={16} color="#234733" strokeWidth={3} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        {/* Terms & Conditions Checkbox */}
        <TouchableOpacity
          style={styles.termsRow}
          onPress={() => setAgreeTerms(!agreeTerms)}
          testID="checkbox-terms"
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, agreeTerms && styles.checkboxActive]}>
            {agreeTerms && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
          </View>
          <Text style={styles.termsText}>
            I agree to the <Text style={styles.termsLink}>Terms & Conditions</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </TouchableOpacity>

        {/* Create Account Button */}
        <TouchableOpacity
          style={styles.createBtn}
          onPress={handleRegister}
          testID="btn-create-account"
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.createBtnText}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </Text>
          <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>

        {/* Footer Login Link */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigateTo('Screen03Login')}>
            <Text style={styles.footerLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    width: '100%',
    alignSelf: 'center',
  },
  tabletCardContainer: {
    width: '92%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 28,
    marginVertical: 22,
    shadowColor: '#193626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
  },
  tabletCardContainerLandscape: {
    maxWidth: 640,
    paddingHorizontal: 32,
    paddingTop: 20,
    paddingBottom: 24,
    marginVertical: 14,
  },
  tabletTwoColRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    zIndex: 40,
  },
  tabletColHalf: {
    flex: 1,
    minWidth: 0,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 8,
  },
  titleBox: {
    alignItems: 'center',
    marginVertical: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C2B22',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  demoFillBtn: {
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#CBE8CE',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginTop: 8,
  },
  demoFillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#234733',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  form: {
    gap: 12,
    marginVertical: 8,
  },
  fieldWrapper: {
    position: 'relative',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  inputContainerFocused: {
    borderColor: '#234733',
    shadowColor: '#234733',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  inputContainerActive: {
    borderColor: '#234733',
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingVertical: 0,
    paddingHorizontal: 0,
    height: '100%',
  },
  selectInputText: {
    flex: 1,
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '500',
  },
  selectInputPlaceholder: {
    color: '#94A3B8',
    fontWeight: '400',
  },
  eyeBtn: {
    padding: 6,
    marginLeft: 4,
  },
  dropdownContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    marginTop: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 10,
  },
  dropdownScrollList: {
    maxHeight: 190,
  },
  dropdownOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownOptionRowActive: {
    backgroundColor: '#EBF2EA',
  },
  dropdownOptionIcon: {
    fontSize: 15,
    width: 22,
    textAlign: 'center',
  },
  dropdownOptionText: {
    flex: 1,
    fontSize: 13.5,
    color: '#1E293B',
    fontWeight: '500',
  },
  dropdownOptionTextActive: {
    color: '#234733',
    fontWeight: '700',
  },
  inlineSuggestionsBox: {
    marginTop: 5,
    paddingLeft: 4,
  },
  suggestionsTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  suggestionChipsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    paddingVertical: 2,
  },
  smallChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F6F1',
    borderWidth: 1,
    borderColor: '#D4EAD4',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  smallChipActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  smallChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  smallChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  languageDisplayCol: {
    flex: 1,
    justifyContent: 'center',
  },
  langNativeSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    paddingHorizontal: 4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxActive: {
    backgroundColor: '#234733',
  },
  termsText: {
    fontSize: 12,
    color: '#334155',
    flex: 1,
    lineHeight: 18,
  },
  termsLink: {
    color: '#234733',
    fontWeight: '700',
  },
  createBtn: {
    backgroundColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 10,
    marginTop: 14,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  createBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  footerText: {
    fontSize: 13,
    color: '#64748B',
  },
  footerLink: {
    fontSize: 13,
    color: '#234733',
    fontWeight: '700',
  },
});
