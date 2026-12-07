import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import {
  ArrowRight,
  Check,
  HeartPulse,
  ClipboardList,
  Video,
  Clock,
  Sun,
  Sunset,
  AlertCircle,
} from 'lucide-react-native';
import { colors, shadows } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

const WELLNESS_RATINGS = [
  { value: 1, label: 'Poor' },
  { value: 2, label: 'Below Average' },
  { value: 3, label: 'Average' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Excellent' },
];

const ZOOM_SLOTS = [
  {
    id: 'morning',
    title: 'Morning: 10:30 AM – 1:00 PM',
    subtitle: 'Interactive 1-on-1 Zoom consultation with your wellness coach',
    icon: Sun,
  },
  {
    id: 'evening',
    title: 'Evening: 4:00 PM – 6:30 PM',
    subtitle: 'Interactive 1-on-1 Zoom consultation with your wellness coach',
    icon: Sunset,
  },
];

export const ScreenWellnessAssessment = () => {
  const { navigateTo, submitWellnessAssessment } = useApp();

  // No fixed or pre-filled answers — customer must enter & select their own responses
  const [rating, setRating] = useState<number | null>(null);
  const [nutritionExperience, setNutritionExperience] = useState<string>('');
  const [zoomSlot, setZoomSlot] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (rating === null) {
      setErrorMsg('Please rate your current overall body wellness from 1 to 5.');
      return;
    }
    if (!nutritionExperience.trim()) {
      setErrorMsg('Please describe your previous nutrition experience before continuing.');
      return;
    }
    if (!zoomSlot) {
      setErrorMsg('Please select a preferred Zoom meeting time slot.');
      return;
    }

    const selectedRatingObj = WELLNESS_RATINGS.find((r) => r.value === rating);
    const ratingLabel = selectedRatingObj ? selectedRatingObj.label : '';

    setErrorMsg('');
    setSubmitting(true);
    try {
      await submitWellnessAssessment({
        overall_wellness_rating: rating,
        overall_wellness_label: ratingLabel,
        previous_nutrition_experience: nutritionExperience.trim(),
        zoom_meeting_slot: zoomSlot,
      });
      navigateTo('Screen06FreeTrial');
    } catch (err: any) {
      setErrorMsg('Unable to save your responses right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenWrapper scrollable={true}>
      <Header
        title="Wellness Assessment"
        subtitle="Personalization Questions"
        showModuleTabBar={false}
        onBack={() => navigateTo('Screen05WellnessGoals')}
      />

      <View style={styles.container}>
        {/* Top Hero Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroIconCircle}>
            <HeartPulse size={24} color={colors.primary} strokeWidth={2.2} />
          </View>
          <View style={styles.heroTextCol}>
            <Text style={styles.heroTitle}>Wellness Assessment & Personalization</Text>
            <Text style={styles.heroSubtitle}>
              Share your current wellness baseline and preferences so our coaches can tailor your plan.
            </Text>
          </View>
        </View>

        {/* 1. Overall Body Wellness Rating */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>1</Text>
            </View>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.sectionTag}>OVERALL BODY WELLNESS RATING</Text>
              <Text style={styles.questionText}>
                How would you rate your current overall body wellness?
              </Text>
            </View>
          </View>

          <View style={styles.ratingList}>
            {WELLNESS_RATINGS.map((item) => {
              const isSelected = rating === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  testID={`wellness-rating-${item.value}`}
                  style={[styles.ratingRow, isSelected && styles.ratingRowSelected]}
                  onPress={() => {
                    setRating(item.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.ratingNumberBox, isSelected && styles.ratingNumberBoxSelected]}>
                    <Text style={[styles.ratingNumberText, isSelected && styles.ratingNumberTextSelected]}>
                      {item.value}
                    </Text>
                  </View>
                  <Text style={[styles.ratingLabelText, isSelected && styles.ratingLabelTextSelected]}>
                    {item.value} = {item.label}
                  </Text>
                  <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                    {isSelected && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 2. Previous Nutrition Experience */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>2</Text>
            </View>
            <View style={styles.sectionTitleWrap}>
              <View style={styles.tagRow}>
                <ClipboardList size={13} color={colors.primary} />
                <Text style={styles.sectionTag}>PREVIOUS NUTRITION EXPERIENCE</Text>
              </View>
              <Text style={styles.questionText}>
                Have you previously followed any nutrition or diet plans, or used nutrition products?
              </Text>
            </View>
          </View>

          <TextInput
            testID="input-nutrition-experience"
            style={styles.textArea}
            value={nutritionExperience}
            onChangeText={(txt) => {
              setNutritionExperience(txt);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Please describe your previous nutrition experience..."
            placeholderTextColor="#94A3B8"
            multiline={true}
            numberOfLines={4}
            textAlignVertical="top"
          />
          <Text style={styles.helperText}>
            Include any past diet plans, supplements or nutrition products used, your experience, or results.
          </Text>
        </View>

        {/* 3. One-to-One Personalization – Zoom Meeting */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>3</Text>
            </View>
            <View style={styles.sectionTitleWrap}>
              <View style={styles.tagRow}>
                <Video size={13} color={colors.primary} />
                <Text style={styles.sectionTag}>ONE-TO-ONE PERSONALIZATION – ZOOM MEETING</Text>
              </View>
              <Text style={styles.questionText}>
                Select your preferred Zoom meeting time slot
              </Text>
            </View>
          </View>

          <View style={styles.slotList}>
            {ZOOM_SLOTS.map((slot) => {
              const isSelected = zoomSlot === slot.title;
              const SlotIcon = slot.icon;
              return (
                <TouchableOpacity
                  key={slot.id}
                  testID={`zoom-slot-${slot.id}`}
                  style={[styles.slotCard, isSelected && styles.slotCardSelected]}
                  onPress={() => {
                    setZoomSlot(slot.title);
                    if (errorMsg) setErrorMsg('');
                  }}
                  activeOpacity={0.82}
                >
                  <View style={[styles.slotIconBox, isSelected && styles.slotIconBoxSelected]}>
                    <SlotIcon size={20} color={isSelected ? '#FFFFFF' : colors.primary} strokeWidth={2.2} />
                  </View>
                  <View style={styles.slotInfoCol}>
                    <View style={styles.slotTitleRow}>
                      <Clock size={13} color={isSelected ? colors.darkGreen : colors.secondaryText} />
                      <Text style={[styles.slotTitle, isSelected && styles.slotTitleSelected]}>
                        {slot.title}
                      </Text>
                    </View>
                    <Text style={styles.slotSubtitle}>{slot.subtitle}</Text>
                  </View>
                  <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                    {isSelected && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Validation Error Banner */}
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <AlertCircle size={16} color="#DC2626" />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Submit / Continue CTA */}
        <TouchableOpacity
          testID="btn-submit-assessment"
          style={[styles.continueBtn, submitting && styles.continueBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.86}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.continueBtnText}>Save & Continue</Text>
              <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.6} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 36,
    gap: 16,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGreen,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 14,
  },
  heroIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    flexShrink: 0,
  },
  heroTextCol: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.darkGreen,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 12.5,
    color: '#345840',
    lineHeight: 18,
  },
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    flexShrink: 0,
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  sectionTitleWrap: {
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sectionTag: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  questionText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 21,
  },
  ratingList: {
    gap: 9,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: colors.border,
    backgroundColor: '#FAFDFA',
    gap: 12,
  },
  ratingRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.lightGreen,
  },
  ratingNumberBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingNumberBoxSelected: {
    backgroundColor: colors.primary,
  },
  ratingNumberText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  ratingNumberTextSelected: {
    color: '#FFFFFF',
  },
  ratingLabelText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  ratingLabelTextSelected: {
    fontWeight: '800',
    color: colors.darkGreen,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioCircleSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  textArea: {
    backgroundColor: '#FAFDFA',
    borderWidth: 1.2,
    borderColor: '#CBE0CC',
    borderRadius: 12,
    padding: 14,
    minHeight: 110,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  } as any,
  helperText: {
    fontSize: 11.5,
    color: colors.secondaryText,
    marginTop: 8,
    lineHeight: 16,
  },
  slotList: {
    gap: 10,
  },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: colors.border,
    backgroundColor: '#FAFDFA',
    gap: 12,
  },
  slotCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.lightGreen,
  },
  slotIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  slotIconBoxSelected: {
    backgroundColor: colors.primary,
  },
  slotInfoCol: {
    flex: 1,
  },
  slotTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  slotTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  slotTitleSelected: {
    color: colors.darkGreen,
    fontWeight: '800',
  },
  slotSubtitle: {
    fontSize: 12,
    color: colors.secondaryText,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#B91C1C',
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.darkGreen,
    borderRadius: 28,
    paddingVertical: 15,
    paddingHorizontal: 24,
    gap: 8,
    marginTop: 4,
    ...shadows.button,
  },
  continueBtnDisabled: {
    opacity: 0.7,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
