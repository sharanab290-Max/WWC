import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Landmark,
  ShieldCheck,
  Calendar,
  Sparkles,
} from 'lucide-react-native';
import { colors, shadows } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';

const PLAN_OPTIONS = [
  { id: 'plan_1m', name: '1 Month Plan', price: '₹4,939', tag: '25-Day Programme Included', days: 30 },
  { id: 'plan_3m', name: '3 Months Plan', price: '₹13,999', tag: 'Save 5%', days: 90 },
  { id: 'plan_6m', name: '6 Months Plan', price: '₹26,999', tag: 'Save 15%', days: 180 },
];

const PAYMENT_METHODS = [
  {
    id: 'UPI',
    title: 'UPI (GPay, PhonePe, Paytm)',
    subtitle: 'Instant & zero-fee UPI payment',
    icon: Smartphone,
  },
  {
    id: 'Card',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay supported',
    icon: CreditCard,
  },
  {
    id: 'Net Banking',
    title: 'Net Banking',
    subtitle: 'All major Indian banks supported',
    icon: Landmark,
  },
];

export const ScreenPaymentCheckout = () => {
  const { navigateTo, selectedPlan, selectMembershipPlan } = useApp();

  const [activePlanId, setActivePlanId] = useState<string>(selectedPlan || 'plan_1m');
  const [paymentMethod, setPaymentMethod] = useState<string>('UPI');
  const [processing, setProcessing] = useState<boolean>(false);
  const [confirmed, setConfirmed] = useState<boolean>(false);
  const [txnId, setTxnId] = useState<string>('');

  const activePlan = PLAN_OPTIONS.find((p) => p.id === activePlanId) || PLAN_OPTIONS[0];

  const handlePayNow = async () => {
    setProcessing(true);
    try {
      await selectMembershipPlan(activePlan.id, paymentMethod, true);
      const generatedTxn = `WWC-TXN-${Math.floor(100000 + Math.random() * 900000)}`;
      setTxnId(generatedTxn);
      setConfirmed(true);
    } finally {
      setProcessing(false);
    }
  };

  if (confirmed) {
    return (
      <ScreenWrapper scrollable={true}>
        <Header
          title="Payment Confirmation"
          subtitle="Membership Activated"
          showModuleTabBar={false}
          onBack={() => navigateTo('Screen16HomeDashboard')}
        />
        <View style={styles.container}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmIconWrap}>
              <CheckCircle2 size={44} color={colors.primary} strokeWidth={2.2} />
            </View>
            <Text style={styles.confirmTitle}>Payment Successful!</Text>
            <Text style={styles.confirmSub}>
              Welcome to Well-Being Wellness Center. Your {activePlan.name} is now active.
            </Text>

            <View style={styles.receiptBox}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Transaction ID</Text>
                <Text style={styles.receiptValue}>{txnId}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Membership Plan</Text>
                <Text style={styles.receiptValue}>{activePlan.name}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Amount Paid</Text>
                <Text style={[styles.receiptValue, { color: colors.primary, fontWeight: '800' }]}>
                  {activePlan.price}
                </Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Payment Method</Text>
                <Text style={styles.receiptValue}>{paymentMethod}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Validity</Text>
                <Text style={styles.receiptValue}>{activePlan.days} Days Active</Text>
              </View>
            </View>

            <TouchableOpacity
              testID="btn-go-customer-dashboard"
              style={styles.payBtn}
              onPress={() => navigateTo('Screen16HomeDashboard')}
              activeOpacity={0.86}
            >
              <Text style={styles.payBtnText}>Go to Customer Dashboard</Text>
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
        title="Payment & Checkout"
        subtitle="Complete your membership activation"
        showModuleTabBar={false}
        onBack={() => navigateTo('ScreenFreeTrialFeedback')}
      />

      <View style={styles.container}>
        {/* Selected Plan Summary */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Sparkles size={16} color={colors.primary} />
            <Text style={styles.sectionHeading}>Confirm Membership Plan</Text>
          </View>
          <View style={styles.planList}>
            {PLAN_OPTIONS.map((p) => {
              const isSelected = activePlanId === p.id;
              return (
                <TouchableOpacity
                  key={p.id}
                  testID={`checkout-plan-${p.id}`}
                  style={[styles.planRow, isSelected && styles.planRowSelected]}
                  onPress={() => setActivePlanId(p.id)}
                  activeOpacity={0.82}
                >
                  <View style={[styles.planIconBox, isSelected && styles.planIconBoxSelected]}>
                    <Calendar size={18} color={isSelected ? '#FFFFFF' : colors.primary} />
                  </View>
                  <View style={styles.planInfoCol}>
                    <Text style={styles.planName}>{p.name}</Text>
                    <Text style={styles.planTag}>{p.tag}</Text>
                  </View>
                  <Text style={styles.planPrice}>{p.price}</Text>
                  <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                    {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Payment Method Selection */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <CreditCard size={16} color={colors.primary} />
            <Text style={styles.sectionHeading}>Select Payment Method</Text>
          </View>
          <View style={styles.methodList}>
            {PAYMENT_METHODS.map((m) => {
              const isSelected = paymentMethod === m.id;
              const IconComp = m.icon;
              return (
                <TouchableOpacity
                  key={m.id}
                  testID={`payment-method-${m.id}`}
                  style={[styles.methodRow, isSelected && styles.methodRowSelected]}
                  onPress={() => setPaymentMethod(m.id)}
                  activeOpacity={0.82}
                >
                  <View style={[styles.planIconBox, isSelected && styles.planIconBoxSelected]}>
                    <IconComp size={18} color={isSelected ? '#FFFFFF' : colors.primary} />
                  </View>
                  <View style={styles.planInfoCol}>
                    <Text style={styles.planName}>{m.title}</Text>
                    <Text style={styles.methodSub}>{m.subtitle}</Text>
                  </View>
                  <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                    {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Security Assurance */}
        <View style={styles.securityBanner}>
          <ShieldCheck size={17} color={colors.primary} />
          <Text style={styles.securityText}>
            256-bit SSL encrypted checkout. Total payable: {activePlan.price} ({activePlan.name}).
          </Text>
        </View>

        {/* Pay Button */}
        <TouchableOpacity
          testID="btn-pay-and-activate"
          style={[styles.payBtn, processing && { opacity: 0.7 }]}
          onPress={handlePayNow}
          disabled={processing}
          activeOpacity={0.86}
        >
          {processing ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.payBtnText}>Pay {activePlan.price} & Activate</Text>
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
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  planList: {
    gap: 10,
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: colors.border,
    backgroundColor: '#FAFDFA',
    gap: 12,
  },
  planRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.lightGreen,
  },
  planIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planIconBoxSelected: {
    backgroundColor: colors.primary,
  },
  planInfoCol: {
    flex: 1,
  },
  planName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  planTag: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  planPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.darkGreen,
  },
  methodList: {
    gap: 10,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: colors.border,
    backgroundColor: '#FAFDFA',
    gap: 12,
  },
  methodRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.lightGreen,
  },
  methodSub: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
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
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  securityText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#234733',
  },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.darkGreen,
    borderRadius: 28,
    paddingVertical: 15,
    paddingHorizontal: 24,
    gap: 8,
    width: '100%',
    ...shadows.button,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  confirmCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    ...shadows.card,
  },
  confirmIconWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  confirmTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkGreen,
    marginBottom: 6,
  },
  confirmSub: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  receiptBox: {
    width: '100%',
    backgroundColor: '#FAFDFA',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    marginBottom: 22,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptLabel: {
    fontSize: 13,
    color: colors.secondaryText,
    fontWeight: '600',
  },
  receiptValue: {
    fontSize: 13.5,
    color: colors.text,
    fontWeight: '700',
  },
});
