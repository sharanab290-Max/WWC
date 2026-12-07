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
  Star,
  MessageSquareHeart,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  HeartHandshake,
} from 'lucide-react-native';
import { colors, shadows } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

const STAR_RATINGS = [
  { value: 1, title: '1 Star – Poor' },
  { value: 2, title: '2 Stars – Fair' },
  { value: 3, title: '3 Stars – Good' },
  { value: 4, title: '4 Stars – Very Good' },
  { value: 5, title: '5 Stars – Excellent' },
];

export const ScreenFreeTrialFeedback = () => {
  const { navigateTo, submitFreeTrialFeedback, selectedPlan } = useApp();

  const [starRating, setStarRating] = useState<number | null>(null);
  const [continuationChoice, setContinuationChoice] = useState<'continue' | 'discontinue' | null>(null);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [discontinuedSubmitted, setDiscontinuedSubmitted] = useState<boolean>(false);

  const selectedRatingObj = STAR_RATINGS.find((r) => r.value === starRating);

  const handleSubmit = async () => {
    if (starRating === null) {
      setErrorMsg('Please select a star rating from 1 to 5 for your Free Trial experience.');
      return;
    }
    if (!continuationChoice) {
      setErrorMsg('Please choose whether you would like to continue or discontinue.');
      return;
    }
    if (!feedbackText.trim()) {
      setErrorMsg('Please share your feedback before submitting.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      await submitFreeTrialFeedback({
        star_rating: starRating,
        rating_label: selectedRatingObj ? selectedRatingObj.title : `${starRating} Stars`,
        continuation_choice: continuationChoice,
        feedback_text: feedbackText.trim(),
      });

      if (continuationChoice === 'continue') {
        navigateTo('ScreenPaymentCheckout');
      } else {
        setDiscontinuedSubmitted(true);
      }
    } catch (err: any) {
      setErrorMsg('Unable to save your feedback right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (discontinuedSubmitted) {
    return (
      <ScreenWrapper scrollable={true}>
        <Header
          title="Free Trial Feedback"
          subtitle="Thank You"
          showModuleTabBar={false}
          onBack={() => navigateTo('Screen06FreeTrial')}
        />
        <View style={styles.container}>
          <View style={styles.thankYouCard}>
            <View style={styles.thankYouIconWrap}>
              <HeartHandshake size={36} color={colors.primary} strokeWidth={2} />
            </View>
            <Text style={styles.thankYouTitle}>Thank You for Your Feedback!</Text>
            <Text style={styles.thankYouBody}>
              We appreciate you trying the 2-Day Free Trial with Well-Being Wellness Center. Your{' '}
              {starRating}-star rating and comments have been saved to help us serve you better.
            </Text>

            <View style={styles.noChargeBox}>
              <ShieldCheck size={18} color={colors.primary} />
              <Text style={styles.noChargeText}>
                No payment has been charged. Your membership will not be activated automatically.
              </Text>
            </View>

            <View style={styles.thankYouSummary}>
              <Text style={styles.summaryLabel}>Your Rating:</Text>
              <Text style={styles.summaryValue}>{selectedRatingObj?.title}</Text>
              <Text style={[styles.summaryLabel, { marginTop: 8 }]}>Your Feedback:</Text>
              <Text style={styles.summaryQuote}>“{feedbackText.trim()}”</Text>
            </View>

            <TouchableOpacity
              testID="btn-discontinue-return-home"
              style={styles.continueBtn}
              onPress={() => navigateTo('Screen16HomeDashboard')}
              activeOpacity={0.86}
            >
              <Text style={styles.continueBtnText}>Return to Dashboard</Text>
              <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scrollable={true}>
      <Header
        title="Free Trial Feedback"
        subtitle="Membership Confirmation"
        showModuleTabBar={false}
        onBack={() => navigateTo('Screen06FreeTrial')}
      />

      <View style={styles.container}>
        {/* Top Hero Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroIconCircle}>
            <MessageSquareHeart size={24} color={colors.primary} strokeWidth={2.2} />
          </View>
          <View style={styles.heroTextCol}>
            <Text style={styles.heroTitle}>2-Day Free Trial Completed</Text>
            <Text style={styles.heroSubtitle}>
              Share your experience and confirm whether you would like to continue to membership checkout.
            </Text>
          </View>
        </View>

        {/* 1. How Was Your Free Trial Experience? */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>1</Text>
            </View>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.sectionTag}>FREE TRIAL EXPERIENCE</Text>
              <Text style={styles.questionText}>
                How was your 2-Day Free Trial experience with Well-Being Wellness Center?
              </Text>
            </View>
          </View>

          {/* Interactive 5-Star Visual Row */}
          <View style={styles.starsBar}>
            {[1, 2, 3, 4, 5].map((num) => {
              const filled = starRating !== null && num <= starRating;
              return (
                <TouchableOpacity
                  key={num}
                  testID={`trial-star-icon-${num}`}
                  style={styles.starIconTouch}
                  onPress={() => {
                    setStarRating(num);
                    if (errorMsg) setErrorMsg('');
                  }}
                  activeOpacity={0.75}
                >
                  <Star
                    size={32}
                    color={filled ? '#F59E0B' : '#CBD5E1'}
                    fill={filled ? '#F59E0B' : 'transparent'}
                    strokeWidth={2}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Labeled 1–5 Star Rating Options */}
          <View style={styles.ratingList}>
            {STAR_RATINGS.map((item) => {
              const isSelected = starRating === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  testID={`trial-rating-${item.value}`}
                  style={[styles.ratingRow, isSelected && styles.ratingRowSelected]}
                  onPress={() => {
                    setStarRating(item.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  activeOpacity={0.8}
                >
                  <View style={styles.miniStarsRow}>
                    <Star
                      size={16}
                      color={isSelected ? '#F59E0B' : colors.primary}
                      fill={isSelected ? '#F59E0B' : 'transparent'}
                      strokeWidth={2.2}
                    />
                  </View>
                  <Text style={[styles.ratingLabelText, isSelected && styles.ratingLabelTextSelected]}>
                    {item.title}
                  </Text>
                  <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                    {isSelected && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 2. Would You Like to Continue? */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>2</Text>
            </View>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.sectionTag}>MEMBERSHIP CONFIRMATION</Text>
              <Text style={styles.questionText}>
                Would you like to continue your wellness journey with WWC?
              </Text>
            </View>
          </View>

          <View style={styles.choiceList}>
            <TouchableOpacity
              testID="choice-continue"
              style={[
                styles.choiceCard,
                continuationChoice === 'continue' && styles.choiceCardSelected,
              ]}
              onPress={() => {
                setContinuationChoice('continue');
                if (errorMsg) setErrorMsg('');
              }}
              activeOpacity={0.82}
            >
              <View
                style={[
                  styles.choiceIconBox,
                  continuationChoice === 'continue' && styles.choiceIconBoxSelected,
                ]}
              >
                <ThumbsUp
                  size={19}
                  color={continuationChoice === 'continue' ? '#FFFFFF' : colors.primary}
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.choiceTextCol}>
                <Text
                  style={[
                    styles.choiceTitle,
                    continuationChoice === 'continue' && styles.choiceTitleSelected,
                  ]}
                >
                  Yes, I would like to continue.
                </Text>
                <Text style={styles.choiceSub}>
                  Proceed to Payment Method & Checkout to activate your membership.
                </Text>
              </View>
              <View
                style={[
                  styles.radioCircle,
                  continuationChoice === 'continue' && styles.radioCircleSelected,
                ]}
              >
                {continuationChoice === 'continue' && (
                  <Check size={13} color="#FFFFFF" strokeWidth={3} />
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              testID="choice-discontinue"
              style={[
                styles.choiceCard,
                continuationChoice === 'discontinue' && styles.choiceCardDiscontinue,
              ]}
              onPress={() => {
                setContinuationChoice('discontinue');
                if (errorMsg) setErrorMsg('');
              }}
              activeOpacity={0.82}
            >
              <View
                style={[
                  styles.choiceIconBox,
                  { backgroundColor: '#FEF2F2' },
                  continuationChoice === 'discontinue' && { backgroundColor: '#DC2626' },
                ]}
              >
                <ThumbsDown
                  size={19}
                  color={continuationChoice === 'discontinue' ? '#FFFFFF' : '#DC2626'}
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.choiceTextCol}>
                <Text
                  style={[
                    styles.choiceTitle,
                    continuationChoice === 'discontinue' && { color: '#991B1B', fontWeight: '800' },
                  ]}
                >
                  No, I would like to discontinue.
                </Text>
                <Text style={styles.choiceSub}>
                  Submit your feedback only — no payment will be charged.
                </Text>
              </View>
              <View
                style={[
                  styles.radioCircle,
                  continuationChoice === 'discontinue' && {
                    borderColor: '#DC2626',
                    backgroundColor: '#DC2626',
                  },
                ]}
              >
                {continuationChoice === 'discontinue' && (
                  <Check size={13} color="#FFFFFF" strokeWidth={3} />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Share Your Feedback */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>3</Text>
            </View>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.sectionTag}>SHARE YOUR FEEDBACK</Text>
              <Text style={styles.questionText}>
                Please share your feedback about your experience with Well-Being Wellness Center.
              </Text>
            </View>
          </View>

          <TextInput
            testID="input-trial-feedback"
            style={styles.textArea}
            value={feedbackText}
            onChangeText={(txt) => {
              setFeedbackText(txt);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Tell us what you liked, what could be improved, and how we can make your wellness experience better."
            placeholderTextColor="#94A3B8"
            multiline={true}
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Safety Note */}
        <View style={styles.safetyNote}>
          <CheckCircle2 size={15} color={colors.primary} />
          <Text style={styles.safetyNoteText}>
            You will never be charged automatically after your Free Trial. Payment only happens if you choose to continue.
          </Text>
        </View>

        {/* Error Banner */}
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <AlertCircle size={16} color="#DC2626" />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Submit Button */}
        <TouchableOpacity
          testID="btn-submit-trial-feedback"
          style={[styles.continueBtn, submitting && styles.continueBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.86}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.continueBtnText}>
                {continuationChoice === 'continue'
                  ? 'Submit Feedback & Proceed to Payment'
                  : 'Submit Feedback'}
              </Text>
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
  starsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 10,
    marginBottom: 12,
    backgroundColor: '#FAFDFA',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  starIconTouch: {
    padding: 4,
  },
  ratingList: {
    gap: 8,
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
  miniStarsRow: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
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
  choiceList: {
    gap: 10,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: colors.border,
    backgroundColor: '#FAFDFA',
    gap: 12,
  },
  choiceCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.lightGreen,
  },
  choiceCardDiscontinue: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  choiceIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  choiceIconBoxSelected: {
    backgroundColor: colors.primary,
  },
  choiceTextCol: {
    flex: 1,
  },
  choiceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  choiceTitleSelected: {
    color: colors.darkGreen,
    fontWeight: '800',
  },
  choiceSub: {
    fontSize: 12,
    color: colors.secondaryText,
    lineHeight: 16,
  },
  textArea: {
    backgroundColor: '#FAFDFA',
    borderWidth: 1.2,
    borderColor: '#CBE0CC',
    borderRadius: 12,
    padding: 14,
    minHeight: 115,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  } as any,
  safetyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  safetyNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#234733',
    lineHeight: 17,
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
    fontSize: 15.5,
    fontWeight: '800',
  },
  thankYouCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    ...shadows.card,
  },
  thankYouIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  thankYouTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkGreen,
    textAlign: 'center',
    marginBottom: 10,
  },
  thankYouBody: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 16,
  },
  noChargeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: 12,
    width: '100%',
    marginBottom: 16,
  },
  noChargeText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#234733',
    lineHeight: 18,
  },
  thankYouSummary: {
    width: '100%',
    backgroundColor: '#FAFDFA',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.darkGreen,
    marginTop: 2,
  },
  summaryQuote: {
    fontSize: 13.5,
    color: colors.text,
    fontStyle: 'italic',
    marginTop: 4,
    lineHeight: 19,
  },
});
