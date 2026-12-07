import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { X, Calendar, Clock, CheckCircle } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export const BookCoachModal = () => {
  const { activeModal, closeModal, selectedCoachForBooking, bookCoach } = useApp();
  const [selectedDate, setSelectedDate] = useState('Tomorrow, 10:00 AM');
  const [sessionType, setSessionType] = useState('1-on-1 Consultation');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  if (activeModal !== 'BookCoach') return null;

  const coach = selectedCoachForBooking || {
    name: 'Priya Sharma',
    title: 'Senior Wellness Coach',
  };

  const dates = [
    'Tomorrow, 10:00 AM',
    'Tomorrow, 02:00 PM',
    'Saturday, 11:30 AM',
    'Monday, 04:00 PM',
  ];

  const handleBook = async () => {
    await bookCoach(coach.id || 'coach_priya', selectedDate, '10:00 AM', notes);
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
              <Text style={styles.title}>Book Consultation</Text>
              <Text style={styles.subtitle}>with {coach.name}</Text>
            </View>
            <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {confirmed ? (
            <View style={styles.successBox}>
              <CheckCircle size={48} color={colors.primary} />
              <Text style={styles.successTitle}>Booking Confirmed!</Text>
              <Text style={styles.successDesc}>Your session has been scheduled with {coach.name}.</Text>
            </View>
          ) : (
            <View style={styles.body}>
              <Text style={styles.label}>Select Date & Time</Text>
              <View style={styles.dateGrid}>
                {dates.map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.dateChip, selectedDate === d && styles.dateChipActive]}
                    onPress={() => setSelectedDate(d)}
                  >
                    <Clock size={14} color={selectedDate === d ? '#FFFFFF' : colors.primary} />
                    <Text style={[styles.dateText, selectedDate === d && styles.dateTextActive]}>
                      {d}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Session Focus / Questions (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Diet adjustments, plateau breaking..."
                placeholderTextColor={colors.secondaryText}
                value={notes}
                onChangeText={setNotes}
                multiline
              />

              <TouchableOpacity style={styles.submitBtn} onPress={handleBook} activeOpacity={0.8}>
                <Text style={styles.submitText}>Confirm Booking</Text>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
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
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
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
  dateGrid: {
    gap: 8,
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    backgroundColor: '#F7F6F1',
  },
  dateChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dateText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
  },
  dateTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E6E3DA',
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    color: colors.text,
    minHeight: 70,
    textAlignVertical: 'top',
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

