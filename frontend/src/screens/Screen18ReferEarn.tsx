import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Share, Platform } from 'react-native';
import {
  Copy,
  Share2,
  Check,
  Gift,
  Users,
  Award,
  Crown,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Flame,
  Droplet,
  Utensils,
} from 'lucide-react-native';
import { colors, shadows } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

const MILESTONE_LABELS = [
  '0/5 – Start Referring',
  '1/5 – One Friend Joined',
  '2/5 – Two Friends Joined',
  '3/5 – Three Friends Joined',
  '4/5 – One More to Go!',
  '5/5 – Reward Unlocked!',
];

export const Screen18ReferEarn = () => {
  const { navigateTo, referralData, refreshReferrals, redeemAchievementGift } = useApp();
  const [copied, setCopied] = useState(false);
  const [achFilter, setAchFilter] = useState<'all' | 'earned' | 'available' | 'redeemed'>('all');

  useEffect(() => {
    refreshReferrals();
  }, []);

  const inviteCode = referralData?.invite_code || 'WELL200';
  const referralLink = referralData?.referral_link || `https://wellbeingcoach.app/join?ref=${inviteCode}`;
  const totalReferred = referralData?.total_referred ?? 0;
  const paidCount = referralData?.successful_paid_count ?? 0;
  const pendingCount = referralData?.pending_count ?? 0;
  const completedCount = referralData?.completed_count ?? paidCount;
  const milestoneLabel =
    referralData?.progress_milestone_label ||
    MILESTONE_LABELS[Math.min(5, Math.max(0, paidCount))];
  const freeRenewalStatus = referralData?.free_renewal_status || (paidCount >= 5 ? 'Unlocked' : 'Locked');
  const freeRenewalUnlocked = Boolean(referralData?.free_renewal_unlocked) || paidCount >= 5;
  const freeRenewalRedeemed = Boolean(referralData?.free_renewal_redeemed);
  const freeRenewalMessage =
    referralData?.free_renewal_message ||
    (freeRenewalUnlocked
      ? 'Congratulations! You have successfully referred 5 friends. Your next membership renewal is FREE!'
      : `Refer ${Math.max(0, 5 - paidCount)} more friend(s) with a paid membership to unlock 1 FREE renewal.`);

  const referralsList: any[] = referralData?.referrals || [];
  const achievements: any[] = referralData?.achievements || [];

  const filteredAchievements = achievements.filter((a) =>
    achFilter === 'all' ? true : a.status === achFilter
  );

  const handleCopy = () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(inviteCode).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join Well-Being Wellness Center and transform your health! Use my referral code ${inviteCode} when signing up: ${referralLink}`,
      });
    } catch (e) {}
  };

  const getBadgeIcon = (iconName: string, color: string) => {
    switch (iconName) {
      case 'Flame':
        return <Flame size={20} color={color} />;
      case 'Droplet':
        return <Droplet size={20} color={color} />;
      case 'Utensils':
        return <Utensils size={20} color={color} />;
      case 'Crown':
        return <Crown size={20} color={color} />;
      default:
        return <Sparkles size={20} color={color} />;
    }
  };

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title="Achievements & Referrals"
        subtitle="Refer 5 Friends — Next Renewal FREE!"
        showBack={true}
        onBack={() => navigateTo('Screen16HomeDashboard')}
      />

      <View style={styles.container}>
        {/* Hero Offer Banner */}
        <View style={styles.heroBanner}>
          <Image source={images.giftBox} style={styles.giftImage} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <View style={styles.offerPill}>
              <Crown size={12} color="#92400E" />
              <Text style={styles.offerPillText}>SPECIAL REFERRAL REWARD</Text>
            </View>
            <Text style={styles.heroTitle}>
              Refer 5 Friends and Get Your Next Membership Renewal FREE!
            </Text>
          </View>
        </View>

        {/* Congratulatory Banner when 5/5 Unlocked */}
        {freeRenewalUnlocked && (
          <View style={styles.congratsCard} testID="banner-free-renewal-unlocked">
            <Award size={26} color="#FFFFFF" />
            <View style={{ flex: 1 }}>
              <Text style={styles.congratsTitle}>
                {freeRenewalRedeemed ? 'Free Renewal Applied!' : '5/5 Reward Unlocked!'}
              </Text>
              <Text style={styles.congratsText}>{freeRenewalMessage}</Text>
            </View>
          </View>
        )}

        {/* 5/5 Referral Progress Card */}
        <View style={styles.card}>
          <View style={styles.progressHeader}>
            <Text style={styles.cardTitle}>Referral Progress</Text>
            <View style={styles.milestoneBadge}>
              <Text style={styles.milestoneBadgeText} testID="text-milestone-label">
                {milestoneLabel}
              </Text>
            </View>
          </View>

          {/* 5-Segment Progress Bar */}
          <View style={styles.stepBarRow}>
            {[1, 2, 3, 4, 5].map((step) => {
              const filled = paidCount >= step;
              return (
                <View key={step} style={styles.stepCol}>
                  <View style={[styles.stepDot, filled && styles.stepDotFilled]}>
                    {filled ? (
                      <Check size={13} color="#FFFFFF" strokeWidth={3} />
                    ) : (
                      <Text style={styles.stepNum}>{step}</Text>
                    )}
                  </View>
                  <Text style={[styles.stepCaption, filled && { color: colors.primary, fontWeight: '800' }]}>
                    {step}/5
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{totalReferred}</Text>
              <Text style={styles.statLabel}>Total Referred</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: colors.primary }]}>{paidCount}</Text>
              <Text style={styles.statLabel}>Paid Members</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#DF7836' }]}>{pendingCount}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: freeRenewalUnlocked ? '#234733' : '#64748B', fontSize: 13 }]}>
                {freeRenewalStatus}
              </Text>
              <Text style={styles.statLabel}>Free Renewal</Text>
            </View>
          </View>

          <View style={styles.ruleNote}>
            <ShieldCheck size={14} color={colors.primary} />
            <Text style={styles.ruleNoteText}>
              Only unique friends whose WWC membership payment is verified count toward 5/5. Reward applies to your next renewal only (non-cashable).
            </Text>
          </View>
        </View>

        {/* Unique Referral Code & Share Link */}
        <View style={styles.card}>
          <Text style={styles.codeLabel}>Your Unique Referral Code</Text>
          <View style={styles.codeRow}>
            <Text style={styles.codeText} testID="text-referral-code">{inviteCode}</Text>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopy} activeOpacity={0.7}>
              {copied ? (
                <Check size={18} color={colors.primary} strokeWidth={3} />
              ) : (
                <Copy size={18} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            testID="btn-share-referral-link"
            style={styles.shareBtn}
            onPress={handleShare}
            activeOpacity={0.85}
          >
            <Share2 size={18} color="#FFFFFF" />
            <Text style={styles.shareBtnText}>Share Referral Link</Text>
          </TouchableOpacity>
        </View>

        {/* Your Achievements & Rewards Section */}
        <View style={styles.card}>
          <View style={styles.achHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Award size={20} color={colors.primary} />
              <Text style={styles.cardTitle}>Your Achievements & Rewards</Text>
            </View>
          </View>

          {/* Filter Pills */}
          <View style={styles.filterRow}>
            {[
              { key: 'all', label: 'All' },
              { key: 'earned', label: 'Earned Gifts' },
              { key: 'available', label: 'Available' },
              { key: 'redeemed', label: 'Redeemed' },
            ].map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterPill, achFilter === f.key && styles.filterPillActive]}
                onPress={() => setAchFilter(f.key as any)}
              >
                <Text style={[styles.filterText, achFilter === f.key && styles.filterTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ gap: 10, marginTop: 10 }}>
            {filteredAchievements.length === 0 ? (
              <Text style={{ fontSize: 13, color: colors.secondaryText, textAlign: 'center', paddingVertical: 14 }}>
                No rewards in this category yet. Keep completing wellness milestones!
              </Text>
            ) : (
              filteredAchievements.map((ach) => (
                <View key={ach.id} style={styles.achCard}>
                  <View style={[styles.achIconBox, { backgroundColor: `${ach.badge_color || '#234733'}18` }]}>
                    {getBadgeIcon(ach.badge_icon, ach.badge_color || colors.primary)}
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <Text style={styles.achTitle}>{ach.title}</Text>
                      <View
                        style={[
                          styles.statusTag,
                          ach.status === 'earned' && { backgroundColor: '#DCFCE7' },
                          ach.status === 'redeemed' && { backgroundColor: '#E0F2FE' },
                          ach.status === 'available' && { backgroundColor: '#F1F5F9' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusTagText,
                            ach.status === 'earned' && { color: '#234733' },
                            ach.status === 'redeemed' && { color: '#0369A1' },
                            ach.status === 'available' && { color: '#475569' },
                          ]}
                        >
                          {ach.status === 'earned' ? 'Earned' : ach.status === 'redeemed' ? 'Redeemed' : 'Available'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.achGift}>🎁 Gift: {ach.gift_name}</Text>
                    <Text style={styles.achCriteria}>Eligibility: {ach.eligibility_criteria}</Text>
                    {ach.status === 'earned' && (
                      <TouchableOpacity
                        style={styles.claimBtn}
                        onPress={() => redeemAchievementGift(ach.id)}
                      >
                        <Gift size={13} color="#FFFFFF" />
                        <Text style={styles.claimBtnText}>Claim Gift</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Referral Tracking List */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Referral Tracking ({completedCount} Completed / {pendingCount} Pending)</Text>
          {referralsList.length === 0 ? (
            <Text style={{ fontSize: 13, color: colors.secondaryText, marginTop: 8 }}>
              Share your referral code to invite friends and track their membership status here.
            </Text>
          ) : (
            <View style={{ marginTop: 10 }}>
              {referralsList.map((r, idx) => {
                const isPaid = !r.fraud_flag && (r.payment_verified === 1 || r.status === 'Completed (Paid)');
                const isFraud = Boolean(r.fraud_flag);
                return (
                  <View key={r.id || idx} style={styles.historyRow}>
                    <View>
                      <Text style={styles.friendName}>{r.friend_name}</Text>
                      <Text style={{ fontSize: 11, color: colors.secondaryText }}>
                        {String(r.created_at || '').slice(0, 10)}
                      </Text>
                    </View>
                    {isFraud ? (
                      <Text style={styles.rewardFraud}>Flagged</Text>
                    ) : isPaid ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={14} color={colors.primary} />
                        <Text style={styles.rewardEarned}>Paid Verified</Text>
                      </View>
                    ) : (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Clock size={14} color="#DF7836" />
                        <Text style={styles.rewardPending}>Pending Payment</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 12,
  },
  giftImage: {
    width: 72,
    height: 72,
  },
  offerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 6,
  },
  offerPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
  },
  heroTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.darkGreen,
    lineHeight: 21,
  },
  congratsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 16,
    ...shadows.button,
  },
  congratsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  congratsText: {
    fontSize: 12.5,
    color: '#ECFDF5',
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    ...shadows.card,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  milestoneBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  milestoneBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#234733',
  },
  stepBarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  stepCol: {
    alignItems: 'center',
    gap: 4,
  },
  stepDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotFilled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stepNum: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  stepCaption: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.secondaryText,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FAFDFA',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
    textAlign: 'center',
  },
  ruleNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
  },
  ruleNoteText: {
    flex: 1,
    fontSize: 11,
    color: '#234733',
    lineHeight: 15,
  },
  codeLabel: {
    fontSize: 12,
    color: colors.secondaryText,
    textAlign: 'center',
    marginBottom: 8,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7FCF7',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 16,
    marginBottom: 14,
  },
  codeText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkGreen,
    letterSpacing: 2,
  },
  copyBtn: {
    padding: 4,
  },
  shareBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 28,
    gap: 8,
    ...shadows.button,
  },
  shareBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  achHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
  },
  filterPillActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  achCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FAFDFA',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    borderRadius: 14,
    padding: 12,
  },
  achIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  achTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.text,
    flex: 1,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusTagText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  achGift: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  achCriteria: {
    fontSize: 11.5,
    color: colors.secondaryText,
    marginTop: 2,
  },
  claimBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.darkGreen,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    marginTop: 8,
  },
  claimBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F5F0',
  },
  friendName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.text,
  },
  rewardEarned: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  rewardPending: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DF7836',
  },
  rewardFraud: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626',
  },
});
