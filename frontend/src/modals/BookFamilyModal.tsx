import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { X, Users, Calendar, CheckCircle } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export const BookFamilyModal = () => {
  const { activeModal, closeModal, bookFamily } = useApp();
  const [selectedDate, setSelectedDate] = useState('Mar 28, 2026');
  const [selectedTime, setSelectedTime] = useState('04:00 PM');
  const [attendees, setAttendees] = useState('4');
  const [confirmed, setConfirmed] = useState(false);

  if (activeModal !== 'BookFamily') return null;

  const handleBook = async () => {
    await bookFamily(selectedDate, selectedTime, parseInt(attendees) || 4);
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
              <Text style={styles.title}>Book Family Session</Text>
              <Text style={styles.subtitle}>Wellness Living for you and your family</Text>
            </View>
            <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {confirmed ? (
            <View style={styles.successBox}>
              <CheckCircle size={48} color={colors.primary} />
              <Text style={styles.successTitle}>Family Session Booked!</Text>
              <Text style={styles.successDesc}>
                Scheduled for {selectedDate} at {selectedTime}. Invitation links sent to family members!
              </Text>
            </View>
          ) : (
            <View style={styles.body}>
              <Text style={styles.label}>Select Date</Text>
              <TextInput
                style={styles.input}
                value={selectedDate}
                onChangeText={setSelectedDate}
                placeholder="e.g. Mar 28, 2026"
              />

              <Text style={styles.label}>Select Time Slot</Text>
              <TextInput
                style={styles.input}
                value={selectedTime}
                onChangeText={setSelectedTime}
                placeholder="e.g. 04:00 PM"
              />

              <Text style={styles.label}>Number of Family Attendees</Text>
              <TextInput
                style={styles.input}
                value={attendees}
                onChangeText={setAttendees}
                keyboardType="numeric"
                placeholder="4"
              />

              <TouchableOpacity style={styles.submitBtn} onPress={handleBook} activeOpacity={0.8}>
                <Text style={styles.submitText}>Confirm Family Session</Text>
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

