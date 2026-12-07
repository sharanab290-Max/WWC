import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Star, MessageCircle, Calendar, ChevronRight, Check, Camera } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen12CoachSupport = () => {
  const { navigateTo, openModal, verificationsData } = useApp();
  const [activeFilter, setActiveFilter] = useState<'my' | 'all' | 'specialties'>('my');

  const filterTabs = [
    { key: 'my', label: 'My Coach' },
    { key: 'all', label: 'All Coaches' },
    { key: 'specialties', label: 'Specialties' },
  ];

  const featuredCoach = {
    id: 'coach_priya',
    name: 'Priya Sharma',
    title: 'Senior Wellness Coach',
    rating: 4.9,
    sessions: '1.2K+ Sessions',
    tags: [
      { text: 'Weight Loss', type: 'green' },
      { text: 'Nutrition', type: 'purple' },
      { text: 'Lifestyle', type: 'peach' },
    ],
    avatar: images.priyaCoach,
  };

  const otherCoaches = [
    {
      id: 'coach_rahul',
      name: 'Rahul Verma',
      title: 'Fitness Coach',
      rating: 4.8,
      tags: [
        { text: 'Exercise', type: 'green' },
        { text: 'Strength', type: 'green' },
      ],
      avatar: images.coachRahul,
    },
    {
      id: 'coach_neha',
      name: 'Neha Patil',
      title: 'Nutrition Specialist',
      rating: 4.9,
      tags: [
        { text: 'Diet Plan', type: 'green' },
        { text: 'PCOS', type: 'peach' },
        { text: 'Weight Loss', type: 'green' },
      ],
      avatar: images.coachNeha,
    },
    {
      id: 'coach_arjun',
      name: 'Arjun Desai',
      title: 'Lifestyle Coach',
      rating: 4.8,
      tags: [
        { text: 'Habit Building', type: 'green' },
        { text: 'Mindset', type: 'green' },
      ],
      avatar: images.coachArjun,
    },
  ];

  const renderTag = (tag: { text: string; type: string }, idx: number) => {
    let bgStyle = styles.tagGreen;
    let textStyle = styles.tagTextGreen;

    if (tag.type === 'purple') {
      bgStyle = styles.tagPurple;
      textStyle = styles.tagTextPurple;
    } else if (tag.type === 'peach') {
      bgStyle = styles.tagPeach;
      textStyle = styles.tagTextPeach;
    }

    return (
      <View key={idx} style={[styles.tagPill, bgStyle]}>
        <Text style={[styles.tagPillText, textStyle]}>{tag.text}</Text>
      </View>
    );
  };

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true} hideFloatingNav={true}>
      <Header
        title="Your Wellness Coaches"
        subtitle="A team of experts to guide you at every step."
        showBack={true}
        centerTitle={true}
        onBack={() => navigateTo('Screen16HomeDashboard')}
      />

      <View style={styles.container}>
        {/* Filter Tabs */}
        <View style={styles.filterRow}>
          {filterTabs.map((f) => {
            const isActive = activeFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setActiveFilter(f.key as any)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Featured Coach Card */}
        <View style={styles.featuredCard}>
          <View style={styles.featuredTopRow}>
            {/* Portrait Image */}
            <View style={styles.portraitWrap}>
              <Image
                source={featuredCoach.avatar}
                style={styles.featuredPortrait}
                resizeMode="cover"
              />
            </View>

            {/* Coach Details */}
            <View style={styles.featuredMeta}>
              <View style={styles.nameRow}>
                <Text style={styles.featuredName}>{featuredCoach.name}</Text>
                <View style={styles.verifiedCircle}>
                  <Check size={9} color="#FFFFFF" strokeWidth={3.5} />
                </View>
              </View>

              <Text style={styles.featuredTitle}>{featuredCoach.title}</Text>

              <View style={styles.ratingRow}>
                <Star size={13} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.ratingScore}>{featuredCoach.rating}</Text>
                <Text style={styles.ratingSessions}>({featuredCoach.sessions})</Text>
              </View>

              {/* Tags */}
              <View style={styles.tagsRow}>
                {featuredCoach.tags.map(renderTag)}
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionBtnRow}>
            <TouchableOpacity
              style={styles.chatNowBtn}
              onPress={() => navigateTo('Screen11ChatCoach')}
              activeOpacity={0.8}
            >
              <MessageCircle size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={styles.chatNowText}>Chat Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bookSessionBtn}
              onPress={() => openModal('BookCoach', featuredCoach)}
              activeOpacity={0.8}
            >
              <Calendar size={16} color="#234733" strokeWidth={2.4} />
              <Text style={styles.bookSessionText}>Book Session</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Coach Evidence Verification Shortcut */}
        <TouchableOpacity
          style={styles.coachEvidenceBar}
          onPress={() => openModal('PhotoVerification', { view: 'coach_review' })}
          activeOpacity={0.8}
        >
          <View style={styles.coachEvidenceLeft}>
            <View style={styles.coachEvidenceIcon}>
              <Camera size={14} color="#FFFFFF" strokeWidth={2.4} />
            </View>
            <View>
              <Text style={styles.coachEvidenceTitle}>Review Member Photo Proofs</Text>
              <Text style={styles.coachEvidenceSub}>
                {verificationsData?.pending_count || 0} Pending Approvals • {verificationsData?.approved_count || 0} Verified
              </Text>
            </View>
          </View>
          <ChevronRight size={16} color="#234733" />
        </TouchableOpacity>

        {/* Other Coaches Header */}
        <Text style={styles.sectionHeading}>Other Expert Coaches</Text>

        {/* Other Coaches List */}
        <View style={styles.otherList}>
          {otherCoaches.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.otherCard}
              onPress={() => openModal('BookCoach', c)}
              activeOpacity={0.8}
            >
              <View style={styles.avatarWrap}>
                <Image source={c.avatar} style={styles.otherAvatar} resizeMode="cover" />
                <View style={styles.onlineBadge} />
              </View>

              <View style={styles.otherInfo}>
                <View style={styles.otherTopRow}>
                  <Text style={styles.otherName}>{c.name}</Text>
                  <View style={styles.otherRating}>
                    <Star size={12} color="#F59E0B" fill="#F59E0B" />
                    <Text style={styles.otherRatingText}>{c.rating}</Text>
                  </View>
                </View>

                <Text style={styles.otherTitle}>{c.title}</Text>

                <View style={styles.otherTagsRow}>
                  {c.tags.map(renderTag)}
                </View>
              </View>

              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    width: '100%',
    alignSelf: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    marginTop: 4,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  filterChipActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  featuredCard: {
    backgroundColor: '#F7F6F1',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E1EDE3',
    marginBottom: 18,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featuredTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  portraitWrap: {
    width: 78,
    height: 86,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#EAF5EC',
  },
  featuredPortrait: {
    width: '100%',
    height: '100%',
  },
  featuredMeta: {
    flex: 1,
    paddingLeft: 12,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  featuredName: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#173A24',
    letterSpacing: -0.2,
  },
  verifiedCircle: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredTitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
    marginBottom: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 5,
  },
  ratingScore: {
    fontSize: 12,
    fontWeight: '800',
    color: '#173A24',
  },
  ratingSessions: {
    fontSize: 11,
    color: '#64748B',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 8,
    borderWidth: 1,
  },
  tagPillText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  tagGreen: {
    backgroundColor: '#EBF2EA',
    borderColor: '#CBE8CE',
  },
  tagTextGreen: {
    color: '#234733',
  },
  tagPurple: {
    backgroundColor: '#F3EEFF',
    borderColor: '#E2D4FF',
  },
  tagTextPurple: {
    color: '#7C3AED',
  },
  tagPeach: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  tagTextPeach: {
    color: '#B45309',
  },
  actionBtnRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 10,
  },
  chatNowBtn: {
    flex: 1,
    backgroundColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  chatNowText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  bookSessionBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 12,
    gap: 6,
  },
  bookSessionText: {
    color: '#234733',
    fontSize: 13,
    fontWeight: '700',
  },
  coachEvidenceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EAF5EC',
    borderWidth: 1,
    borderColor: '#CCE6D0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  coachEvidenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  coachEvidenceIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachEvidenceTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#173A24',
  },
  coachEvidenceSub: {
    fontSize: 10.5,
    color: '#234733',
    fontWeight: '600',
    marginTop: 1,
  },
  sectionHeading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#173A24',
    marginBottom: 8,
    marginTop: 2,
  },
  otherList: {
    gap: 8,
  },
  otherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E8EFE8',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  avatarWrap: {
    position: 'relative',
    width: 44,
    height: 44,
  },
  otherAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EAF5EC',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  otherInfo: {
    flex: 1,
  },
  otherTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  otherName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#173A24',
  },
  otherRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  otherRatingText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#173A24',
  },
  otherTitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
    marginBottom: 3,
  },
  otherTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
});
