import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { ArrowRight, Scale, Apple, Activity, Flower2, ChevronLeft, ShieldCheck } from 'lucide-react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { WellBeingLogo } from '../components/WellBeingLogo';
import { TeaLeavesTopRight } from '../components/DecorativeLeaves';

export const Screen02Welcome = () => {
  const { navigateTo } = useApp();

  const features = [
    { title: 'Weight\nManagement', icon: Scale, color: '#234733' },
    { title: 'Nutrition\nPlanning', icon: Apple, color: '#234733' },
    { title: 'Fitness\n& Activity', icon: Activity, color: '#234733' },
    { title: 'Overall\nWellness', icon: Flower2, color: '#234733' },
  ];

  return (
    <ScreenWrapper scrollable={false} hideFloatingNav={true}>
      <View style={styles.container}>
        {/* Full-Bleed Nature Lifestyle Background Photo (Edge-to-Edge, NOT in a box!) */}
        <Image
          source={images.welcomeHero}
          style={styles.fullScreenBackground}
          resizeMode="cover"
        />

        {/* Soft top gradient wash for logo clarity */}
        <View style={styles.topWashOverlay} pointerEvents="none">
          <Svg width="100%" height={130} viewBox="0 0 100 130" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="topWashGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.8} />
                <Stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.4} />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100" height="130" fill="url(#topWashGrad)" />
          </Svg>
        </View>

        {/* Subtle decorative tea leaves in top-right */}
        <TeaLeavesTopRight size={80} opacity={0.75} />

        {/* Bottom soft decorative curved wave */}
        <View style={styles.bottomWaveOverlay} pointerEvents="none">
          <Svg width="100%" height={85} viewBox="0 0 400 85" preserveAspectRatio="none" fill="none">
            <Defs>
              <LinearGradient id="welcomeWaveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.0} />
                <Stop offset="40%" stopColor="#F7F6F1" stopOpacity={0.75} />
                <Stop offset="100%" stopColor="#EBF5EC" stopOpacity={0.96} />
              </LinearGradient>
            </Defs>
            <Path
              d="M 0 35 Q 120 10 240 30 T 400 20 L 400 85 L 0 85 Z"
              fill="url(#welcomeWaveGrad)"
            />
          </Svg>
        </View>

        {/* Foreground Content Layout */}
        <View style={styles.contentWrap}>
          {/* Centered Brand Header with official WWC logo */}
          <View style={styles.topHeaderBar}>
            <View style={styles.backBtnPlaceholder} />

            <View style={styles.topHeader}>
              <WellBeingLogo size="small" showSubtitle={true} useOfficialLogo={true} />
            </View>

            <TouchableOpacity
              style={styles.adminHeaderBadge}
              onPress={() => navigateTo('ScreenAdminLogin')}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Admin Portal"
            >
              <ShieldCheck size={13} color="#234733" />
              <Text style={styles.adminHeaderBadgeText}>Admin</Text>
            </TouchableOpacity>
          </View>

          {/* Inspirational Text directly on the lifestyle nature scene */}
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroHeading}>
              A Healthier,{'\n'}Happier You
            </Text>
            <Text style={styles.heroSub}>
              Personalised guidance for{'\n'}weight, fitness, nutrition{'\n'}and overall wellness.
            </Text>
          </View>

          {/* Bottom Area: 4 Feature Pillars, Primary CTA */}
          <View style={styles.bottomArea}>
            {/* 4 Feature Cards Row in White Cards */}
            <View style={styles.featuresRow}>
              {features.map((f, idx) => {
                const Icon = f.icon;
                return (
                  <View key={idx} style={styles.featurePillar}>
                    <View style={styles.pillarIconWrap}>
                      <Icon size={18} color={f.color} strokeWidth={2.4} />
                    </View>
                    <Text style={styles.pillarTitle}>{f.title}</Text>
                  </View>
                );
              })}
            </View>

            {/* Primary Get Started Button */}
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigateTo('Screen04CreateAccount')}
              testID="btn-welcome-get-started"
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>Get Started</Text>
              <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.6} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#0D3818',
    height: '100%',
  },
  fullScreenBackground: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
    ...(Platform.OS === 'web'
      ? ({
          objectFit: 'cover',
          objectPosition: '78% 20%',
        } as any)
      : {}),
  },
  topWashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 130,
    zIndex: 2,
  },
  bottomWaveOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 85,
    zIndex: 2,
  },
  contentWrap: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    zIndex: 5,
    height: '100%',
  },
  topHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingTop: 8,
    paddingHorizontal: 4,
    zIndex: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  backBtnPlaceholder: {
    width: 36,
  },
  adminHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  adminHeaderBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#234733',
  },
  topHeader: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  heroTextWrap: {
    marginTop: 'auto',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  heroHeading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 34,
    marginBottom: 8,
    letterSpacing: -0.3,
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : 'serif',
    textShadowColor: 'rgba(0, 0, 0, 0.65)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 8,
  },
  heroSub: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
    lineHeight: 18.5,
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  bottomArea: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 12,
  },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
    marginBottom: 2,
  },
  featurePillar: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8F3E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    minHeight: 74,
  },
  pillarIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  pillarTitle: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 12.5,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#115E28',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 10,
    shadowColor: '#073B1B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
