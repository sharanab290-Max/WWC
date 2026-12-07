import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Calendar, CheckCircle2, Clock, CalendarDays, Plus } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen14FollowUpPlan = () => {
  const { navigateTo, followups, openModal } = useApp();

  const sessions = followups.length > 0 ? followups : [
    {
      id: 'fol_1',
      title: 'Day 3 – Initial Check-in',
      day_milestone: 3,
      session_date: 'Mar 03, 2026',
      session_time: '11:00 AM',
      status: 'Completed',
      desc: 'Review your start, plan adherence and initial progress.',
    },
    {
      id: 'fol_2',
      title: 'Day 7 – Progress Review',
      day_milestone: 7,
      session_date: 'Mar 07, 2026',
      session_time: '11:00 AM',
      status: 'Completed',
      desc: 'Track changes, address challenges and fine-tune your plan.',
    },
    {
      id: 'fol_3',
      title: 'Day 15 – Mid-Program Review',
      day_milestone: 15,
      session_date: 'Mar 15, 2026',
      session_time: '11:00 AM',
      status: 'Upcoming',
      desc: 'Assess your progress, update goals and boost results.',
    },
    {
      id: 'fol_4',
      title: 'Day 25 – Final Review',
      day_milestone: 25,
      session_date: 'Mar 25, 2026',
      session_time: '11:00 AM',
      status: 'Upcoming',
      desc: 'See your final results, celebrate achievements and plan the next phase.',
    },
  ];

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title="Your Follow-Up Plan"
        subtitle="Stay on track with regular coach check-ins"
        showBack={true}
        onBack={() => navigateTo('Screen16HomeDashboard')}
      />

      <View style={styles.container}>
        {/* Timeline list */}
        <View style={styles.list}>
          {sessions.map((s, idx) => {
            const isCompleted = s.status === 'Completed';
            return (
              <View key={s.id || idx} style={styles.itemRow}>
                {/* Node icon */}
                <View style={styles.nodeCol}>
                  <View style={[styles.nodeIcon, isCompleted && styles.nodeIconDone]}>
                    <CheckCircle2
                      size={18}
                      color={isCompleted ? colors.primary : '#A4CCA4'}
                      strokeWidth={isCompleted ? 2.5 : 1.5}
                    />
                  </View>
                  {idx < sessions.length - 1 && <View style={styles.nodeLine} />}
                </View>

                {/* Session Card */}
                <View style={[styles.card, isCompleted ? styles.cardDone : styles.cardUpcoming]}>
                  <View style={styles.cardTop}>
                    <Text style={styles.cardTitle}>{s.title}</Text>
                    <View style={[styles.statusBadge, isCompleted ? styles.badgeDone : styles.badgeUpcoming]}>
                      <Text style={[styles.statusText, isCompleted ? styles.statusTextDone : styles.statusTextUpcoming]}>
                        {s.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Calendar size={13} color={colors.secondaryText} />
                      <Text style={styles.metaText}>{s.session_date}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Clock size={13} color={colors.secondaryText} />
                      <Text style={styles.metaText}>{s.session_time}</Text>
                    </View>
                  </View>

                  <Text style={styles.cardDesc}>{s.desc || s.description}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Schedule Button */}
        <TouchableOpacity
          style={styles.scheduleBtn}
          onPress={() => openModal('ScheduleFollowup')}
          activeOpacity={0.85}
        >
          <CalendarDays size={20} color="#FFFFFF" />
          <Text style={styles.scheduleBtnText}>Schedule Follow-Up</Text>
        </TouchableOpacity>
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
  list: {
    marginBottom: 20,
  },
  itemRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  nodeCol: {
    width: 32,
    alignItems: 'center',
    marginRight: 10,
    paddingTop: 12,
  },
  nodeIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  nodeIconDone: {
    backgroundColor: '#EBF2EA',
  },
  nodeLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#D2E7D2',
    marginVertical: 4,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardDone: {
    backgroundColor: '#FAFDFB',
  },
  cardUpcoming: {
    backgroundColor: '#FFFFFF',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeDone: {
    backgroundColor: '#EBF2EA',
  },
  badgeUpcoming: {
    backgroundColor: '#FEF3C7',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusTextDone: {
    color: colors.primary,
  },
  statusTextUpcoming: {
    color: '#B45309',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: colors.secondaryText,
    fontWeight: '500',
  },
  cardDesc: {
    fontSize: 12,
    color: colors.secondaryText,
    lineHeight: 16,
  },
  scheduleBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  scheduleBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

