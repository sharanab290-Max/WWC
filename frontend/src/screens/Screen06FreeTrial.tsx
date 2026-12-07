import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { ArrowRight, Check } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen06FreeTrial = () => {
  const { navigateTo, activateTrial } = useApp();

  const benefits = [
    'Experience a personalised plan',
    'Access to tracking & analytics',
    'Talk to a wellness coach',
    'Explore meal & workout guidance',
  ];

  const handleStartTrial = async () => {
    await activateTrial();
    navigateTo('Screen07MembershipPlan');
  };

  return (
    <ScreenWrapper scrollable={true}>
      <Header
        title="3-Day Free Trial"
        subtitle="Experience personalized wellness care"
        showModuleTabBar={false}
        onBack={() => navigateTo('Screen05WellnessGoals')}
      />

      <View style={styles.container}>
        {/* Gift Box with Golden Rays & Organic Leaves */}
        <View style={styles.heroSection}>
          {/* Subtle golden sunburst glow backdrop */}
          <View style={styles.sunburstGlow} />

          <View style={styles.giftWrapper}>
            <Image
              source={images.giftBox}
              style={styles.giftImage}
              resizeMode="contain"
            />
            {/* Realistic "FREE TRIAL" tag overlay if not in base art */}
            <View style={styles.freeTrialTag}>
              <Text style={styles.freeTrialTagText}>FREE{'\n'}TRIAL</Text>
            </View>
          </View>
        </View>

        {/* Heading */}
        <View style={styles.titleBox}>
          <Text style={styles.headingTop}>Get 2 Days</Text>
          <Text style={styles.headingBottom}>Free Trial</Text>
        </View>

        {/* Benefits Checklist */}
        <View style={styles.benefitsList}>
          {benefits.map((b, idx) => (
            <View key={idx} style={styles.benefitRow}>
              <View style={styles.checkCircle}>
                <Check size={14} color="#FFFFFF" strokeWidth={3.2} />
              </View>
              <Text style={styles.benefitText}>{b}</Text>
            </View>
          ))}
        </View>

        {/* Bottom CTA Button */}
        <TouchableOpacity
          testID="start-free-trial-btn"
          style={styles.startBtn}
          onPress={handleStartTrial}
          activeOpacity={0.88}
        >
          <Text style={styles.startBtnText}>Start 2 Days Free Trial</Text>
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
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  heroSection: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 190,
    marginTop: 10,
    marginBottom: 8,
  },
  sunburstGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#FEF8EA',
  },
  giftWrapper: {
    width: 200,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  giftImage: {
    width: '100%',
    height: '100%',
  },
  freeTrialTag: {
    position: 'absolute',
    right: 12,
    bottom: 24,
    backgroundColor: '#FDE68A',
    borderWidth: 1.5,
    borderColor: '#DF7836',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    transform: [{ rotate: '12deg' }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  freeTrialTagText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#78350F',
    textAlign: 'center',
    lineHeight: 11,
    letterSpacing: 0.5,
  },
  titleBox: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 26,
  },
  headingTop: {
    fontSize: 34,
    fontWeight: '800',
    color: '#064E3B',
    textAlign: 'center',
    lineHeight: 38,
    letterSpacing: -0.5,
  },
  headingBottom: {
    fontSize: 34,
    fontWeight: '800',
    color: '#16A34A',
    textAlign: 'center',
    lineHeight: 38,
    letterSpacing: -0.5,
  },
  benefitsList: {
    width: '100%',
    gap: 16,
    marginBottom: 36,
    paddingHorizontal: 8,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  benefitText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },
  startBtn: {
    width: '100%',
    backgroundColor: '#0F5128',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 30,
    gap: 10,
    shadowColor: '#0F5128',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  startBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  bottomWaveContainer: {
    width: '100%',
    height: 30,
    overflow: 'hidden',
    marginTop: 18,
    alignItems: 'center',
  },
  bottomWaveShape: {
    width: '85%',
    maxWidth: 420,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EBF2EA',
    opacity: 0.6,
  },
});
