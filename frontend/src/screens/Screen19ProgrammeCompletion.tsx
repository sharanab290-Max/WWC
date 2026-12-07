import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Share } from 'react-native';
import { Trophy, ArrowRight, Share2, CheckCircle2, TrendingDown, Calendar, Sparkles } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen19ProgrammeCompletion = () => {
  const { navigateTo } = useApp();

  const achievements = [
    'Completed 25-Day Programme',
    'Followed Nutrition & Workout Plan',
    'Improved Daily Habits',
    'Attended Wellness Marathon',
    'Participated in Family Wellness Session',
  ];

  const handleShare = async () => {
    try {
      await Share.share({
        message: "I did it! 🎉 I've successfully completed the 25-Day Programme with Well-Being Wellness Center, lost 4.5kg and built healthy lasting habits! #WellBeing #WellnessJourney",
      });
    } catch (e) {
      // Fallback
    }
  };

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header title="Programme Completion" onBack={() => navigateTo('Screen16HomeDashboard')} />

      <View style={styles.container}>
        {/* Brand Certification Seal */}
        <View style={styles.certSeal}>
          <Image source={images.wwcLogo} style={styles.sealLogo} resizeMode="contain" />
          <Text style={styles.sealText}>Official WWC Programme Complete</Text>
        </View>

        {/* Trophy Hero */}
        <View style={styles.trophyWrapper}>
          <Image
            source={images.trophy}
            style={styles.trophyImage}
            resizeMode="contain"
          />
        </View>

        {/* Title */}
        <View style={styles.titleBox}>
          <Text style={styles.heading}>Congratulations!</Text>
          <Text style={styles.subtitle}>
            You've Successfully Completed the{'\n'}25-Day Programme! 🎉
          </Text>
        </View>

        {/* Before / After Comparison */}
        <View style={styles.comparisonCard}>
          {/* Before */}
          <View style={styles.compareCol}>
            <Image
              source={images.beforeWeight}
              style={styles.comparePhoto}
              resizeMode="cover"
            />
            <Text style={styles.compareLabel}>Before</Text>
            <Text style={styles.compareVal}>87.0 kg</Text>
          </View>

          {/* Green transition arrow */}
          <View style={styles.arrowCircle}>
            <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.5} />
          </View>

          {/* After */}
          <View style={styles.compareCol}>
            <Image
              source={images.afterWeight}
              style={styles.comparePhoto}
              resizeMode="cover"
            />
            <Text style={styles.compareLabel}>After</Text>
            <Text style={styles.compareValAfter}>82.5 kg</Text>
          </View>
        </View>

        {/* 2 Milestone Badges */}
        <View style={styles.badgesRow}>
          <View style={styles.badgePill}>
            <TrendingDown size={16} color="#FFFFFF" />
            <Text style={styles.badgePillText}>-4.5 kg</Text>
          </View>
          <View style={styles.badgePillWhite}>
            <Calendar size={16} color={colors.primary} />
            <Text style={styles.badgePillWhiteText}>Achieved in 25 Days</Text>
          </View>
        </View>

        {/* Achievements Checklist */}
        <View style={styles.achievementsCard}>
          {achievements.map((item, idx) => (
            <View key={idx} style={styles.achievementRow}>
              <CheckCircle2 size={18} color={colors.primary} strokeWidth={2.5} />
              <Text style={styles.achievementText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Buttons */}
        <TouchableOpacity
          style={styles.continueBtn}
          onPress={() => navigateTo('Screen16HomeDashboard')}
          activeOpacity={0.85}
        >
          <Text style={styles.continueBtnText}>Continue Your Journey</Text>
          <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareBtn}
          onPress={handleShare}
          activeOpacity={0.8}
        >
          <Share2 size={18} color={colors.primary} />
          <Text style={styles.shareBtnText}>Share Achievement</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    alignItems: 'center',
    width: '100%',
    alignSelf: 'center',
  },
  certSeal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#CBE8CE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 8,
    marginBottom: 8,
  },
  sealLogo: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  sealText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.darkGreen,
  },
  trophyWrapper: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  trophyImage: {
    width: '100%',
    height: '100%',
  },
  titleBox: {
    alignItems: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.darkGreen,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  comparisonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 16,
    marginBottom: 14,
    width: '100%',
  },
  compareCol: {
    alignItems: 'center',
  },
  comparePhoto: {
    width: 105,
    height: 110,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F0F5F0',
    marginBottom: 6,
  },
  compareLabel: {
    fontSize: 11,
    color: colors.secondaryText,
    fontWeight: '600',
  },
  compareVal: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  compareValAfter: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
  },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  badgePillText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  badgePillWhite: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  badgePillWhiteText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  achievementsCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 20,
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  achievementText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  continueBtn: {
    width: '100%',
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 8,
    marginBottom: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  shareBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
});

