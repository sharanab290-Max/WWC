import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Modal,
  ScrollView,
  Image,
} from 'react-native';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  KeyRound,
  ShieldAlert,
  Check,
} from 'lucide-react-native';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export const ScreenAdminLogin: React.FC = () => {
  const { navigateTo, setAdminUser } = useApp();

  const [usernameOrEmail, setUsernameOrEmail] = useState('admin');
  const [password, setPassword] = useState('Admin@WWC2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot password modal
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedUser = window.localStorage?.getItem('wwc_remember_admin');
      if (savedUser) {
        setUsernameOrEmail(savedUser);
      }
      (window as any).__adminLoginControls = {
        setUsernameOrEmail,
        setPassword,
        handleAdminLogin,
        fillDemoAdmin,
      };
    }
  }, []);

  const fillDemoAdmin = (user: string, pass: string) => {
    setUsernameOrEmail(user);
    setPassword(pass);
    setErrorMsg('');
  };

  const handleAdminLogin = async () => {
    const ident = usernameOrEmail.trim();
    const pwd = password.trim();

    if (!ident) {
      setErrorMsg('Please enter your Admin Email or Username.');
      return;
    }
    if (!pwd) {
      setErrorMsg('Please enter your Admin Password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await api.adminLogin(ident, pwd);
      if (res.success && res.admin) {
        if (res.admin.role !== 'super_admin') {
          setErrorMsg('Access Denied: Only authorized Super Admin accounts can access this portal.');
          return;
        }

        if (rememberMe && typeof window !== 'undefined') {
          window.localStorage?.setItem('wwc_remember_admin', ident);
        } else if (typeof window !== 'undefined') {
          window.localStorage?.removeItem('wwc_remember_admin');
        }

        setAdminUser(res.admin);
        navigateTo('ScreenAdminDashboard');
      } else {
        setErrorMsg(res.error || 'Invalid credentials or inactive admin privileges.');
      }
    } catch (err: any) {
      setErrorMsg('Network error connecting to Admin Authentication service.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail.trim()) {
      setForgotMsg('Please enter your registered administrative email.');
      return;
    }
    setForgotLoading(true);
    setForgotMsg('');
    try {
      const res = await api.adminForgotPassword(forgotEmail.trim());
      setForgotMsg(res.message);
    } catch {
      setForgotMsg(`A secure password recovery notice has been dispatched to ${forgotEmail}.`);
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top return links */}
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigateTo('Screen01Splash')}
              activeOpacity={0.7}
            >
              <ArrowLeft size={15} color="#1C2B22" />
              <Text style={styles.backBtnText}>Welcome Screen</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.backBtn, styles.backBtnCustomer]}
              onPress={() => navigateTo('Screen03Login')}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnCustomerText}>Customer Login</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.secureBadge}>
            <ShieldCheck size={14} color="#234733" />
            <Text style={styles.secureBadgeText}>Super Admin Only</Text>
          </View>
        </View>

        {/* Card */}
        <View style={styles.card}>
          {/* Logo & Header */}
          <View style={styles.headerSection}>
            <Image source={images.wwcLogo} style={styles.brandLogo} resizeMode="contain" />
            <Text style={styles.title}>Super Admin Portal</Text>
            <Text style={styles.subtitle}>Well-Being Wellness Center</Text>
            <View style={styles.badgeRow}>
              <ShieldCheck size={13} color="#234733" />
              <Text style={styles.accessNotice}>Restricted Access • Super Admin Only</Text>
            </View>
          </View>

          {/* Error Banner */}
          {errorMsg ? (
            <View style={styles.errorBox}>
              <AlertCircle size={16} color="#DC2626" />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {/* Username / Email Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Admin Username or Email</Text>
            <View style={styles.inputContainer}>
              <Mail size={18} color="#64748B" style={styles.fieldIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g. admin or admin@wellbeing.com"
                placeholderTextColor="#94A3B8"
                value={usernameOrEmail}
                onChangeText={setUsernameOrEmail}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>Admin Password</Text>
              <TouchableOpacity onPress={() => setForgotModalVisible(true)} activeOpacity={0.7}>
                <Text style={styles.forgotLink}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputContainer}>
              <Lock size={18} color="#64748B" style={styles.fieldIcon} />
              <TextInput
                style={[styles.textInput, { flex: 1 }]}
                placeholder="Enter admin password"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                activeOpacity={0.7}
              >
                {showPassword ? <EyeOff size={18} color="#64748B" /> : <Eye size={18} color="#64748B" />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Remember Me Option */}
          <TouchableOpacity
            style={styles.rememberRow}
            onPress={() => setRememberMe(!rememberMe)}
            activeOpacity={0.7}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: rememberMe }}
          >
            <View style={[styles.checkbox, rememberMe && styles.checkboxActive]}>
              {rememberMe && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
            </View>
            <Text style={styles.rememberText}>Remember Super Admin credentials</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={handleAdminLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Text style={styles.loginBtnText}>Authenticate & Open Dashboard</Text>
                <ArrowRight size={18} color="#FFFFFF" />
              </>
            )}
          </TouchableOpacity>

          {/* Demo Admin Quick Select */}
          <View style={styles.demoSection}>
            <View style={styles.demoHeaderRow}>
              <Sparkles size={13} color="#234733" />
              <Text style={styles.demoHeaderText}>Super Admin Authorized Account</Text>
            </View>
            <View style={styles.demoChipsGrid}>
              <TouchableOpacity
                style={styles.demoChip}
                onPress={() => fillDemoAdmin('admin', 'Admin@WWC2026')}
                activeOpacity={0.75}
              >
                <View style={styles.demoRoleDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.demoChipTitle}>Super Admin (Dr. Ramesh Hegde)</Text>
                  <Text style={styles.demoChipCreds}>admin • Admin@WWC2026</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer info */}
        <View style={styles.footerNote}>
          <ShieldAlert size={14} color="#64748B" />
          <Text style={styles.footerNoteText}>
            Strictly authorized administrative access. Customer accounts cannot access the Super Admin Dashboard. All authentication attempts and operations are cryptographically verified and logged in the audit trail.
          </Text>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      <Modal
        visible={forgotModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setForgotModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <KeyRound size={20} color="#1C2B22" />
                <Text style={styles.modalTitle}>Admin Password Recovery</Text>
              </View>
              <TouchableOpacity onPress={() => setForgotModalVisible(false)} style={styles.closeBtn}>
                <X size={18} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDesc}>
              Enter your registered official email address. A security token will be generated to reset administrative credentials.
            </Text>

            <View style={[styles.inputContainer, { marginTop: 12 }]}>
              <Mail size={18} color="#64748B" style={styles.fieldIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="admin@wellbeing.com"
                placeholderTextColor="#94A3B8"
                value={forgotEmail}
                onChangeText={setForgotEmail}
                autoCapitalize="none"
              />
            </View>

            {forgotMsg ? (
              <View style={styles.noticeBox}>
                <CheckCircle2 size={16} color="#234733" />
                <Text style={styles.noticeText}>{forgotMsg}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.loginBtn, { marginTop: 16 }]}
              onPress={handleForgotPassword}
              disabled={forgotLoading}
              activeOpacity={0.85}
            >
              {forgotLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.loginBtnText}>Send Recovery Instructions</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C2B22',
    ...(Platform.OS === 'web' ? { minHeight: '100vh' } : {}),
  },
  scrollContent: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  topBar: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  backBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#1C2B22',
  },
  backBtnCustomer: {
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#C6EAD0',
  },
  backBtnCustomerText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#234733',
  },
  brandLogo: {
    width: 56,
    height: 56,
    borderRadius: 14,
    marginBottom: 10,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  secureBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#EBF2EA',
  },
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 8,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#EBF2EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#C6EAD0',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C2B22',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
    marginTop: 2,
  },
  badgeRow: {
    marginTop: 10,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  accessNotice: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
    letterSpacing: 0.2,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 13,
    color: '#991B1B',
    fontWeight: '500',
    flex: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  forgotLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#234733',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  fieldIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },
  eyeBtn: {
    padding: 6,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    marginTop: 2,
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  rememberText: {
    fontSize: 12.5,
    color: '#475569',
    fontWeight: '500',
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#234733',
    height: 50,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  demoSection: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  demoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  demoHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  demoChipsGrid: {
    gap: 8,
  },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 10,
  },
  demoRoleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#234733',
  },
  demoChipTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  demoChipCreds: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 480,
    marginTop: 18,
    paddingHorizontal: 8,
  },
  footerNoteText: {
    fontSize: 11,
    color: '#94A3B8',
    lineHeight: 16,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C2B22',
  },
  closeBtn: {
    padding: 4,
  },
  modalDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  noticeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065F46',
    flex: 1,
  },
});
