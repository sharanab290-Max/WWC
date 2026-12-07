import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput } from 'react-native';
import { Users, Leaf, Utensils, Activity, MessageCircle, Calendar, Clock, ArrowRight, ChevronDown } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

export const Screen15FamilyWellness = () => {
  const { navigateTo, familyMembers, openModal } = useApp();
  const [selectedDate, setSelectedDate] = useState('Mar 28, 2026');
  const [selectedTime, setSelectedTime] = useState('04:00 PM');

  const highlights = [
    { title: 'Learn healthy habits together', icon: Leaf },
    { title: 'Family nutrition & meal planning', icon: Utensils },
    { title: 'Lifestyle coaching for the whole family', icon: Activity },
    { title: 'Q&A with wellness expert', icon: MessageCircle },
  ];

  return (
    <ScreenWrapper scrollable={true} showBottomNav={true}>
      <Header
        title="Wellness Living Family Session"
        subtitle="Bring your family on this wellness journey"
        showBack={true}
        onBack={() => navigateTo('Screen16HomeDashboard')}
      />

      <View style={styles.container}>
        {/* Family Hero Card */}
        <View style={styles.heroCard}>
          <Image
            source={images.familyHero}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        {/* Highlights List */}
        <View style={styles.highlightsCard}>
          {highlights.map((h, idx) => {
            const Icon = h.icon;
            return (
              <View key={idx} style={styles.highlightRow}>
                <View style={styles.iconCircle}>
                  <Icon size={16} color={colors.primary} />
                </View>
                <Text style={styles.highlightText}>{h.title}</Text>
              </View>
            );
          })}
        </View>

        {/* Booking Section */}
        <View style={styles.bookingBox}>
          <Text style={styles.bookingHeading}>Book Your Family Session</Text>

          <View style={styles.pickerRow}>
            {/* Date Picker */}
            <TouchableOpacity
              style={styles.pickerField}
              onPress={() => openModal('BookFamily')}
              activeOpacity={0.8}
            >
              <Calendar size={16} color={colors.secondaryText} />
              <View style={{ flex: 1 }}>
                <Text style={styles.pickerLabel}>Select Date</Text>
                <Text style={styles.pickerValue}>{selectedDate}</Text>
              </View>
              <ChevronDown size={16} color={colors.secondaryText} />
            </TouchableOpacity>

            {/* Time Picker */}
            <TouchableOpacity
              style={styles.pickerField}
              onPress={() => openModal('BookFamily')}
              activeOpacity={0.8}
            >
              <Clock size={16} color={colors.secondaryText} />
              <View style={{ flex: 1 }}>
                <Text style={styles.pickerLabel}>Select Time</Text>
                <Text style={styles.pickerValue}>{selectedTime}</Text>
              </View>
              <ChevronDown size={16} color={colors.secondaryText} />
            </TouchableOpacity>
          </View>

          {/* Family members registered banner */}
          <View style={styles.membersRow}>
            <Users size={16} color={colors.primary} />
            <Text style={styles.membersText}>
              Registered family: Sunita (Spouse), Aarav (Son), Ramachandra (Father)
            </Text>
          </View>

          {/* Book Button */}
          <TouchableOpacity
            style={styles.bookBtn}
            onPress={() => openModal('BookFamily')}
            activeOpacity={0.85}
          >
            <Users size={18} color="#FFFFFF" />
            <Text style={styles.bookBtnText}>Book Family Session</Text>
            <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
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
  heroCard: {
    width: '100%',
    height: 185,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  highlightsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  bookingBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  bookingHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  pickerField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FCF9',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    borderRadius: 14,
    padding: 10,
    gap: 8,
  },
  pickerLabel: {
    fontSize: 10,
    color: colors.secondaryText,
  },
  pickerValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
  },
  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    padding: 10,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  membersText: {
    fontSize: 11,
    color: colors.darkGreen,
    flex: 1,
  },
  bookBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 30,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

