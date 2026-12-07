import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { ArrowRight, Calendar, Check, Gift } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen07MembershipPlan = () => {
  const { navigateTo, selectedPlan, selectMembershipPlan } = useApp();
  const [activePlan, setActivePlan] = useState<string>(selectedPlan || 'plan_1m');

  const plans = [
    {
      id: 'plan_1m',
      title: '1 Month Plan',
      price: '₹4,939',
      tag: '25-Day Programme Included',
      hasTagIcon: true,
    },
    {
      id: 'plan_3m',
      title: '3 Months Plan',
      price: '₹13,999',
      tag: 'Save 5%',
      hasTagIcon: false,
    },
    {
      id: 'plan_6m',
      title: '6 Months Plan',
      price: '₹26,999',
      tag: 'Save 15%',
      hasTagIcon: false,
    },
  ];

  const handleContinue = async () => {
    await selectMembershipPlan(activePlan);
    navigateTo('Screen08MembershipBenefits');
  };

  return (
    <ScreenWrapper scrollable={true}>
      <Header
        title="Membership Plans"
        subtitle="Select your personalized wellness tier"
        showModuleTabBar={false}
        onBack={() => navigateTo('Screen06FreeTrial')}
      />

      <View style={styles.container}>
        {/* Gift Box Hero Illustration */}
        <View style={styles.giftWrapper}>
          <Image
            source={images.giftBox}
            style={styles.giftImage}
            resizeMode="contain"
          />
        </View>

        {/* Title & Subtitle */}
        <View style={styles.titleBox}>
          <Text style={styles.heading}>Choose Your{'\n'}Membership Plan</Text>
          <Text style={styles.subtitle}>Pick a plan that fits your goals & lifestyle</Text>
        </View>

        {/* Plan Selection Cards */}
        <View style={styles.plansList}>
          {plans.map((p) => {
            const isSelected = activePlan === p.id;
            return (
              <TouchableOpacity
                key={p.id}
                testID={`plan-card-${p.id}`}
                style={[styles.planCard, isSelected && styles.planCardSelected]}
                onPress={() => setActivePlan(p.id)}
                activeOpacity={0.82}
              >
                {/* Left Calendar Icon Box */}
                <View style={[styles.calendarIconBox, isSelected && styles.calendarIconBoxSelected]}>
                  <Calendar size={22} color="#234733" strokeWidth={2.4} />
                </View>

                {/* Plan Info */}
                <View style={styles.planInfoCol}>
                  <Text style={styles.planTitle}>{p.title}</Text>
                  <Text style={styles.planPrice}>{p.price}</Text>

                  {/* Savings / Program Included Tag */}
                  <View style={styles.tagBadge}>
                    {p.hasTagIcon && <Gift size={11} color="#234733" style={{ marginRight: 4 }} />}
                    <Text style={styles.tagBadgeText}>{p.tag}</Text>
                  </View>
                </View>

                {/* Right Radio / Checkmark Circle */}
                <View
                  testID={`plan-radio-${p.id}`}
                  style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}
                >
                  {isSelected && <Check size={14} color="#FFFFFF" strokeWidth={3.4} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bottom CTA Button */}
        <TouchableOpacity
          testID="membership-continue-btn"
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
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 22,
    paddingBottom: 32,
    alignItems: 'center',
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  giftWrapper: {
    width: 140,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  giftImage: {
    width: '100%',
    height: '100%',
  },
  titleBox: {
    alignItems: 'center',
    marginBottom: 20,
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
  },
  plansList: {
    width: '100%',
    gap: 12,
    marginBottom: 26,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  planCardSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#234733',
    borderWidth: 1.8,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  calendarIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  calendarIconBoxSelected: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  planInfoCol: {
    flex: 1,
  },
  planTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  planPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginVertical: 3,
    letterSpacing: -0.5,
  },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EBF2EA',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 2,
  },
  tagBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#234733',
  },
  radioCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.8,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioCircleSelected: {
    backgroundColor: '#234733',
    borderColor: '#234733',
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 2,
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
});
