import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

export type ScreenName =
  | 'Screen01Splash'
  | 'Screen02Welcome'
  | 'Screen03Login'
  | 'Screen04CreateAccount'
  | 'Screen05WellnessGoals'
  | 'ScreenWellnessAssessment'
  | 'Screen06FreeTrial'
  | 'ScreenFreeTrialFeedback'
  | 'ScreenPaymentCheckout'
  | 'Screen07MembershipPlan'
  | 'Screen08MembershipBenefits'
  | 'Screen09Programme'
  | 'Screen10DailyChecklist'
  | 'Screen11ChatCoach'
  | 'Screen12CoachSupport'
  | 'Screen13Analytics'
  | 'Screen14FollowUpPlan'
  | 'Screen15FamilyWellness'
  | 'Screen16HomeDashboard'
  | 'Screen17UploadMeals'
  | 'Screen18ReferEarn'
  | 'Screen19ProgrammeCompletion'
  | 'Screen20Profile'
  | 'Screen21DailyTrackingAnalytics'
  | 'ScreenAdminLogin'
  | 'ScreenAdminDashboard';

export type TabName = 'home' | 'programme' | 'coach' | 'analytics' | 'profile';
export type DeviceViewMode = 'mobile' | 'tablet' | 'auto';

interface AppContextType {
  currentScreen: ScreenName;
  activeTab: TabName;
  user: any;
  userGoals: string[];
  setUserGoals: (goals: string[]) => void;
  activeGoalId: string;
  setActiveGoalId: (id: string) => void;
  goalActivityDoneMap: Record<string, boolean>;
  toggleGoalActivity: (goalId: string, activityId: string) => Promise<void>;
  goalMetricsMap: Record<string, number>;
  logGoalMetric: (goalId: string, metricKey: string, value: number, notes?: string) => Promise<void>;
  saveSelectedGoals: (goalIds: string[], subcategories?: any, responses?: any) => Promise<void>;
  submitWellnessAssessment: (data: {
    overall_wellness_rating: number;
    overall_wellness_label: string;
    previous_nutrition_experience: string;
    zoom_meeting_slot: string;
  }) => Promise<any>;
  selectedPlan: string;
  isTrialActive: boolean;
  programmeData: any;
  checklistData: any;
  chatMessages: any[];
  quickSuggestions: string[];
  coaches: any[];
  analyticsData: any;
  followups: any[];
  familyMembers: any[];
  referralData: any;
  refreshReferrals: () => Promise<void>;
  redeemAchievementGift: (achId: string) => Promise<void>;
  activeModal: string | null;
  modalPayload: any;
  selectedCoachForBooking: any;
  verificationsData: any;
  loadVerifications: (userId?: string) => Promise<void>;
  uploadVerification: (category: string, photoData: string, source?: 'camera' | 'gallery', title?: string, notes?: string, metricValue?: string) => Promise<any>;
  reviewVerification: (verificationId: string, status: 'approved' | 'rejected', feedback?: string) => Promise<any>;
  meetingsData: any;
  activeMeetingCall: any | null;
  loadMeetings: (userId?: string) => Promise<void>;
  scheduleMeeting: (data: any) => Promise<any>;
  rescheduleMeeting: (meetingId: string, date: string, time: string, reason?: string) => Promise<any>;
  cancelMeeting: (meetingId: string, reason?: string) => Promise<any>;
  toggleMeetingReminder: (meetingId: string, enabled: boolean, minutes?: number) => Promise<any>;
  joinMeetingCall: (meeting?: any) => void;
  endMeetingCall: () => void;
  navigateTo: (screen: ScreenName) => void;
  switchTab: (tab: TabName) => void;
  openModal: (modalName: string, payload?: any) => void;
  closeModal: () => void;
  loginUser: (username: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  loginSocial: (provider: 'google' | 'apple') => Promise<{ success: boolean; error?: string }>;
  logoutUser: () => Promise<void>;
  registerUser: (data: any) => Promise<boolean>;
  toggleGoal: (goalId: string) => void;
  selectMembershipPlan: (planId: string, paymentMethod?: string, skipNavigate?: boolean) => Promise<void>;
  activateTrial: () => Promise<void>;
  submitFreeTrialFeedback: (data: {
    star_rating: number;
    rating_label: string;
    continuation_choice: 'continue' | 'discontinue';
    feedback_text: string;
  }) => Promise<any>;
  toggleDayCompletion: (dayNum: number) => void;
  toggleChecklistItem: (key: string) => void;
  logActivityItem: (type: string, amount: number) => Promise<void>;
  sendChat: (msg: string) => Promise<void>;
  saveMealEntry: (data: any) => Promise<void>;
  bookCoach: (coachId: string, date: string, time: string, notes?: string) => Promise<void>;
  bookFamily: (date: string, time: string, attendees?: number) => Promise<void>;
  scheduleFollowUpSession: (title: string, milestone: number, date: string, time: string) => Promise<void>;
  setProgramSchedule: (startDate: string, deliveryDate: string, kitReceived?: boolean) => Promise<void>;
  updateUserProfile: (data: any) => Promise<void>;
  resetAppData: (mode?: 'clean' | 'demo') => Promise<void>;
  adminUser: any | null;
  setAdminUser: (admin: any) => void;
  adminLogout: () => void;
  deviceViewMode: DeviceViewMode;
  setDeviceViewMode: (mode: DeviceViewMode) => void;
  networkError: string | null;
  isOffline: boolean;
  isSyncing: boolean;
  retrySync: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const getInitialScreen = (): ScreenName => {
    if (typeof window !== 'undefined') {
      const rawHash = window.location.hash ? window.location.hash.replace('#', '') : '';

      if (rawHash === 'admin' || rawHash === 'admin-login' || rawHash === 'ScreenAdminLogin') {
        return 'ScreenAdminLogin';
      }
      if (rawHash === 'ScreenAdminDashboard' || rawHash === 'admin-dashboard' || rawHash === 'dashboard') {
        const tok = window.sessionStorage?.getItem('wwc_admin_token');
        if (tok) {
          return 'ScreenAdminDashboard';
        }
        // Strict Admin Protection: Unauthenticated -> Redirect to Admin Login
        window.location.hash = 'ScreenAdminLogin';
        return 'ScreenAdminLogin';
      }

      // Customer screens
      if (rawHash && rawHash.startsWith('Screen')) {
        return rawHash as ScreenName;
      }

      return 'Screen01Splash';
    }
    return 'Screen01Splash';
  };

  const [currentScreen, setCurrentScreen] = useState<ScreenName>(getInitialScreen);
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedCoachForBooking, setSelectedCoachForBooking] = useState<any>(null);

  // Device view mode state ('mobile' | 'tablet' | 'auto')
  const [deviceViewMode, setDeviceViewModeState] = useState<DeviceViewMode>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage?.getItem('wwc_device_mode');
        if (saved === 'mobile' || saved === 'tablet' || saved === 'auto') return saved as DeviceViewMode;
      } catch {}
    }
    return 'tablet';
  });

  const setDeviceViewMode = (mode: DeviceViewMode) => {
    setDeviceViewModeState(mode);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage?.setItem('wwc_device_mode', mode);
      } catch {}
    }
  };

  // Admin user state
  const [adminUser, setAdminUserState] = useState<any>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.sessionStorage?.getItem('wwc_admin_session');
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const setAdminUser = (admin: any) => {
    setAdminUserState(admin);
    if (typeof window !== 'undefined') {
      if (admin) {
        window.sessionStorage?.setItem('wwc_admin_session', JSON.stringify(admin));
      } else {
        window.sessionStorage?.removeItem('wwc_admin_session');
      }
    }
  };

  const adminLogout = async () => {
    try {
      await api.adminLogout();
    } catch (_) {}
    setAdminUser(null);
    if (typeof window !== 'undefined') {
      window.sessionStorage?.removeItem('wwc_admin_session');
      window.sessionStorage?.removeItem('wwc_admin_token');
      delete (window as any).__wwc_admin_token;
      window.location.hash = 'ScreenAdminLogin';
    }
    setCurrentScreen('ScreenAdminLogin');
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHash = () => {
      const h = window.location.hash.replace('#', '');
      if (h === 'admin' || h === 'admin-login' || h === 'ScreenAdminLogin') {
        setCurrentScreen('ScreenAdminLogin');
      } else if (h === 'ScreenAdminDashboard' || h === 'admin-dashboard' || h === 'dashboard') {
        const tok = window.sessionStorage?.getItem('wwc_admin_token');
        if (!tok) {
          // Block unauthorized direct URL access
          window.location.hash = 'ScreenAdminLogin';
          setCurrentScreen('ScreenAdminLogin');
        } else {
          setCurrentScreen('ScreenAdminDashboard');
        }
      } else if (h && h.startsWith('Screen')) {
        setCurrentScreen(h as ScreenName);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // User state - clean initial state
  const [user, setUser] = useState<any>({
    id: '',
    name: '',
    email: '',
    mobile: '',
    age: 0,
    gender: '',
    place: '',
    preferred_language: '',
    avatar_url: '/assets/user_avatar.png',
    current_weight_kg: 0,
    goal_weight_kg: 0,
    start_weight_kg: 0,
    daily_score: 0,
    streak_days: 0,
    membership_plan: 'No Active Plan',
    membership_days_left: 0,
  });

  const [userGoals, setUserGoals] = useState<string[]>([]);
  const [activeGoalId, setActiveGoalId] = useState<string>('goal_weight');
  const [goalActivityDoneMap, setGoalActivityDoneMap] = useState<Record<string, boolean>>({});
  const [goalMetricsMap, setGoalMetricsMap] = useState<Record<string, number>>({});
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isTrialActive, setIsTrialActive] = useState<boolean>(false);

  // Programme state - clean Day 1 (configured 25-day cycle)
  const [programmeData, setProgrammeData] = useState<any>({
    title: 'Your 25-Day Programme',
    description: 'A structured, guided plan for visible and sustainable results.',
    current_day: 1,
    total_days: 25,
    cycle_days: 25,
    completed_count: 0,
    progress_percentage: 0,
    start_date: '2026-11-23',
    delivery_date: '2026-11-25',
    kit_received: true,
  });

  // Daily checklist state - clean Day 1 (0% completed)
  const [checklistData, setChecklistData] = useState<any>({
    day_number: 1,
    total_days: 25,
    score: 0,
    completed_items: 0,
    total_items: 5,
    meals: { completed: 0, target: 3, done: false },
    shake: { completed: 0, target: 1, done: false },
    water: { current: 0.0, target: 2.5, unit: 'L', done: false },
    exercise: { current: 0, target: 30, unit: 'min', done: false },
    steps: { current: 0, target: 10000, unit: 'steps', done: false },
    snacks: { completed: 0, target: 1, done: false },
    weight: { current: 0, unit: 'kg' },
  });

  // Chat state - matching reference prototype
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      id: 'msg_1',
      sender: 'user',
      message: "Hi Coach, I've completed today's workout and meal plan. Is this meal okay for dinner?",
      created_at: '10:24 AM',
    },
    {
      id: 'msg_2',
      sender: 'coach',
      message: 'Hi! 👋\nYes, your dinner looks good.\nIt\'s balanced and supports your\nwellness goals. Keep it up! 💪',
      recommendation_card: {
        title: 'Recommended Dinner Options',
        subtitle: 'High protein • Low calorie',
        action: 'View Recipe',
      },
      created_at: '10:28 AM',
    },
    {
      id: 'msg_3',
      sender: 'user',
      message: 'Great, Thank you! 😊',
      created_at: '10:30 AM',
    },
  ]);

  // Coaches state
  const [coaches, setCoaches] = useState<any[]>([]);
  const [quickSuggestions, setQuickSuggestions] = useState<string[]>([
    'Can you suggest high-protein breakfast?',
    'Is my dinner balanced for weight loss?',
    '15-minute core exercise?',
    'Healthy evening snacks?',
    'How much water should I drink?',
    'Tips for better sleep tonight?',
  ]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [followups, setFollowups] = useState<any[]>([]);
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);
  const [referralData, setReferralData] = useState<any>(null);
  const [modalPayload, setModalPayload] = useState<any>(null);
  const [verificationsData, setVerificationsData] = useState<any>({
    total: 0,
    approved_count: 0,
    pending_count: 0,
    rejected_count: 0,
    items: [],
    by_category: {},
  });
  const [meetingsData, setMeetingsData] = useState<any>({
    status: 'success',
    upcoming_count: 1,
    history_count: 2,
    upcoming: [],
    history: [],
    all: [],
  });
  const [activeMeetingCall, setActiveMeetingCall] = useState<any | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const retrySync = async () => {
    setIsSyncing(true);
    setNetworkError(null);
    try {
      await loadInitialData();
      if (user && user.id) {
        await refreshReferrals();
      }
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const unsub = api.subscribeNetwork((status, msg) => {
      if (status === 'ok') {
        setNetworkError(null);
        setIsOffline(false);
      } else {
        setNetworkError(msg || 'Network connection interrupted.');
      }
    });

    if (typeof window !== 'undefined' && window.addEventListener) {
      const handleOnline = () => {
        setIsOffline(false);
        setNetworkError(null);
        retrySync();
      };
      const handleOffline = () => {
        setIsOffline(true);
        setNetworkError('You are offline. Reconnect to sync live wellness data.');
      };
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        unsub();
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
    return () => unsub();
  }, []);

  // Initial load & session restoration
  useEffect(() => {
    loadInitialData();
    restoreSession();

    if (typeof window !== 'undefined') {
      const handleHashChange = () => {
        const hash = window.location.hash.replace('#', '');
        if (hash.startsWith('PhotoVerificationCoach')) {
          openModal('PhotoVerification', { view: 'coach_review', category: 'meals' });
        } else if (hash.startsWith('PhotoVerification')) {
          const cat = hash.split('?')[1]?.split('=')[1] || 'meals';
          openModal('PhotoVerification', { view: 'evidence', category: cat });
        } else if (hash === 'ScreenAdminDashboard' || hash === 'admin' || hash === 'admin-dashboard' || hash === 'dashboard') {
          const tok = window.sessionStorage?.getItem('wwc_admin_token');
          if (tok) {
            navigateTo('ScreenAdminDashboard');
          } else {
            navigateTo('ScreenAdminLogin');
          }
        } else if (hash === 'ScreenAdminLogin' || hash === 'admin-login') {
          navigateTo('ScreenAdminLogin');
        } else if (hash.startsWith('Screen')) {
          if (window.sessionStorage) {
            window.sessionStorage.setItem('wwc_navigated', '1');
          }
          navigateTo(hash as ScreenName);
        }
      };

      window.addEventListener('hashchange', handleHashChange);
      // Immediately honor hash on initial load if present
      if (window.location && window.location.hash && window.location.hash.startsWith('#Screen')) {
        handleHashChange();
      }

      (window as any).wwc = {
        openModal,
        closeModal,
        navigateTo,
        loadVerifications,
        uploadVerification,
        reviewVerification,
        setActiveGoalId,
        setUserGoals,
        saveSelectedGoals,
        toggleGoalActivity,
        logGoalMetric,
        activeGoalId,
        userGoals,
      };

      return () => {
        window.removeEventListener('hashchange', handleHashChange);
      };
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).wwc) {
      (window as any).wwc.activeGoalId = activeGoalId;
      (window as any).wwc.userGoals = userGoals;
      (window as any).wwc.setActiveGoalId = setActiveGoalId;
      (window as any).wwc.setUserGoals = setUserGoals;
      (window as any).wwc.saveSelectedGoals = saveSelectedGoals;
    }
  }, [activeGoalId, userGoals]);

  const restoreSession = async () => {
    try {
      // 1. If URL has a specific screen hash requested, always honor it!
      if (typeof window !== 'undefined' && window.location && window.location.hash) {
        const hashTarget = window.location.hash.replace('#', '');
        if (hashTarget === 'ScreenAdminDashboard' || hashTarget === 'admin-dashboard' || hashTarget === 'dashboard') {
          const tok = window.sessionStorage?.getItem('wwc_admin_token');
          if (tok) {
            navigateTo('ScreenAdminDashboard');
          } else {
            navigateTo('ScreenAdminLogin');
          }
          return;
        }
        if (hashTarget === 'ScreenAdminLogin' || hashTarget === 'admin' || hashTarget === 'admin-login') {
          navigateTo('ScreenAdminLogin');
          return;
        }
        if (hashTarget.startsWith('Screen')) {
          if (window.sessionStorage) {
            window.sessionStorage.setItem('wwc_navigated', '1');
          }
          navigateTo(hashTarget as ScreenName);
          return;
        }
      }

      // 2. Customer App Session: If user logged in, go to Home Dashboard, else Splash Screen
      let saved = await AsyncStorage.getItem('wwc_user_session');
      if (!saved && typeof window !== 'undefined' && window.localStorage) {
        saved = window.localStorage.getItem('wwc_user_session');
      }
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id) {
          setUser(parsed);
          await loadUserData(parsed.id);
          navigateTo('Screen16HomeDashboard');
          return;
        }
      }
      navigateTo('Screen01Splash');
    } catch (e) {
      console.log('Error restoring session:', e);
    }
  };

  const loadUserData = async (userId: string) => {
    try {
      const [uProfile, chk, prog, chat] = await Promise.all([
        api.getProfile(userId),
        api.getChecklist(userId),
        api.getProgramme(),
        api.getChatHistory(userId),
      ]);
      if (uProfile && uProfile.id) {
        setUser((prev: any) => ({ ...prev, ...uProfile }));
      }
      if (chk) setChecklistData(chk);
      if (prog) setProgrammeData(prog);
      if (chat) {
        const msgs = Array.isArray(chat) ? chat : (chat.messages || []);
        if (msgs.length > 0) setChatMessages(msgs);
        if (chat.quick_suggestions && Array.isArray(chat.quick_suggestions) && chat.quick_suggestions.length > 0) {
          setQuickSuggestions(chat.quick_suggestions);
        }
      }
      await loadVerifications(userId);
      await loadMeetings(userId);
      try {
        const uGoals = await api.getUserGoals(userId);
        if (Array.isArray(uGoals) && uGoals.length > 0) {
          const gids = uGoals.map((g: any) => g.id || g);
          setUserGoals(gids);
          if (gids[0]) setActiveGoalId(gids[0]);
        }
      } catch (err) {
        // Keep default active goals
      }
    } catch (e) {
      console.log('Error loading user-specific data:', e);
    }
  };

  const loadVerifications = async (userId?: string) => {
    const uid = userId || user.id || 'user_member';
    try {
      const res = await api.getVerifications(uid);
      if (res && res.status === 'success') {
        setVerificationsData(res);
      }
    } catch (e) {
      console.log('Error loading verifications:', e);
    }
  };

  const uploadVerification = async (
    category: string,
    photoData: string,
    source: 'camera' | 'gallery' = 'camera',
    title?: string,
    notes?: string,
    metricValue?: string
  ) => {
    const uid = user.id || 'user_member';
    try {
      const res = await api.uploadEvidence({
        user_id: uid,
        category,
        title,
        photo_data: photoData,
        source,
        notes,
        metric_value: metricValue,
      });
      await loadVerifications(uid);
      const chk = await api.getTodayChecklist(uid);
      if (chk) setChecklistData(chk);
      return res;
    } catch (e) {
      console.log('Error uploading verification:', e);
      return null;
    }
  };

  const reviewVerification = async (
    verificationId: string,
    status: 'approved' | 'rejected',
    feedback?: string
  ) => {
    try {
      const res = await api.reviewEvidence({
        verification_id: verificationId,
        status,
        coach_feedback: feedback,
        coach_name: 'Priya Sharma',
      });
      const uid = user.id || 'user_member';
      await loadVerifications(uid);
      return res;
    } catch (e) {
      console.log('Error reviewing verification:', e);
      return null;
    }
  };

  const loadMeetings = async (userId?: string) => {
    const uid = userId || user.id || 'user_member';
    try {
      const res = await api.getMeetings(uid);
      if (res && res.status === 'success') {
        setMeetingsData(res);
      }
    } catch (e) {
      console.log('Error loading online meetings:', e);
    }
  };

  const scheduleMeeting = async (data: any) => {
    const uid = user.id || 'user_member';
    try {
      const res = await api.scheduleMeeting({ ...data, user_id: uid });
      await loadMeetings(uid);
      return res;
    } catch (e) {
      console.log('Error scheduling meeting:', e);
      return null;
    }
  };

  const rescheduleMeeting = async (meetingId: string, date: string, time: string, reason?: string) => {
    const uid = user.id || 'user_member';
    try {
      const res = await api.rescheduleMeeting(meetingId, date, time, reason);
      await loadMeetings(uid);
      return res;
    } catch (e) {
      console.log('Error rescheduling meeting:', e);
      return null;
    }
  };

  const cancelMeeting = async (meetingId: string, reason?: string) => {
    const uid = user.id || 'user_member';
    try {
      const res = await api.cancelMeeting(meetingId, reason);
      await loadMeetings(uid);
      return res;
    } catch (e) {
      console.log('Error cancelling meeting:', e);
      return null;
    }
  };

  const toggleMeetingReminder = async (meetingId: string, enabled: boolean, minutes: number = 15) => {
    const uid = user.id || 'user_member';
    try {
      const res = await api.toggleMeetingReminder(meetingId, enabled, minutes);
      await loadMeetings(uid);
      return res;
    } catch (e) {
      console.log('Error toggling meeting reminder:', e);
      return null;
    }
  };

  const joinMeetingCall = (meeting?: any) => {
    const target = meeting || (meetingsData?.upcoming && meetingsData.upcoming[0]) || {
      coach_name: 'Priya Sharma',
      coach_title: 'Senior Wellness Coach',
      meeting_purpose: '1-on-1 Consultation',
    };
    setActiveMeetingCall(target);
    openModal('OnlineMeetings', { mode: 'call', meeting: target });
  };

  const endMeetingCall = () => {
    setActiveMeetingCall(null);
    closeModal();
  };

  const loadInitialData = async () => {
    try {
      const [cList, aData, folList, famList, refData, chk] = await Promise.all([
        api.getCoaches(),
        api.getAnalytics('user_member'),
        api.getFollowUps('user_member'),
        api.getFamilyMembers('user_member'),
        api.getReferralInfo('user_member'),
        api.getChecklist('user_member'),
      ]);
      setCoaches(cList);
      setAnalyticsData(aData);
      setFollowups(folList);
      setFamilyMembers(famList);
      setReferralData(refData);
      if (chk) {
        setChecklistData(chk);
      }
      await loadVerifications('user_member');
      await loadMeetings('user_member');
    } catch (e) {
      console.log('Error loading initial data:', e);
    }
  };

  const navigateTo = (screen: ScreenName) => {
    // Strict RBAC Guard: If attempting to access Admin Dashboard, verify Super Admin token
    if (screen === 'ScreenAdminDashboard') {
      const tok = typeof window !== 'undefined' ? window.sessionStorage?.getItem('wwc_admin_token') : null;
      if (!tok) {
        if (typeof window !== 'undefined' && window.location) {
          window.location.hash = 'ScreenAdminLogin';
        }
        setCurrentScreen('ScreenAdminLogin');
        return;
      }
    }

    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem('wwc_navigated', '1');
    }
    setCurrentScreen(screen);
    if (typeof window !== 'undefined' && window.location) {
      window.location.hash = screen;
    }
    // Update active tab if screen matches tab
    if (screen === 'Screen16HomeDashboard' || screen === 'Screen17UploadMeals' || screen === 'Screen18ReferEarn') setActiveTab('home');
    else if (screen === 'Screen09Programme' || screen === 'Screen10DailyChecklist') setActiveTab('programme');
    else if (screen === 'Screen11ChatCoach' || screen === 'Screen12CoachSupport') setActiveTab('coach');
    else if (screen === 'Screen13Analytics' || screen === 'Screen21DailyTrackingAnalytics' || screen === 'Screen14FollowUpPlan' || screen === 'Screen15FamilyWellness') setActiveTab('analytics');
    else if (screen === 'Screen20Profile' || screen === 'Screen19ProgrammeCompletion') setActiveTab('profile');
  };

  const switchTab = (tab: TabName) => {
    setActiveTab(tab);
    switch (tab) {
      case 'home':
        navigateTo('Screen16HomeDashboard');
        break;
      case 'programme':
        navigateTo('Screen10DailyChecklist');
        break;
      case 'coach':
        navigateTo('Screen11ChatCoach');
        break;
      case 'analytics':
        navigateTo('Screen13Analytics');
        break;
      case 'profile':
        navigateTo('Screen20Profile');
        break;
    }
  };

  const openModal = (modalName: string, payload?: any) => {
    if (payload) {
      setSelectedCoachForBooking(payload);
      setModalPayload(payload);
    } else {
      setModalPayload(null);
    }
    setActiveModal(modalName);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalPayload(null);
  };

  const loginUser = async (username: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    const u = (username || '').trim();
    const p = (pass || '').trim();

    if (!u) {
      return { success: false, error: 'Please enter your Email or Mobile Number.' };
    }
    if (!p) {
      return { success: false, error: 'Please enter your password.' };
    }

    try {
      const res = await api.login(u, p);
      if (res.success && res.user) {
        setUser(res.user);
        try {
          await AsyncStorage.setItem('wwc_user_session', JSON.stringify(res.user));
          if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem('wwc_user_session', JSON.stringify(res.user));
          }
        } catch (e) {
          // ignore storage error
        }
        await loadUserData(res.user.id);
        // Customer goals were already collected during registration; navigate directly to Main Dashboard
        navigateTo('Screen16HomeDashboard');
        return { success: true };
      }
      return {
        success: false,
        error: res.error || 'Invalid Username/User ID or Password. Please try again.',
      };
    } catch (e: any) {
      return {
        success: false,
        error: 'Unable to connect to login server. Please try again.',
      };
    }
  };

  const loginSocial = async (provider: 'google' | 'apple'): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await api.socialLogin(provider);
      if (res.success && res.user) {
        setUser(res.user);
        try {
          await AsyncStorage.setItem('wwc_user_session', JSON.stringify(res.user));
          if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem('wwc_user_session', JSON.stringify(res.user));
          }
        } catch (_) {}
        await loadUserData(res.user.id);
        // Customer goals were already collected during registration; navigate directly to Main Dashboard
        navigateTo('Screen16HomeDashboard');
        return { success: true };
      }
      return { success: false, error: res.error || 'Social sign-in failed' };
    } catch {
      return { success: false, error: 'Social sign-in failed' };
    }
  };

  const logoutUser = async () => {
    try {
      await api.logout();
      await AsyncStorage.removeItem('wwc_user_session');
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem('wwc_user_session');
      }
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.removeItem('wwc_navigated');
      }
    } catch (e) {
      // ignore
    }
    setUser({
      id: '',
      username: '',
      name: '',
      email: '',
      mobile: '',
      age: 0,
      gender: '',
      avatar_url: '/assets/user_avatar.png',
      current_weight_kg: 0,
      goal_weight_kg: 0,
      start_weight_kg: 0,
      daily_score: 0,
      streak_days: 0,
      membership_plan: 'No Active Plan',
      membership_days_left: 0,
    });
    navigateTo('Screen01Splash');
  };

  const registerUser = async (data: any): Promise<boolean> => {
    try {
      const res = await api.register(data);
      const userId = (res && res.user_id) || `user_${Date.now()}`;
      const savedGoals = (data.wellness_goals && data.wellness_goals.length > 0)
        ? data.wellness_goals
        : (res && res.wellness_goals && res.wellness_goals.length > 0)
        ? res.wellness_goals
        : [];

      const sessionUser = {
        id: userId,
        name: data.name,
        email: data.email,
        gender: data.gender || '',
        age: data.age || 0,
        place: data.place || '',
        preferred_language: data.preferred_language || '',
        wellness_goals: savedGoals,
      };

      setUser((prev: any) => ({ ...prev, ...sessionUser }));
      setUserGoals(savedGoals);
      if (savedGoals[0]) {
        setActiveGoalId(savedGoals[0]);
      }

      try {
        await AsyncStorage.setItem('wwc_user_session', JSON.stringify(sessionUser));
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('wwc_user_session', JSON.stringify(sessionUser));
        }
      } catch (err) {
        // ignore
      }

      // Navigate to dedicated Wellness Goals Selection screen immediately after creating account
      navigateTo('Screen05WellnessGoals');
      return true;
    } catch (e) {
      console.log('Registration error:', e);
      return false;
    }
  };

  const toggleGoal = (goalId: string) => {
    setUserGoals((prev) => {
      const next = prev.includes(goalId) ? prev.filter((g) => g !== goalId) : [...prev, goalId];
      if (next.length > 0 && (!activeGoalId || !next.includes(activeGoalId))) {
        setActiveGoalId(next[0]);
      }
      return next;
    });
  };

  const saveSelectedGoals = async (goalIds: string[], subcategories?: any, responses?: any) => {
    setUserGoals(goalIds);
    if (goalIds.length > 0) setActiveGoalId(goalIds[0]);
    if (user && user.id) {
      await api.saveGoals(user.id, goalIds, subcategories, responses);
    }
  };

  const submitWellnessAssessment = async (data: {
    overall_wellness_rating: number;
    overall_wellness_label: string;
    previous_nutrition_experience: string;
    zoom_meeting_slot: string;
  }) => {
    const uid = user && user.id ? user.id : 'guest';
    const res = await api.saveWellnessAssessment({
      user_id: uid,
      ...data,
    });
    setUser((prev: any) => ({
      ...prev,
      wellness_assessment: data,
    }));
    return res;
  };

  const toggleGoalActivity = async (goalId: string, activityId: string) => {
    const key = `${goalId}_${activityId}`;
    const nextDone = !goalActivityDoneMap[key];
    setGoalActivityDoneMap((prev) => ({ ...prev, [key]: nextDone }));
    if (user && user.id) {
      await api.toggleGoalActivity(goalId, user.id, activityId, undefined, nextDone);
    }
  };

  const logGoalMetric = async (goalId: string, metricKey: string, value: number, notes?: string) => {
    const key = `${goalId}_${metricKey}`;
    setGoalMetricsMap((prev) => ({ ...prev, [key]: value }));
    if (user && user.id) {
      await api.logGoalMetric(goalId, user.id, metricKey, value, notes);
    }
  };

  const selectMembershipPlan = async (planId: string, paymentMethod: string = 'UPI', skipNavigate: boolean = false) => {
    setSelectedPlan(planId);
    const planNames: Record<string, { name: string; days: number }> = {
      plan_1m: { name: '1 Month Plan', days: 30 },
      plan_3m: { name: '3 Months Plan', days: 90 },
      plan_6m: { name: '6 Months Plan', days: 180 },
    };
    const info = planNames[planId] || { name: '1 Month Plan', days: 30 };

    if (user && user.id) {
      await api.subscribe(user.id, planId, paymentMethod);
    }

    const updatedUser = {
      ...user,
      membership_plan: `${info.name} (Active)`,
      membership_days_left: info.days,
    };
    setUser(updatedUser);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('wwc_user_session', JSON.stringify(updatedUser));
      }
      await AsyncStorage.setItem('wwc_user_session', JSON.stringify(updatedUser));
    } catch (e) {}

    if (!skipNavigate) {
      navigateTo('Screen08MembershipBenefits');
    }
  };

  const activateTrial = async () => {
    setIsTrialActive(true);
    if (user && user.id) {
      await api.startFreeTrial(user.id);
    }
    const updatedUser = {
      ...user,
      membership_plan: '2-Day Free Trial (Active)',
      membership_days_left: 2,
    };
    setUser(updatedUser);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('wwc_user_session', JSON.stringify(updatedUser));
      }
      await AsyncStorage.setItem('wwc_user_session', JSON.stringify(updatedUser));
    } catch (e) {}

    navigateTo('Screen07MembershipPlan');
  };

  const submitFreeTrialFeedback = async (data: {
    star_rating: number;
    rating_label: string;
    continuation_choice: 'continue' | 'discontinue';
    feedback_text: string;
  }) => {
    const uid = user && user.id ? user.id : 'guest';
    const res = await api.submitTrialFeedback({
      user_id: uid,
      ...data,
      trial_plan: user?.membership_plan || '2-Day Free Trial',
    });
    const updatedUser = {
      ...user,
      trial_feedback: data,
    };
    setUser(updatedUser);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('wwc_user_session', JSON.stringify(updatedUser));
      }
      await AsyncStorage.setItem('wwc_user_session', JSON.stringify(updatedUser));
    } catch (e) {}
    return res;
  };

  const refreshReferrals = async () => {
    const uid = user && user.id ? user.id : 'user_member';
    const refData = await api.getReferralInfo(uid);
    setReferralData(refData);
  };

  const redeemAchievementGift = async (achId: string) => {
    const uid = user && user.id ? user.id : 'user_member';
    await api.redeemAchievementGift(uid, achId);
    await refreshReferrals();
  };

  const toggleDayCompletion = (dayNum: number) => {
    setProgrammeData((prev: any) => {
      const isCurrentlyDone = dayNum <= prev.completed_count;
      const newCount = isCurrentlyDone ? Math.max(0, dayNum - 1) : Math.max(prev.completed_count, dayNum);
      return {
        ...prev,
        completed_count: newCount,
        progress_percentage: Math.round((newCount / 25) * 100),
      };
    });
  };

  const toggleChecklistItem = (key: string) => {
    setChecklistData((prev: any) => {
      const current = prev[key];
      const newDone = !current.done;
      const updated = {
        ...prev,
        [key]: {
          ...current,
          done: newDone,
          completed: newDone ? current.target : 0,
        },
      };

      // Recalculate score
      const doneKeys = ['meals', 'shake', 'water', 'exercise', 'snacks'];
      const totalDone = doneKeys.filter((k) => updated[k]?.done).length;
      updated.completed_items = totalDone;
      updated.score = Math.round((totalDone / doneKeys.length) * 100);

      return updated;
    });
  };

  const logActivityItem = async (type: string, amount: number) => {
    await api.logActivity(user.id, type, amount);
    setChecklistData((prev: any) => {
      const copy = { ...prev };
      if (type === 'water') {
        copy.water.current = Math.min(4.0, +(copy.water.current + amount).toFixed(1));
        copy.water.done = copy.water.current >= copy.water.target;
      } else if (type === 'exercise') {
        copy.exercise.current += amount;
        copy.exercise.done = copy.exercise.current >= copy.exercise.target;
      } else if (type === 'steps') {
        copy.steps.current += amount;
        copy.steps.done = copy.steps.current >= copy.steps.target;
      }
      return copy;
    });
    closeModal();
  };

  const sendChat = async (msg: string) => {
    if (!msg.trim()) return;
    const timeDisplay = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `u_${Date.now()}`,
      sender: 'user',
      message: msg,
      created_at: timeDisplay,
    };
    setChatMessages((prev) => [...prev, userMsg]);

    try {
      const targetUserId = (user && user.id) ? user.id : 'user_member';
      const res = await api.sendChatMessage(targetUserId, msg);
      if (res && res.coach_message) {
        setChatMessages((prev) => [...prev, res.coach_message]);
      }
    } catch (e) {
      console.log('Error sending chat message:', e);
    }
  };

  const saveMealEntry = async (data: any) => {
    await api.saveMeal({ ...data, user_id: user.id });
    setChecklistData((prev: any) => ({
      ...prev,
      meals: { ...prev.meals, completed: Math.min(3, prev.meals.completed + 1), done: true },
    }));
  };

  const bookCoach = async (coachId: string, date: string, time: string, notes?: string) => {
    await api.bookCoachSession(user.id, coachId, date, time, notes);
    closeModal();
  };

  const bookFamily = async (date: string, time: string, attendees?: number) => {
    await api.bookFamilySession({ user_id: user.id, session_date: date, session_time: time, attendees_count: attendees });
    closeModal();
  };

  const scheduleFollowUpSession = async (title: string, milestone: number, date: string, time: string) => {
    await api.scheduleFollowUp({ user_id: user.id, title, day_milestone: milestone, session_date: date, session_time: time });
    setFollowups((prev) => [
      ...prev,
      { id: `fol_${Date.now()}`, title, day_milestone: milestone, session_date: date, session_time: time, status: 'Upcoming', description: 'Follow-up scheduled' },
    ]);
    closeModal();
  };

  const setProgramSchedule = async (startDate: string, deliveryDate: string, kitReceived = true) => {
    setProgrammeData((prev: any) => ({
      ...prev,
      start_date: startDate,
      delivery_date: deliveryDate,
      kit_received: kitReceived,
      cycle_days: 25,
    }));
    setUser((prev: any) => {
      const updated = {
        ...prev,
        program_start_date: startDate,
        kit_delivery_date: deliveryDate,
        kit_received: kitReceived,
        cycle_days: 25,
      };
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('wwc_user_session', JSON.stringify(updated));
        }
      } catch (err) {}
      return updated;
    });
    if (user?.id) {
      try {
        await api.updateProgrammeSchedule(user.id, startDate, deliveryDate, kitReceived);
      } catch (err) {
        console.log('Error updating schedule:', err);
      }
    }
  };

  const updateUserProfile = async (data: any) => {
    setUser((prev: any) => {
      const updated = { ...prev, ...data };
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('wwc_user_session', JSON.stringify(updated));
        }
      } catch (err) {}
      return updated;
    });
    if (user?.id) {
      try {
        await api.updateProfile(user.id, data);
      } catch (e) {
        console.log('Error updating profile in backend:', e);
      }
    }
  };

  const resetAppData = async (mode: 'clean' | 'demo' = 'clean') => {
    try {
      await api.resetDatabase(mode);
    } catch (e) {
      console.log('Reset database error:', e);
    }

    if (mode === 'clean') {
      setUser({
        id: '',
        name: '',
        email: '',
        mobile: '',
        age: 0,
        gender: '',
        avatar_url: '/assets/user_avatar.png',
        current_weight_kg: 0,
        goal_weight_kg: 0,
        start_weight_kg: 0,
        daily_score: 0,
        streak_days: 0,
        membership_plan: 'No Active Plan',
        membership_days_left: 0,
      });
      setUserGoals([]);
      setSelectedPlan('');
      setIsTrialActive(false);
      setProgrammeData({
        title: 'Your 25-Day Programme',
        description: 'A structured, guided plan for visible and sustainable results.',
        current_day: 1,
        total_days: 25,
        completed_count: 0,
        progress_percentage: 0,
      });
      setChecklistData({
        day_number: 1,
        total_days: 25,
        score: 0,
        completed_items: 0,
        total_items: 5,
        meals: { completed: 0, target: 3, done: false },
        shake: { completed: 0, target: 1, done: false },
        water: { current: 0.0, target: 2.5, unit: 'L', done: false },
        exercise: { current: 0, target: 30, unit: 'min', done: false },
        steps: { current: 0, target: 10000, unit: 'steps', done: false },
        snacks: { completed: 0, target: 1, done: false },
        weight: { current: 0, unit: 'kg' },
      });
      setChatMessages([
        {
          id: 'msg_welcome',
          sender: 'coach',
          message: "Hello! 👋 I am Coach Priya Sharma. How can I assist you on your wellness journey today?",
          created_at: 'Just now',
        },
      ]);
      setFollowups([]);
      setFamilyMembers([]);
      navigateTo('Screen01Splash');
    } else {
      // Demo mode
      await loadInitialData();
      setUserGoals(['goal_weight', 'goal_energy', 'goal_overall']);
      setSelectedPlan('plan_1m');
      setIsTrialActive(false);
      setProgrammeData({
        title: 'Your 25-Day Programme',
        description: 'A structured, guided plan for visible and sustainable results.',
        current_day: 5,
        total_days: 25,
        completed_count: 5,
        progress_percentage: 20,
      });
      setChecklistData({
        day_number: 5,
        total_days: 25,
        score: 80,
        completed_items: 4,
        total_items: 5,
        meals: { completed: 3, target: 3, done: true },
        shake: { completed: 1, target: 1, done: true },
        water: { current: 2.5, target: 2.5, unit: 'L', done: true },
        exercise: { current: 30, target: 30, unit: 'min', done: true },
        steps: { current: 6240, target: 10000, unit: 'steps', done: false },
        snacks: { completed: 1, target: 1, done: true },
        weight: { current: 82.5, unit: 'kg' },
      });
      setChatMessages([
        {
          id: 'msg_1',
          sender: 'user',
          message: "Hi Coach, I've completed today's workout and meal plan. Is this meal okay for dinner?",
          created_at: '10:24 AM',
        },
        {
          id: 'msg_2',
          sender: 'coach',
          message: 'Hi! 👋 Yes, your dinner looks good. It\'s balanced and supports your wellness goals. Keep it up! 💪',
          recommendation_card: {
            title: 'Recommended Dinner Options',
            subtitle: 'High protein • Low calorie',
            action: 'View Recipe',
          },
          created_at: '10:28 AM',
        },
        {
          id: 'msg_3',
          sender: 'user',
          message: 'Great, Thank you! 😊',
          created_at: '10:30 AM',
        },
      ]);
      navigateTo('Screen16HomeDashboard');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        activeTab,
        user,
        userGoals,
        setUserGoals,
        activeGoalId,
        setActiveGoalId,
        goalActivityDoneMap,
        toggleGoalActivity,
        goalMetricsMap,
        logGoalMetric,
        saveSelectedGoals,
        submitWellnessAssessment,
        selectedPlan,
        isTrialActive,
        programmeData,
        checklistData,
        chatMessages,
        quickSuggestions,
        coaches,
        analyticsData,
        followups,
        familyMembers,
        referralData,
        refreshReferrals,
        redeemAchievementGift,
        activeModal,
        modalPayload,
        selectedCoachForBooking,
        verificationsData,
        loadVerifications,
        uploadVerification,
        reviewVerification,
        meetingsData,
        activeMeetingCall,
        loadMeetings,
        scheduleMeeting,
        rescheduleMeeting,
        cancelMeeting,
        toggleMeetingReminder,
        joinMeetingCall,
        endMeetingCall,
        navigateTo,
        switchTab,
        openModal,
        closeModal,
        loginUser,
        loginSocial,
        logoutUser,
        registerUser,
        toggleGoal,
        selectMembershipPlan,
        activateTrial,
        submitFreeTrialFeedback,
        toggleDayCompletion,
        toggleChecklistItem,
        logActivityItem,
        sendChat,
        saveMealEntry,
        bookCoach,
        bookFamily,
        scheduleFollowUpSession,
        setProgramSchedule,
        updateUserProfile,
        resetAppData,
        adminUser,
        setAdminUser,
        adminLogout,
        deviceViewMode,
        setDeviceViewMode,
        networkError,
        isOffline,
        isSyncing,
        retrySync,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

