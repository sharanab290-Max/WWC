import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { X, Droplet, Activity, Footprints, Utensils, CheckCircle } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export const LogActivityModal = () => {
  const { activeModal, closeModal, logActivityItem } = useApp();
  const [selectedType, setSelectedType] = useState('water');
  const [amount, setAmount] = useState('0.5');

  if (activeModal !== 'LogActivity') return null;

  const activityTypes = [
    { id: 'water', label: 'Water (L)', icon: Droplet, defaultAmount: '0.5' },
    { id: 'exercise', label: 'Exercise (min)', icon: Activity, defaultAmount: '30' },
    { id: 'steps', label: 'Steps', icon: Footprints, defaultAmount: '2000' },
  ];

  const handleSelectType = (id: string, defAmt: string) => {
    setSelectedType(id);
    setAmount(defAmt);
  };

  const handleSubmit = async () => {
    await logActivityItem(selectedType, parseFloat(amount) || 1);
    closeModal();
  };

  return (
    <Modal visible={true} transparent={true} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Log Daily Activity</Text>
              <Text style={styles.subtitle}>Boost your daily completion score</Text>
            </View>
            <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.typeRow}>
            {activityTypes.map((t) => {
              const Icon = t.icon;
              const isSelected = selectedType === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.typeBtn, isSelected && styles.typeBtnActive]}
                  onPress={() => handleSelectType(t.id, t.defaultAmount)}
                >
                  <Icon size={20} color={isSelected ? '#FFFFFF' : colors.primary} />
                  <Text style={[styles.typeText, isSelected && styles.typeTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Amount to Add</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Amount"
          />

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.8}>
            <Text style={styles.submitText}>Save Activity</Text>
          </TouchableOpacity>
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
  typeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    backgroundColor: '#F7F6F1',
    gap: 6,
  },
  typeBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },
  typeTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E6E3DA',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: '#F9FCF9',
    marginBottom: 16,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

