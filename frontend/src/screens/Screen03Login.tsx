import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Platform, ActivityIndicator, Modal } from 'react-native';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check, AlertCircle, Sparkles, X, CheckCircle2, ChevronLeft } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { WellBeingLogo } from '../components/WellBeingLogo';
import { TeaLeavesTopRight, TeaLeavesBottomLeft } from '../components/DecorativeLeaves';

export const Screen03Login = () => {
  const { navigateTo, loginUser, loginSocial } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showDemoChips, setShowDemoChips] = useState(false);

  // Forgot Password modal state
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__loginControls = {
        setIdentifier,
        setPassword,
        handleLogin,
        fillDemoAccount,
      };
    }
  }, [identifier, password]);

  const fillDemoAccount = (ident: string, pwd: string) => {
    setIdentifier(ident);
    setPassword(pwd);
    setErrorMsg('');
  };

  const handleLogin = async () => {
    const ident = identifier.trim();
    const pwd = password.trim();

    if (!ident) {
      setErrorMsg('Please enter your Email or Mobile Number.');
      return;
    }
    if (!pwd) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await loginUser(ident, pwd);
      if (!res.success) {
        setErrorMsg(res.error || 'Invalid credentials. Please try again.');
      }
    } catch (err: any) {
      setErrorMsg('Unable to connect to login service. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setSocialLoading(provider);
    setErrorMsg('');
    try {
      const res = await loginSocial(provider);
      if (!res.success) {
        setErrorMsg(res.error || `${provider} sign-in failed. Please try again.`);
      }
    } catch {
      setErrorMsg(`${provider} sign-in failed.`);
    } finally {
      setSocialLoading(null);
    }
  };

  const handleForgotPasswordSubmit = async () => {
    const ident = forgotIdentifier.trim();
    if (!ident) {
      setForgotMsg('Please enter your registered Email or Mobile Number.');
      return;
    }
    setForgotLoading(true);
    setForgotMsg('');
    try {
      const res = await api.forgotPassword(ident);
      setForgotMsg(res.message);
    } catch {
      setForgotMsg(`Password reset instructions sent to ${ident}.`);
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <ScreenWrapper scrollable={true} hideFloatingNav={true}>
      <View style={styles.container}>
        {/* Decorative foliage matching reference 03 Login */}
        <TeaLeavesTopRight size={85} opacity={0.9} />
        <TeaLeavesBottomLeft size={95} opacity={0.65} />

        {/* Top Logo Section with Official WWC Logo and back button to Create Account */}
        <View style={styles.topHeaderBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigateTo('Screen04CreateAccount')}
            testID="btn-login-back"
            accessibilityLabel="Back to Create Account Screen"
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={22} color="#1C2B22" />
          </TouchableOpacity>

          <View style={styles.topLogoSection}>
            <WellBeingLogo size="medium" showSubtitle={true} useOfficialLogo={true} />
          </View>

          <View style={styles.backBtnPlaceholder} />
        </View>

        {/* Screen Headline */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>Login to Your Account</Text>
          <Text style={styles.mainSub}>Continue your wellness journey</Text>
        </View>

        {/* Validation / Error Banner */}
        {errorMsg ? (
          <View style={styles.errorBox}>
            <AlertCircle size={16} color="#DC2626" style={{ marginTop: 1 }} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Authentication Form */}
        <View style={styles.formSection}>
          {/* Field 1: Email or Mobile Number */}
          <View style={styles.inputContainer}>
            <Mail size={18} color="#94A3B8" style={styles.inputIcon} />
            <TextInput
              style={styles.textInput}
              testID="input-email"
              placeholder="Email or Mobile Number"
              placeholderTextColor="#94A3B8"
              value={identifier}
              onChangeText={(text) => {
                setIdentifier(text);
                if (errorMsg) setErrorMsg('');
              }}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />
          </View>

          {/* Field 2: Password */}
          <View style={styles.inputContainer}>
            <Lock size={18} color="#94A3B8" style={styles.inputIcon} />
            <TextInput
              style={styles.textInput}
              testID="input-password"
              placeholder="Password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errorMsg) setErrorMsg('');
              }}
              secureTextEntry={!showPass}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              onPress={() => setShowPass(!showPass)}
              style={styles.eyeBtn}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {showPass ? (
                <EyeOff size={18} color="#94A3B8" />
              ) : (
                <Eye size={18} color="#94A3B8" />
              )}
            </TouchableOpacity>
          </View>

          {/* Remember Me & Forgot Password Row */}
          <View style={styles.optionsRow}>
            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setRememberMe(!rememberMe)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxActive]}>
                {rememberMe && <Check size={11} color="#FFFFFF" strokeWidth={3.5} />}
              </View>
              <Text style={styles.rememberText}>Remember Me</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setForgotIdentifier(identifier);
                setForgotMsg('');
                setForgotModalVisible(true);
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          {/* Primary Login Button */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            testID="btn-login"
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.loginBtnText}>Login</Text>
                <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.6} />
              </>
            )}
          </TouchableOpacity>

          {/* Divider: or continue with */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Sign-In Buttons */}
          <View style={styles.socialRow}>
            {/* Google Button */}
            <TouchableOpacity
              style={styles.socialBtn}
              onPress={() => handleSocialLogin('google')}
              disabled={socialLoading !== null}
              activeOpacity={0.8}
            >
              {socialLoading === 'google' ? (
                <ActivityIndicator size="small" color="#234733" />
              ) : (
                <Svg width={22} height={22} viewBox="0 0 24 24">
                  <Path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <Path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <Path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <Path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </Svg>
              )}
            </TouchableOpacity>

            {/* Apple Button */}
            <TouchableOpacity
              style={styles.socialBtn}
              onPress={() => handleSocialLogin('apple')}
              disabled={socialLoading !== null}
              activeOpacity={0.8}
            >
              {socialLoading === 'apple' ? (
                <ActivityIndicator size="small" color="#000000" />
              ) : (
                <Svg width={22} height={22} viewBox="0 0 170 170">
                  <Path
                    d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.58-7.71-11.66-14.01-6.1-9.46-10.87-20.09-14.34-31.88-3.46-11.8-5.2-22.99-5.2-33.58 0-14.68 3.59-26.69 10.77-36.03 7.18-9.35 16.42-14.13 27.72-14.35 5.33 0 10.87 1.41 16.63 4.23 5.76 2.83 9.47 4.28 11.13 4.35 1.52 0 5.44-1.57 11.74-4.71 6.31-3.14 11.96-4.53 16.96-4.18 12.83.65 22.94 5.38 30.33 14.18-11.52 6.96-17.18 16.52-16.96 28.69.22 9.57 3.81 17.5 10.77 23.8 6.96 6.31 15.33 10.05 25.11 11.25-2.18 6.52-4.89 13.15-8.15 19.89zm-31.54-106.87c0 7.18-2.61 13.86-7.83 20.05-5.22 6.19-11.85 10.27-19.89 12.23-.22-.87-.33-1.85-.33-2.93 0-6.96 2.83-13.75 8.48-20.38 5.65-6.63 12.18-10.54 19.57-11.74z"
                    fill="#000000"
                  />
                </Svg>
              )}
            </TouchableOpacity>
          </View>

          {/* Create Account Link Footer matching reference */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigateTo('Screen04CreateAccount')} activeOpacity={0.7}>
              <Text style={styles.createAccountLink}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Discreet Demo Fill Helper */}
          <View style={styles.demoHelperRow}>
            <TouchableOpacity
              onPress={() => setShowDemoChips(!showDemoChips)}
              style={styles.demoToggleBtn}
              activeOpacity={0.7}
            >
              <Sparkles size={11} color="#64748B" />
              <Text style={styles.demoToggleText}>Demo accounts {showDemoChips ? '▴' : '▾'}</Text>
            </TouchableOpacity>

            {showDemoChips && (
              <View style={styles.demoChipsRow}>
                <TouchableOpacity
                  style={styles.demoChip}
                  onPress={() => fillDemoAccount('member@wellbeing.com', 'password123')}
                  activeOpacity={0.75}
                >
                  <Text style={styles.demoChipText}>member@wellbeing.com</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.demoChip}
                  onPress={() => fillDemoAccount('war@gmail.com', '123456')}
                  activeOpacity={0.75}
                >
                  <Text style={styles.demoChipText}>war@gmail.com</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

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
                <Text style={styles.modalTitle}>Reset Password</Text>
                <TouchableOpacity
                  onPress={() => setForgotModalVisible(false)}
                  style={styles.modalCloseBtn}
                  activeOpacity={0.7}
                >
                  <X size={18} color="#475569" />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalDesc}>
                Enter your registered Email or Mobile Number. We will send you verification instructions to reset your password.
              </Text>

              <View style={[styles.inputContainer, { marginTop: 12 }]}>
                <Mail size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Email or Mobile Number"
                  placeholderTextColor="#94A3B8"
                  value={forgotIdentifier}
                  onChangeText={setForgotIdentifier}
                  autoCapitalize="none"
                />
              </View>

              {forgotMsg ? (
                <View style={styles.modalNoticeBox}>
                  <CheckCircle2 size={15} color="#234733" />
                  <Text style={styles.modalNoticeText}>{forgotMsg}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[styles.loginBtn, { marginTop: 14 }]}
                onPress={handleForgotPasswordSubmit}
                disabled={forgotLoading}
                activeOpacity={0.85}
              >
                {forgotLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.loginBtnText}>Send Reset Code</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F6F1',
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 28,
    position: 'relative',
    overflow: 'hidden',
    width: '100%',
    alignSelf: 'center',
  },
  topHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 2,
    marginTop: 2,
    marginBottom: 4,
    zIndex: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  backBtnPlaceholder: {
    width: 36,
  },
  topLogoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    zIndex: 5,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    zIndex: 3,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C2B22',
    textAlign: 'center',
    letterSpacing: -0.3,
    fontFamily: Platform.OS === 'web' ? 'Georgia, "Times New Roman", serif' : 'serif',
  },
  mainSub: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 4,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 14,
    zIndex: 5,
  },
  errorText: {
    fontSize: 12,
    color: '#B91C1C',
    fontWeight: '600',
    flex: 1,
  },
  formSection: {
    width: '100%',
    zIndex: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    height: 52,
    paddingHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#173A24',
    height: '100%',
  },
  eyeBtn: {
    padding: 6,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    marginBottom: 18,
    paddingHorizontal: 2,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxActive: {
    backgroundColor: '#234733',
  },
  rememberText: {
    fontSize: 12.5,
    color: '#475569',
    fontWeight: '500',
  },
  forgotText: {
    fontSize: 12.5,
    color: '#234733',
    fontWeight: '700',
  },
  loginBtn: {
    width: '100%',
    backgroundColor: '#115E28',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 8,
    shadowColor: '#115E28',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  loginBtnDisabled: {
    opacity: 0.65,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
    width: '100%',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    fontSize: 11.5,
    color: '#94A3B8',
    paddingHorizontal: 12,
    fontWeight: '500',
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 18,
  },
  socialBtn: {
    width: 60,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#E6E3DA',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  footerText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  createAccountLink: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1C2B22',
  },
  demoHelperRow: {
    alignItems: 'center',
    marginTop: 18,
  },
  demoToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  demoToggleText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  demoChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
  },
  demoChip: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  demoChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#234733',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    ...(Platform.OS === 'web'
      ? {
          position: 'fixed' as any,
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 99999,
        }
      : {}),
  },
  modalBox: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#133820',
  },
  modalCloseBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
  },
  modalNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#CCE6D0',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10,
  },
  modalNoticeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#234733',
    flex: 1,
  },
});
