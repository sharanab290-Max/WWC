import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { X, Calendar, CheckCircle } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export const ScheduleFollowupModal = () => {
  const { activeModal, closeModal, scheduleFollowUpSession } = useApp();
  const [title, setTitle] = useState('Day 15 - Mid-Program Review');
  const [sessionDate, setSessionDate] = useState('Mar 15, 2026');
  const [sessionTime, setSessionTime] = useState('11:00 AM');
  const [confirmed, setConfirmed] = useState(false);

  if (activeModal !== 'ScheduleFollowup') return null;

  const handleSchedule = async () => {
    await scheduleFollowUpSession(title, 15, sessionDate, sessionTime);
    setConfirmed(true);
    setTimeout(() => {
      setConfirmed(false);
      closeModal();
    }, 1500);
  };

  return (
    <Modal visible={true} transparent={true} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Schedule Follow-Up</Text>
              <Text style={styles.subtitle}>Stay on track with coach check-ins</Text>
            </View>
            <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {confirmed ? (
            <View style={styles.successBox}>
              <CheckCircle size={48} color={colors.primary} />
              <Text style={styles.successTitle}>Follow-Up Scheduled!</Text>
              <Text style={styles.successDesc}>
                {title} confirmed for {sessionDate} at {sessionTime}.
              </Text>
            </View>
          ) : (
            <View style={styles.body}>
              <Text style={styles.label}>Milestone Review Title</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Review Title"
              />

              <Text style={styles.label}>Session Date</Text>
              <TextInput
                style={styles.input}
                value={sessionDate}
                onChangeText={setSessionDate}
                placeholder="Date"
              />

              <Text style={styles.label}>Session Time</Text>
              <TextInput
                style={styles.input}
                value={sessionTime}
                onChangeText={setSessionTime}
                placeholder="Time"
              />

              <TouchableOpacity style={styles.submitBtn} onPress={handleSchedule} activeOpacity={0.8}>
                <Text style={styles.submitText}>Confirm Follow-Up</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 92, 43, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F6F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E6E3DA',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    color: colors.text,
    backgroundColor: '#F9FCF9',
  },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  successBox: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 10,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  successDesc: {
    fontSize: 13,
    color: colors.secondaryText,
    textAlign: 'center',
  },
});

