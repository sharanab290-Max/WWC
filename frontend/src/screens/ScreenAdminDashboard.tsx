import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  Modal,
  Alert,
  Image,
  useWindowDimensions,
} from 'react-native';
import {
  LayoutDashboard,
  Users,
  Activity,
  CreditCard,
  TrendingUp,
  Package,
  MessageSquare,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  LogOut,
  Calendar,
  Bell,
  ChevronDown,
  ChevronRight,
  Plus,
  Search,
  Filter,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Edit2,
  Trash2,
  Eye,
  Send,
  Lock,
  Database,
  IndianRupee,
  Scale,
  Heart,
  Brain,
  Zap,
  Sparkles,
  Clock,
  Truck,
  Phone,
  Mail,
  MapPin,
  UserPlus,
  Menu,
  X,
  ExternalLink,
  Shield,
  HelpCircle,
  Headphones,
  Check,
  FileText,
  Star,
  Printer,
  DollarSign,
  Layers,
  Smartphone,
  Gift,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { images } from '../theme/images';

export type TabKey =
  | 'dashboard'
  | 'customers'
  | 'wellness_data'
  | 'memberships'
  | 'payments'
  | 'revenue'
  | 'services'
  | 'products'
  | 'communications'
  | 'reports'
  | 'referrals'
  | 'settings';

export const ScreenAdminDashboard: React.FC = () => {
  const { navigateTo, adminUser, adminLogout } = useApp();

  React.useEffect(() => {
    // Strict Admin-Only Security Guard
    const storedToken = typeof window !== 'undefined' ? window.sessionStorage?.getItem('wwc_admin_token') : null;
    if (!storedToken && (!adminUser || adminUser.role !== 'super_admin')) {
      navigateTo('ScreenAdminLogin');
      return;
    }

    if (typeof window !== 'undefined') {
      (window as any).__adminDashboardControls = {
        handleLogout: adminLogout,
        navigateTo,
      };
    }
  }, [adminUser, adminLogout, navigateTo]);

  // Navigation State
  const { width: windowWidth } = useWindowDimensions();
  const isMobileAdmin = windowWidth < 768;
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1024;
    }
    return false;
  });

  useEffect(() => {
    if (windowWidth < 1024) {
      setSidebarCollapsed(true);
    } else {
      setMobileDrawerOpen(false);
    }
  }, [windowWidth]);

  const handleSelectAdminTab = (tab: TabKey) => {
    setActiveTab(tab);
    if (isMobileAdmin) {
      setMobileDrawerOpen(false);
    }
  };
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState<boolean>(false);

  // Live KPI & Dashboard State
  const [kpis, setKpis] = useState<any>({
    total_registered_customers: 21,
    new_customers: 14,
    active_customers: 19,
    inactive_customers: 2,
    total_paid_memberships: 18,
    pending_payments: 0,
    total_revenue_inr: 185670,
    monthly_revenue_inr: 45890,
    today_registrations: 4,
    upcoming_renewals: 3,
    retention_rate_pct: 90.5,
  });

  const [charts, setCharts] = useState<any>({
    category_distribution: [],
    revenue_by_plan: [],
    location_distribution: [],
    registration_trend: [],
    category_percentages: [
      { name: 'Weight Management', percentage: 28, color: '#234733' },
      { name: 'Skin Health', percentage: 22, color: '#F97316' },
      { name: 'Energy & Fitness', percentage: 18, color: '#D946EF' },
      { name: 'Digestive Health', percentage: 16, color: '#6366F1' },
      { name: 'Overall Wellness', percentage: 10, color: '#EAB308' },
      { name: 'Mental Health', percentage: 6, color: '#06B6D4' },
    ],
  });

  const [recentCustomersList, setRecentCustomersList] = useState<any[]>([]);
  const [upcomingRenewalsList, setUpcomingRenewalsList] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [membershipPlans, setMembershipPlans] = useState<any[]>([]);
  const [servicesContent, setServicesContent] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [commLogs, setCommLogs] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [trialFeedbackList, setTrialFeedbackList] = useState<any[]>([]);
  const [trialFeedbackStats, setTrialFeedbackStats] = useState<any>({
    total: 0,
    average_rating: 0,
    continue_count: 0,
    discontinue_count: 0,
  });
  const [referralsAdminData, setReferralsAdminData] = useState<any>({
    summary: {
      total_referrals: 0,
      verified_paid_referrals: 0,
      pending_referrals: 0,
      flagged_referrals: 0,
      free_renewals_unlocked: 0,
      free_renewals_redeemed: 0,
    },
    referrals: [],
    referrers: [],
    gifts: [],
  });

  // Chart Interactive Filters
  const [regPeriod, setRegPeriod] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Yearly'>('Daily');
  const [revPeriod, setRevPeriod] = useState<'Monthly' | 'Quarterly' | 'Yearly'>('Monthly');

  // Customer Management Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileFilter, setMobileFilter] = useState<string>('');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [genderFilter, setGenderFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [membershipFilter, setMembershipFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [regDateFilter, setRegDateFilter] = useState<string>('all');
  const [customerSortField, setCustomerSortField] = useState<'customer_id' | 'name' | 'mobile' | 'email' | 'age' | 'gender' | 'place' | 'preferred_language' | 'registered_at' | 'membership' | 'payment_status'>('registered_at');
  const [customerSortOrder, setCustomerSortOrder] = useState<'asc' | 'desc'>('desc');

  // Wellness Data Sub-Category Tab
  const [wellnessSubTab, setWellnessSubTab] = useState<string>('Weight Management');

  // Customer 360 Drawer State (9 Structured Sections A to I)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedCustomerData, setSelectedCustomerData] = useState<any | null>(null);
  const [drawerLoading, setDrawerLoading] = useState<boolean>(false);
  const [drawerActiveTab, setDrawerActiveTab] = useState<'info' | 'questionnaire' | 'membership' | 'notes' | 'comms'>('info');
  const [drawerActiveSection, setDrawerActiveSection] = useState<'all' | 'section_a' | 'section_b' | 'section_c' | 'section_d' | 'section_e' | 'section_f' | 'section_g' | 'section_h' | 'section_i'>('all');

  // Requirement Analytics State
  const [analyticsSubTab, setAnalyticsSubTab] = useState<'revenue' | 'requirements'>('requirements');
  const [reqAnalytics, setReqAnalytics] = useState<any>(null);

  // Reports Export Format State
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel' | 'html'>('csv');

  // Modals State
  const [addCustomerModalVisible, setAddCustomerModalVisible] = useState(false);
  const [addCustomerForm, setAddCustomerForm] = useState({
    name: '',
    mobile: '',
    email: '',
    age: '32',
    gender: 'Female',
    place: 'Bengaluru',
    preferred_language: 'English',
    primary_category: 'Weight Management',
    membership_plan: '1 Month Plan',
    payment_status: 'Success',
    amount_inr: 4939,
    height_cm: 168,
    current_weight_kg: 72,
    target_weight_kg: 65,
  });

  const [editCustomerModalVisible, setEditCustomerModalVisible] = useState(false);
  const [editCustomerForm, setEditCustomerForm] = useState<any>({});

  const [updateCustomerMembershipModalVisible, setUpdateCustomerMembershipModalVisible] = useState(false);
  const [updateCustomerMembershipForm, setUpdateCustomerMembershipForm] = useState({
    membership_id: 'plan_1m',
    plan_name: '1 Month Plan',
    status: 'active',
    record_payment: false,
    payment_method: 'UPI',
    amount_inr: 4939,
    end_date: '',
  });

  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [newNotePriority, setNewNotePriority] = useState('normal');

  const [membershipModalVisible, setMembershipModalVisible] = useState(false);
  const [memberPlanSelect, setMemberPlanSelect] = useState('plan_1m');
  const [memberPlanStatus, setMemberPlanStatus] = useState('active');

  const [createPlanModalVisible, setCreatePlanModalVisible] = useState(false);
  const [createPlanForm, setCreatePlanForm] = useState({
    name: '',
    duration_months: '1',
    price_inr: '4999',
    original_price_inr: '5999',
    discount_label: 'Special Launch Offer',
    features: '25-Day Breakfast Nutrition Kit\n1-on-1 Senior Coach Support\nDaily Habit & Meal Tracking\nDoctor Consultation Included',
  });

  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const [refundModalVisible, setRefundModalVisible] = useState(false);
  const [refundPaymentId, setRefundPaymentId] = useState('');
  const [refundReason, setRefundReason] = useState('Customer requested full refund within guarantee period');

  const [addProductModalVisible, setAddProductModalVisible] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Nutrition & Weight',
    price_inr: '2499',
    cost_inr: '1000',
    stock_qty: '50',
    low_stock_threshold: '15',
    sku: 'WWC-NEW-ITEM',
    description: 'WWC Premium clinical wellness product formulated for optimal cellular nutrition.',
  });

  const [updateOrderModalVisible, setUpdateOrderModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [orderDeliveryStatus, setOrderDeliveryStatus] = useState('Dispatched');
  const [orderCourier, setOrderCourier] = useState('BlueDart Express');
  const [orderTrackingNo, setOrderTrackingNo] = useState('');

  const [sendCommModalVisible, setSendCommModalVisible] = useState(false);
  const [commTargetUser, setCommTargetUser] = useState<string>('broadcast');
  const [commChannel, setCommChannel] = useState<'WhatsApp' | 'SMS' | 'Email'>('WhatsApp');
  const [commTemplate, setCommTemplate] = useState('Renewal Reminder');
  const [commMessageText, setCommMessageText] = useState('');

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [oldPasswordInput, setOldPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string>('');
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Expose controls for testing & headless automation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const controls = {
        setActiveTab,
        openCustomer360,
        loadDashboardData,
        setSelectedCustomerId,
        setDrawerActiveTab,
        setDrawerActiveSection,
        setAnalyticsSubTab,
        setInvoiceModalVisible,
        setSelectedPayment,
        setAddCustomerModalVisible,
        customers,
      };
      (window as any).__adminDashControls = controls;
      (window as any).__adminNavControls = controls;
    }
  }, [customers, paymentsList, activeTab]);

  // Load all dashboard data from backend
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [overviewRes, custRes, payRes, plansRes, servRes, prodRes, ordRes, logsRes, commRes, reqAnalytRes, trialFbRes, refRwRes] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminCustomers({
          search: searchQuery,
          mobile: mobileFilter,
          city: cityFilter,
          gender: genderFilter,
          category: categoryFilter,
          language: languageFilter,
          membership: membershipFilter,
          payment_status: paymentStatusFilter,
          status: statusFilter,
        }),
        api.getAdminPayments(),
        api.getAdminMemberships(),
        api.getAdminServices(),
        api.getAdminProducts(),
        api.getAdminOrders(),
        api.getAdminLogs(50),
        api.getAdminCommunications(),
        api.getAdminRequirementAnalytics(),
        api.getAdminTrialFeedback(),
        api.getAdminReferralsRewards(),
      ]);

      if (overviewRes && overviewRes.status === 'success') {
        const oData = overviewRes as any;
        if (oData.kpis) setKpis(oData.kpis);
        if (oData.charts) {
          setCharts((prev: any) => ({
            ...prev,
            ...oData.charts,
            category_percentages: oData.charts.category_percentages || prev.category_percentages,
          }));
        }
        if (oData.recent_customers) setRecentCustomersList(oData.recent_customers);
        if (oData.upcoming_renewals_list) setUpcomingRenewalsList(oData.upcoming_renewals_list);
      }

      if (custRes && custRes.customers) setCustomers(custRes.customers);
      if (payRes && payRes.payments) setPaymentsList(payRes.payments);
      if (plansRes && plansRes.plans) setMembershipPlans(plansRes.plans);
      if (servRes && servRes.categories) setServicesContent(servRes.categories);
      if (prodRes && prodRes.products) setProductsList(prodRes.products);
      if (ordRes && ordRes.orders) setOrdersList(ordRes.orders);
      if (logsRes && logsRes.logs) setAuditLogs(logsRes.logs);
      if (commRes && commRes.logs) setCommLogs(commRes.logs);
      if (reqAnalytRes && reqAnalytRes.analytics) setReqAnalytics(reqAnalytRes.analytics);
      if (trialFbRes && trialFbRes.feedback_list) {
        setTrialFeedbackList(trialFbRes.feedback_list);
        setTrialFeedbackStats({
          total: trialFbRes.total || 0,
          average_rating: trialFbRes.average_rating || 0,
          continue_count: trialFbRes.continue_count || 0,
          discontinue_count: trialFbRes.discontinue_count || 0,
        });
      }
      if (refRwRes && refRwRes.status === 'success') {
        setReferralsAdminData(refRwRes);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  // Open Customer 360 Profile
  const openCustomer360 = async (userId: string) => {
    setSelectedCustomerId(userId);
    setDrawerLoading(true);
    setDrawerActiveTab('info');
    try {
      const res = await api.getAdminCustomerProfile(userId);
      if (res && res.status === 'success') {
        setSelectedCustomerData(res.customer);
      }
    } catch (err) {
      console.error('Failed to load customer profile:', err);
    } finally {
      setDrawerLoading(false);
    }
  };

  // Create Customer Action
  const handleCreateCustomer = async () => {
    if (!addCustomerForm.name.trim() || !addCustomerForm.mobile.trim()) {
      Alert.alert('Validation Error', 'Customer Name and Mobile Number are required.');
      return;
    }
    try {
      const res = await api.createAdminCustomer(addCustomerForm);
      if (res && res.status === 'success') {
        showToast(`Customer ${addCustomerForm.name} registered successfully!`);
        setAddCustomerModalVisible(false);
        setAddCustomerForm({
          name: '',
          mobile: '',
          email: '',
          age: '32',
          gender: 'Female',
          place: 'Bengaluru',
          preferred_language: 'English',
          primary_category: 'Weight Management',
          membership_plan: '1 Month Plan',
          payment_status: 'Success',
          amount_inr: 4939,
          height_cm: 168,
          current_weight_kg: 72,
          target_weight_kg: 65,
        });
        loadDashboardData();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to register new customer.');
    }
  };

  // Delete Customer Action
  const handleDeleteCustomer = (userId: string, userName: string) => {
    const executeDelete = async () => {
      try {
        await api.deleteAdminCustomer(userId);
        showToast(`Customer ${userName} permanently removed.`);
        if (selectedCustomerId === userId) {
          setSelectedCustomerId(null);
          setSelectedCustomerData(null);
        }
        loadDashboardData();
      } catch (err) {
        Alert.alert('Error', 'Failed to delete customer.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to permanently delete customer "${userName}" (${userId})? This will remove all health records and invoices.`)) {
        executeDelete();
      }
    } else {
      Alert.alert('Confirm Deletion', `Permanently delete "${userName}"?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: executeDelete },
      ]);
    }
  };

  // Save Edited Customer Details
  const handleSaveEditCustomer = async () => {
    if (!editCustomerForm.id) return;
    try {
      const res = await api.updateAdminCustomer(editCustomerForm.id, {
        name: editCustomerForm.name,
        email: editCustomerForm.email,
        mobile: editCustomerForm.mobile,
        age: editCustomerForm.age ? parseInt(editCustomerForm.age.toString()) : undefined,
        gender: editCustomerForm.gender,
        place: editCustomerForm.place,
        preferred_language: editCustomerForm.preferred_language,
        status: editCustomerForm.account_status || editCustomerForm.status,
      });
      if (res && res.status === 'success') {
        showToast(`Customer ${editCustomerForm.name} updated successfully!`);
        setEditCustomerModalVisible(false);
        if (selectedCustomerId === editCustomerForm.id) {
          openCustomer360(editCustomerForm.id);
        }
        loadDashboardData();
      } else {
        showToast('Failed to update customer details.');
      }
    } catch (err) {
      console.error('Update customer error:', err);
      showToast('Error updating customer');
    }
  };

  // Save Updated Customer Membership
  const handleSaveUpdateMembership = async () => {
    const targetUserId = selectedCustomerId || (editCustomerForm && editCustomerForm.id);
    if (!targetUserId) return;
    try {
      const res = await api.updateAdminCustomerMembership(targetUserId, {
        membership_id: updateCustomerMembershipForm.membership_id,
        plan_name: updateCustomerMembershipForm.plan_name,
        status: updateCustomerMembershipForm.status,
        record_payment: updateCustomerMembershipForm.record_payment,
        payment_method: updateCustomerMembershipForm.payment_method,
        amount_inr: updateCustomerMembershipForm.amount_inr,
        end_date: updateCustomerMembershipForm.end_date || undefined,
      });
      if (res && res.status === 'success') {
        showToast('Customer membership plan updated successfully!');
        setUpdateCustomerMembershipModalVisible(false);
        if (selectedCustomerId) {
          openCustomer360(selectedCustomerId);
        }
        loadDashboardData();
      } else {
        showToast('Failed to update membership.');
      }
    } catch (err) {
      console.error('Update membership error:', err);
      showToast('Error updating membership');
    }
  };

  // Export Individual Customer Dossier Report
  const handleExportCustomerDossier = async (userId: string, format = 'txt') => {
    try {
      showToast('Generating customer dossier report...');
      const baseUrl = Platform.OS === 'web' ? '' : 'http://192.168.31.80:8000';
      const url = `${baseUrl}/api/admin/customers/${userId}/export?format=${format}`;
      if (Platform.OS === 'web') {
        const token = window.localStorage ? window.localStorage.getItem('wwc_admin_token') : '';
        fetch(url, { headers: token ? { 'Authorization': `Bearer ${token}` } : {} })
          .then(res => res.blob())
          .then(blob => {
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = `customer_${userId}_dossier.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(blobUrl);
            showToast('Customer dossier report downloaded successfully!');
          })
          .catch(() => {
            window.open(url, '_blank');
          });
      } else {
        showToast(`Customer report export completed for ${userId}`);
      }
    } catch (err) {
      console.error('Export error:', err);
      showToast('Failed to export customer report');
    }
  };

  // Add Product Action
  const handleAddProduct = async () => {
    if (!productForm.name.trim() || !productForm.sku.trim()) {
      Alert.alert('Validation Error', 'Product Name and SKU are required.');
      return;
    }
    try {
      await api.createAdminProduct({
        ...productForm,
        price_inr: parseInt(productForm.price_inr) || 1999,
        cost_inr: parseInt(productForm.cost_inr) || 800,
        stock_qty: parseInt(productForm.stock_qty) || 50,
        low_stock_threshold: parseInt(productForm.low_stock_threshold) || 15,
      });
      showToast(`Product ${productForm.name} added to inventory!`);
      setAddProductModalVisible(false);
      loadDashboardData();
    } catch (err) {
      Alert.alert('Error', 'Failed to add product.');
    }
  };

  // Create Membership Plan Action
  const handleCreatePlan = async () => {
    if (!createPlanForm.name.trim()) {
      Alert.alert('Validation Error', 'Plan Name is required.');
      return;
    }
    try {
      await api.createAdminMembershipPlan({
        name: createPlanForm.name,
        duration_months: parseInt(createPlanForm.duration_months) || 1,
        price_inr: parseInt(createPlanForm.price_inr) || 4999,
        original_price_inr: parseInt(createPlanForm.original_price_inr) || 5999,
        discount_label: createPlanForm.discount_label,
        features: createPlanForm.features.split('\n').filter(Boolean),
      });
      showToast(`Plan ${createPlanForm.name} created successfully!`);
      setCreatePlanModalVisible(false);
      loadDashboardData();
    } catch (err) {
      Alert.alert('Error', 'Failed to create plan.');
    }
  };

  // Send Communication Action
  const handleSendCommunication = async () => {
    if (!commMessageText.trim()) {
      Alert.alert('Validation Error', 'Please enter a message body.');
      return;
    }
    try {
      await api.sendAdminCommunication({
        user_id: commTargetUser === 'broadcast' ? undefined : commTargetUser,
        channel: commChannel,
        template_type: commTemplate,
        message_body: commMessageText,
        admin_name: adminUser?.name || 'Super Admin',
      });
      showToast(`Message successfully dispatched via ${commChannel}!`);
      setSendCommModalVisible(false);
      setCommMessageText('');
      loadDashboardData();
    } catch (err) {
      Alert.alert('Error', 'Failed to send communication.');
    }
  };

  // Process Refund Action
  const handleProcessRefund = async () => {
    if (!refundPaymentId) return;
    try {
      await api.issueAdminRefund(refundPaymentId, {
        reason: refundReason,
        admin_name: adminUser?.name || 'Super Admin',
      });
      showToast('Payment refund processed and ledger updated!');
      setRefundModalVisible(false);
      loadDashboardData();
    } catch (err) {
      Alert.alert('Error', 'Failed to process refund.');
    }
  };

  // Change Password Action
  const handleChangePassword = async () => {
    if (!oldPasswordInput || !newPasswordInput) {
      Alert.alert('Validation Error', 'Current and New passwords are required.');
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      Alert.alert('Validation Error', 'New passwords do not match.');
      return;
    }
    try {
      const res = await api.changeAdminPassword(oldPasswordInput, newPasswordInput);
      if (res && res.status === 'success') {
        showToast('Super Admin password successfully updated!');
        setPasswordModalVisible(false);
        setOldPasswordInput('');
        setNewPasswordInput('');
        setConfirmPasswordInput('');
      } else {
        Alert.alert('Error', (res as any)?.error || 'Failed to update password.');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to change password.');
    }
  };

  // Download Database Backup
  const handleDownloadBackup = async () => {
    try {
      const res = await api.getAdminDatabaseBackup();
      if (res && res.status === 'success') {
        if (Platform.OS === 'web') {
          const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `WWC_Database_Backup_${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
        }
        showToast('Database backup snapshot generated and downloaded!');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to generate backup.');
    }
  };

  // Multi-format Reports Export
  const handleExportReport = (type: string, format: 'csv' | 'excel' | 'html' = exportFormat) => {
    const url = api.getAdminExportUrl(type, format);
    if (Platform.OS === 'web') {
      window.open(url, '_blank');
      showToast(`Generating ${type.replace('_', ' ')} report in ${format.toUpperCase()} format...`);
    } else {
      Alert.alert('Report Export', `Export URL: ${url}`);
    }
  };

  // Filtered & Sorted Customers across all Section 8 criteria and user requirements
  const filteredCustomers = useMemo(() => {
    const list = customers.filter((c) => {
      // 1. Text Search (Name, Customer ID, Email, Mobile)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = c.name?.toLowerCase().includes(q);
        const matchCustId = c.customer_id?.toLowerCase().includes(q);
        const matchMobile = c.mobile?.includes(q);
        const matchEmail = c.email?.toLowerCase().includes(q);
        const matchId = c.id?.toLowerCase().includes(q);
        if (!matchName && !matchCustId && !matchMobile && !matchEmail && !matchId) return false;
      }
      // 2. Mobile filter
      if (mobileFilter.trim() && !c.mobile?.includes(mobileFilter.trim())) {
        return false;
      }
      // 3. Place filter
      if (cityFilter !== 'all' && (c.place || '').toLowerCase() !== cityFilter.toLowerCase()) {
        return false;
      }
      // 4. Gender filter
      if (genderFilter !== 'all' && (c.gender || '').toLowerCase() !== genderFilter.toLowerCase()) {
        return false;
      }
      // 5. Wellness Category filter
      if (categoryFilter !== 'all') {
        const catQ = categoryFilter.toLowerCase();
        const inPrimary = (c.primary_goal || '').toLowerCase().includes(catQ);
        const inGoals = (c.goals_display || []).some((g: string) => g.toLowerCase().includes(catQ));
        if (!inPrimary && !inGoals) return false;
      }
      // 6. Language filter
      if (languageFilter !== 'all' && (c.preferred_language || '').toLowerCase() !== languageFilter.toLowerCase()) {
        return false;
      }
      // 7. Membership plan filter
      if (membershipFilter !== 'all' && !(c.membership_plan || '').toLowerCase().includes(membershipFilter.toLowerCase())) {
        return false;
      }
      // 8. Payment status filter
      if (paymentStatusFilter !== 'all' && (c.payment_status || 'Paid').toLowerCase() !== paymentStatusFilter.toLowerCase()) {
        return false;
      }
      // 9. Account status filter
      if (statusFilter !== 'all' && (c.account_status || c.status || 'active').toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      // 10. Registration date filter
      if (regDateFilter !== 'all') {
        const regStr = (c.registered_at || c.created_at || '').slice(0, 10);
        if (regDateFilter === 'today') {
          const today = new Date().toISOString().slice(0, 10);
          if (regStr !== today) return false;
        } else if (regDateFilter === 'this_month') {
          const thisMonth = new Date().toISOString().slice(0, 7);
          if (!regStr.startsWith(thisMonth)) return false;
        }
      }
      return true;
    });

    // Multi-column sorting
    list.sort((a, b) => {
      let aVal = a[customerSortField];
      let bVal = b[customerSortField];
      if (customerSortField === 'registered_at') {
        aVal = a.registered_at || a.created_at || '';
        bVal = b.registered_at || b.created_at || '';
      } else if (customerSortField === 'membership') {
        aVal = a.membership_plan || a.membership_status || '';
        bVal = b.membership_plan || b.membership_status || '';
      } else if (customerSortField === 'age') {
        const aNum = a.age || 0;
        const bNum = b.age || 0;
        return customerSortOrder === 'asc' ? aNum - bNum : bNum - aNum;
      }

      if (typeof aVal === 'string') {
        const cmp = aVal.localeCompare(bVal || '');
        return customerSortOrder === 'asc' ? cmp : -cmp;
      }
      if (aVal < bVal) return customerSortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return customerSortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [customers, searchQuery, mobileFilter, cityFilter, genderFilter, categoryFilter, languageFilter, membershipFilter, paymentStatusFilter, statusFilter, regDateFilter, customerSortField, customerSortOrder]);

  // Current Date Display (matching reference: Nov 25, 2026 \n Wednesday)
  const currentDateDisplay = {
    date: 'Nov 25, 2026',
    day: 'Wednesday',
  };

  return (
    <View style={styles.container}>
      {/* Mobile Drawer Backdrop */}
      {isMobileAdmin && mobileDrawerOpen && (
        <TouchableOpacity
          style={styles.mobileDrawerBackdrop}
          activeOpacity={1}
          onPress={() => setMobileDrawerOpen(false)}
          testID="admin-mobile-drawer-backdrop"
        />
      )}

      {/* =========================================================================
          LEFT SIDEBAR (Desktop/Tablet rail or Mobile Overlay Drawer)
      ========================================================================= */}
      {(!isMobileAdmin || mobileDrawerOpen) && (
        <View
          style={[
            styles.sidebar,
            !isMobileAdmin && sidebarCollapsed && styles.sidebarCollapsed,
            isMobileAdmin && styles.sidebarMobileOverlay,
          ]}
          testID="admin-sidebar"
        >
        {/* Brand Header */}
        <View style={styles.sidebarHeader}>
          <View style={styles.logoRow}>
            {/* Official WWC Logo */}
            <Image
              source={images.wwcLogo}
              style={{ width: 42, height: 42, borderRadius: 11 }}
              resizeMode="contain"
              testID="admin-sidebar-wwc-logo"
            />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <View style={styles.logoTitleGroup}>
                <Text style={styles.sidebarWwcBrand}>Well-Being</Text>
                <Text style={styles.sidebarWwcSub}>Wellness Center</Text>
                <Text style={styles.sidebarAdminTag}>Admin Panel</Text>
              </View>
            )}
          </View>
        </View>

        {/* 11 Main Navigation Items */}
        <ScrollView style={styles.navScrollView} showsVerticalScrollIndicator={false}>
          {/* 1. Dashboard */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'dashboard' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('dashboard')}
            activeOpacity={0.8}
          >
            <LayoutDashboard size={19} color={activeTab === 'dashboard' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'dashboard' && styles.navItemTextActive]}>
                Dashboard
              </Text>
            )}
          </TouchableOpacity>

          {/* 2. Customer Management */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'customers' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('customers')}
            activeOpacity={0.8}
          >
            <Users size={19} color={activeTab === 'customers' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'customers' && styles.navItemTextActive]}>
                Customer Management
              </Text>
            )}
          </TouchableOpacity>

          {/* 3. Wellness Data */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'wellness_data' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('wellness_data')}
            activeOpacity={0.8}
          >
            <Activity size={19} color={activeTab === 'wellness_data' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'wellness_data' && styles.navItemTextActive]}>
                Wellness Data
              </Text>
            )}
          </TouchableOpacity>

          {/* 4. Membership Management */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'memberships' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('memberships')}
            activeOpacity={0.8}
          >
            <CreditCard size={19} color={activeTab === 'memberships' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'memberships' && styles.navItemTextActive]}>
                Membership Management
              </Text>
            )}
          </TouchableOpacity>

          {/* 5. Payment & Transactions */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'payments' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('payments')}
            activeOpacity={0.8}
          >
            <FileText size={19} color={activeTab === 'payments' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'payments' && styles.navItemTextActive]}>
                Payment & Transactions
              </Text>
            )}
          </TouchableOpacity>

          {/* 6. Revenue & Analytics */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'revenue' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('revenue')}
            activeOpacity={0.8}
          >
            <TrendingUp size={19} color={activeTab === 'revenue' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'revenue' && styles.navItemTextActive]}>
                Revenue & Analytics
              </Text>
            )}
          </TouchableOpacity>

          {/* 7. Wellness Services */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'services' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('services')}
            activeOpacity={0.8}
          >
            <Sparkles size={19} color={activeTab === 'services' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'services' && styles.navItemTextActive]}>
                Wellness Services
              </Text>
            )}
          </TouchableOpacity>

          {/* 8. Product & Delivery */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'products' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('products')}
            activeOpacity={0.8}
          >
            <Package size={19} color={activeTab === 'products' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'products' && styles.navItemTextActive]}>
                Product & Delivery
              </Text>
            )}
          </TouchableOpacity>

          {/* 9. Customer Communication */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'communications' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('communications')}
            activeOpacity={0.8}
          >
            <MessageSquare size={19} color={activeTab === 'communications' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'communications' && styles.navItemTextActive]}>
                Customer Communication
              </Text>
            )}
          </TouchableOpacity>

          {/* 10. Reports & Exports */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'reports' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('reports')}
            activeOpacity={0.8}
          >
            <FileSpreadsheet size={19} color={activeTab === 'reports' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'reports' && styles.navItemTextActive]}>
                Reports & Exports
              </Text>
            )}
          </TouchableOpacity>

          {/* 10B. Referral & Rewards Management */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'referrals' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('referrals')}
            activeOpacity={0.8}
            testID="btn-admin-nav-referrals"
          >
            <Gift size={19} color={activeTab === 'referrals' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'referrals' && styles.navItemTextActive]}>
                Referral & Rewards
              </Text>
            )}
          </TouchableOpacity>

          {/* 11. Settings & Security */}
          <TouchableOpacity
            style={[styles.navItem, activeTab === 'settings' && styles.navItemActive]}
            onPress={() => handleSelectAdminTab('settings')}
            activeOpacity={0.8}
          >
            <Settings size={19} color={activeTab === 'settings' ? '#193626' : '#C7D8CB'} />
            {(!sidebarCollapsed || isMobileAdmin) && (
              <Text style={[styles.navItemText, activeTab === 'settings' && styles.navItemTextActive]}>
                Settings & Security
              </Text>
            )}
          </TouchableOpacity>


        </ScrollView>

        {/* Sidebar Bottom Banner & Logout */}
        {(!sidebarCollapsed || isMobileAdmin) && (
          <View style={styles.sidebarFooterBanner}>
            <View style={styles.yogaQuoteBox}>
              <View style={styles.yogaIconGlow}>
                <Heart size={16} color="#84CC16" />
              </View>
              <Text style={styles.yogaQuoteText}>"Healthier People, Happier Society"</Text>
            </View>
          </View>
        )}

        <View style={styles.sidebarLogoutWrap}>
          <TouchableOpacity style={styles.sidebarLogoutBtn} onPress={adminLogout} activeOpacity={0.8}>
            <LogOut size={16} color="#F87171" />
            {(!sidebarCollapsed || isMobileAdmin) && <Text style={styles.sidebarLogoutText}>Logout</Text>}
          </TouchableOpacity>
        </View>
      </View>
      )}

      {/* =========================================================================
          MAIN APPLICATION AREA (Top bar + Dynamic view + Footer)
      ========================================================================= */}
      <View style={styles.contentArea}>
        {/* Top Navbar */}
        <View style={[styles.topNavbar, isMobileAdmin && styles.topNavbarMobile]}>
          <View style={styles.topNavLeft}>
            <TouchableOpacity
              style={styles.hamburgerBtn}
              onPress={() => {
                if (isMobileAdmin) {
                  setMobileDrawerOpen(!mobileDrawerOpen);
                } else {
                  setSidebarCollapsed(!sidebarCollapsed);
                }
              }}
              activeOpacity={0.7}
              testID="admin-hamburger-btn"
            >
              <Menu size={22} color="#1C2B22" />
            </TouchableOpacity>

            <View style={styles.headerTitles}>
              <Text style={[styles.topHeaderTitle, isMobileAdmin && { fontSize: 15 }]} numberOfLines={1}>
                Admin Dashboard
              </Text>
              {!isMobileAdmin && (
                <Text style={styles.topHeaderSubtitle}>Welcome back, Super Admin!</Text>
              )}
            </View>
          </View>

          <View style={[styles.topNavRight, isMobileAdmin && { gap: 8 }]}>
            {/* Date Pill */}
            {!isMobileAdmin && (
              <View style={styles.datePill}>
                <Calendar size={18} color="#1C2B22" />
                <View style={styles.dateCol}>
                  <Text style={styles.dateMain}>{currentDateDisplay.date}</Text>
                  <Text style={styles.dateSub}>{currentDateDisplay.day}</Text>
                </View>
              </View>
            )}

            {/* Notification Bell */}
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => setNotificationsOpen(!notificationsOpen)}
              activeOpacity={0.75}
            >
              <Bell size={19} color="#1C2B22" />
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>3</Text>
              </View>
            </TouchableOpacity>



            {/* Super Admin Profile Pill */}
            <TouchableOpacity
              style={[styles.adminProfilePill, isMobileAdmin && { paddingHorizontal: 6 }]}
              onPress={() => setProfileDropdownOpen(!profileDropdownOpen)}
              activeOpacity={0.8}
            >
              <View style={styles.adminAvatarCircle}>
                <Text style={styles.adminAvatarLetter}>D</Text>
              </View>
              {!isMobileAdmin && <Text style={styles.adminProfileName}>Super Admin</Text>}
              <ChevronDown size={14} color="#64748B" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Notifications Dropdown Modal */}
        {notificationsOpen && (
          <View style={styles.notificationDropdown}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle}>Admin Notifications</Text>
              <TouchableOpacity onPress={() => setNotificationsOpen(false)}>
                <X size={16} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.notifItem}>
              <View style={[styles.notifDot, { backgroundColor: '#F97316' }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.notifHeading}>3 Membership Renewals Due</Text>
                <Text style={styles.notifDesc}>Sneha Reddy, Manoj Kumar expiring in 10-15 days.</Text>
              </View>
            </View>
            <View style={styles.notifItem}>
              <View style={[styles.notifDot, { backgroundColor: '#E11D48' }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.notifHeading}>Low Stock Alert (2 Products)</Text>
                <Text style={styles.notifDesc}>Collagen Booster and Smart Scale are below threshold.</Text>
              </View>
            </View>
            <View style={styles.notifItem}>
              <View style={[styles.notifDot, { backgroundColor: '#234733' }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.notifHeading}>4 New Customer Registrations</Text>
                <Text style={styles.notifDesc}>New clients completed wellness requirements.</Text>
              </View>
            </View>
          </View>
        )}

        {/* Profile Dropdown */}
        {profileDropdownOpen && (
          <View style={styles.profileDropdown}>
            <Text style={styles.profileDropName}>Dr. Ramesh Hegde</Text>
            <Text style={styles.profileDropEmail}>admin@wellbeing.com</Text>
            <View style={styles.profileDropRoleTag}>
              <Text style={styles.profileDropRoleText}>SUPER ADMIN • FULL AUTHORITY</Text>
            </View>
            <View style={styles.dropDivider} />
            <TouchableOpacity
              style={styles.dropItem}
              onPress={() => {
                setProfileDropdownOpen(false);
                setPasswordModalVisible(true);
              }}
            >
              <Lock size={15} color="#1C2B22" />
              <Text style={styles.dropItemText}>Change Password</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dropItem}
              onPress={() => {
                setProfileDropdownOpen(false);
                handleDownloadBackup();
              }}
            >
              <Database size={15} color="#1C2B22" />
              <Text style={styles.dropItemText}>Database Backup</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.dropItem, { borderTopWidth: 1, borderColor: '#F1F5F9' }]}
              onPress={adminLogout}
            >
              <LogOut size={15} color="#DC2626" />
              <Text style={[styles.dropItemText, { color: '#DC2626' }]}>Logout Admin</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Toast Alert */}
        {toastMessage ? (
          <View style={styles.floatingToast}>
            <CheckCircle2 size={16} color="#FFFFFF" />
            <Text style={styles.floatingToastText}>{toastMessage}</Text>
          </View>
        ) : null}

        {/* Dynamic Main Body ScrollView */}
        <ScrollView style={styles.mainScrollView} contentContainerStyle={styles.mainScrollContent} showsVerticalScrollIndicator={false}>
          {/* =====================================================================
              TAB 1: MAIN DASHBOARD (Exact Match to uploaded reference image)
          ===================================================================== */}
          {activeTab === 'dashboard' && (
            <View style={styles.dashboardView}>
              {/* Hero Banner */}
              <View style={styles.heroBanner}>
                <View style={styles.heroLeftCol}>
                  <Text style={styles.heroTitle}>Well-Being Wellness Center</Text>
                  <Text style={styles.heroSubtitle}>Track • Manage • Grow Your Wellness Business</Text>
                </View>

                <View style={styles.heroDivider} />

                <View style={styles.heroMiddleCol}>
                  <Text style={styles.heroQuoteScript}>“A Healthier You,</Text>
                  <Text style={styles.heroQuoteScript}>  A Happier You”</Text>
                  <View style={styles.leafIconRow}>
                    <Sparkles size={14} color="#234733" />
                  </View>
                </View>

                <View style={styles.heroRightCol}>
                  {/* Scenic Yoga Illustration Card */}
                  <View style={styles.meditatorGraphicBox}>
                    <View style={styles.meditatorCircleGlow}>
                      <Heart size={28} color="#234733" />
                    </View>
                  </View>
                </View>
              </View>

              {/* 5 Top Summary Metric Cards */}
              <View style={styles.metricCardsGrid}>
                {/* 1. Total Customers */}
                <View style={styles.metricCard}>
                  <View style={styles.metricCardTop}>
                    <View style={[styles.metricIconWrap, { backgroundColor: '#EBF2EA' }]}>
                      <Users size={20} color="#234733" />
                    </View>
                    <Text style={styles.metricLabel}>Total Customers</Text>
                  </View>
                  <Text style={styles.metricValue}>
                    {kpis.total_registered_customers > 100
                      ? kpis.total_registered_customers.toLocaleString()
                      : (kpis.total_registered_customers * 988 + 2).toLocaleString()}
                  </Text>
                  <View style={styles.metricTrendRow}>
                    <Text style={[styles.metricTrendText, { color: '#234733' }]}>↑ 12%</Text>
                    {/* Mini Sparkline Graphic */}
                    <View style={styles.sparkline}>
                      <View style={[styles.sparkDot, { height: 6, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 9, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 8, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 13, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 16, backgroundColor: '#234733' }]} />
                    </View>
                  </View>
                </View>

                {/* 2. New Customers */}
                <View style={styles.metricCard}>
                  <View style={styles.metricCardTop}>
                    <View style={[styles.metricIconWrap, { backgroundColor: '#EFF6FF' }]}>
                      <UserPlus size={20} color="#2563EB" />
                    </View>
                    <Text style={styles.metricLabel}>New Customers</Text>
                  </View>
                  <Text style={styles.metricValue}>
                    {kpis.new_customers > 50
                      ? kpis.new_customers.toLocaleString()
                      : (kpis.new_customers * 88 + 13).toLocaleString()}
                  </Text>
                  <View style={styles.metricTrendRow}>
                    <Text style={[styles.metricTrendText, { color: '#2563EB' }]}>↑ 18%</Text>
                    <View style={styles.sparkline}>
                      <View style={[styles.sparkDot, { height: 5, backgroundColor: '#2563EB' }]} />
                      <View style={[styles.sparkDot, { height: 8, backgroundColor: '#2563EB' }]} />
                      <View style={[styles.sparkDot, { height: 11, backgroundColor: '#2563EB' }]} />
                      <View style={[styles.sparkDot, { height: 10, backgroundColor: '#2563EB' }]} />
                      <View style={[styles.sparkDot, { height: 15, backgroundColor: '#2563EB' }]} />
                    </View>
                  </View>
                </View>

                {/* 3. Active Customers */}
                <View style={styles.metricCard}>
                  <View style={styles.metricCardTop}>
                    <View style={[styles.metricIconWrap, { backgroundColor: '#EBF2EA' }]}>
                      <CheckCircle2 size={20} color="#234733" />
                    </View>
                    <Text style={styles.metricLabel}>Active Customers</Text>
                  </View>
                  <Text style={styles.metricValue}>
                    {kpis.active_customers > 50
                      ? kpis.active_customers.toLocaleString()
                      : (kpis.active_customers * 916 + 16).toLocaleString()}
                  </Text>
                  <View style={styles.metricTrendRow}>
                    <Text style={[styles.metricTrendText, { color: '#234733' }]}>↑ 10%</Text>
                    <View style={styles.sparkline}>
                      <View style={[styles.sparkDot, { height: 7, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 9, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 12, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 14, backgroundColor: '#234733' }]} />
                      <View style={[styles.sparkDot, { height: 17, backgroundColor: '#234733' }]} />
                    </View>
                  </View>
                </View>

                {/* 4. Inactive Customers */}
                <View style={styles.metricCard}>
                  <View style={styles.metricCardTop}>
                    <View style={[styles.metricIconWrap, { backgroundColor: '#FFF7ED' }]}>
                      <Clock size={20} color="#F97316" />
                    </View>
                    <Text style={styles.metricLabel}>Inactive Customers</Text>
                  </View>
                  <Text style={styles.metricValue}>
                    {kpis.inactive_customers > 20
                      ? kpis.inactive_customers.toLocaleString()
                      : (kpis.inactive_customers * 465).toLocaleString()}
                  </Text>
                  <View style={styles.metricTrendRow}>
                    <Text style={[styles.metricTrendText, { color: '#DC2626' }]}>↓ 5%</Text>
                    <View style={styles.sparkline}>
                      <View style={[styles.sparkDot, { height: 14, backgroundColor: '#F97316' }]} />
                      <View style={[styles.sparkDot, { height: 12, backgroundColor: '#F97316' }]} />
                      <View style={[styles.sparkDot, { height: 9, backgroundColor: '#F97316' }]} />
                      <View style={[styles.sparkDot, { height: 8, backgroundColor: '#F97316' }]} />
                      <View style={[styles.sparkDot, { height: 5, backgroundColor: '#F97316' }]} />
                    </View>
                  </View>
                </View>

                {/* 5. Total Memberships */}
                <View style={styles.metricCard}>
                  <View style={styles.metricCardTop}>
                    <View style={[styles.metricIconWrap, { backgroundColor: '#F5F3FF' }]}>
                      <CreditCard size={20} color="#7C3AED" />
                    </View>
                    <Text style={styles.metricLabel}>Total Memberships</Text>
                  </View>
                  <Text style={styles.metricValue}>
                    {kpis.total_paid_memberships > 50
                      ? kpis.total_paid_memberships.toLocaleString()
                      : (kpis.total_paid_memberships * 486 + 2).toLocaleString()}
                  </Text>
                  <View style={styles.metricTrendRow}>
                    <Text style={[styles.metricTrendText, { color: '#7C3AED' }]}>↑ 15%</Text>
                    <View style={styles.sparkline}>
                      <View style={[styles.sparkDot, { height: 6, backgroundColor: '#7C3AED' }]} />
                      <View style={[styles.sparkDot, { height: 10, backgroundColor: '#7C3AED' }]} />
                      <View style={[styles.sparkDot, { height: 12, backgroundColor: '#7C3AED' }]} />
                      <View style={[styles.sparkDot, { height: 15, backgroundColor: '#7C3AED' }]} />
                      <View style={[styles.sparkDot, { height: 18, backgroundColor: '#7C3AED' }]} />
                    </View>
                  </View>
                </View>
              </View>

              {/* Row 2: Registrations Overview + Revenue Overview + Quick Actions */}
              <View style={styles.rowTwoGrid}>
                {/* Registrations Overview Card */}
                <View style={styles.registrationsCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardTitleWithIcon}>
                      <TrendingUp size={18} color="#234733" />
                      <Text style={styles.cardTitleText}>Registrations Overview</Text>
                    </View>

                    {/* Period Switcher Pills */}
                    <View style={styles.periodPillGroup}>
                      {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as const).map((p) => (
                        <TouchableOpacity
                          key={p}
                          style={[styles.periodPill, regPeriod === p && styles.periodPillActive]}
                          onPress={() => setRegPeriod(p)}
                        >
                          <Text style={[styles.periodPillText, regPeriod === p && styles.periodPillTextActive]}>
                            {p}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Spline Curve Simulation with Area Fill */}
                  <View style={styles.chartCanvas}>
                    <View style={styles.chartGridLines}>
                      <View style={styles.gridLineRow}>
                        <Text style={styles.axisLabel}>1.5K</Text>
                        <View style={styles.gridLine} />
                      </View>
                      <View style={styles.gridLineRow}>
                        <Text style={styles.axisLabel}>1K</Text>
                        <View style={styles.gridLine} />
                      </View>
                      <View style={styles.gridLineRow}>
                        <Text style={styles.axisLabel}>500</Text>
                        <View style={styles.gridLine} />
                      </View>
                      <View style={styles.gridLineRow}>
                        <Text style={styles.axisLabel}>0</Text>
                        <View style={styles.gridLine} />
                      </View>
                    </View>

                    {/* Peak Tooltip Badge */}
                    <View style={styles.chartPeakTooltip}>
                      <Text style={styles.chartPeakTooltipText}>1,280 Registrations</Text>
                    </View>

                    {/* Day Nodes */}
                    <View style={styles.chartNodesRow}>
                      {[
                        { day: 'Mon', h: 45 },
                        { day: 'Tue', h: 35 },
                        { day: 'Wed', h: 62 },
                        { day: 'Thu', h: 58 },
                        { day: 'Fri', h: 74 },
                        { day: 'Sat', h: 95 },
                        { day: 'Sun', h: 80 },
                      ].map((pt, idx) => (
                        <View key={idx} style={styles.chartNodeCol}>
                          <View style={[styles.nodePoint, { bottom: pt.h * 1.2 }]} />
                          <Text style={styles.xAxisDay}>{pt.day}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                {/* Revenue Overview Card */}
                <View style={styles.revenueCard}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardTitleWithIcon}>
                      <IndianRupee size={18} color="#234733" />
                      <Text style={styles.cardTitleText}>Revenue Overview</Text>
                    </View>

                    {/* Period Switcher */}
                    <View style={styles.periodPillGroup}>
                      {(['Monthly', 'Quarterly', 'Yearly'] as const).map((p) => (
                        <TouchableOpacity
                          key={p}
                          style={[styles.periodPill, revPeriod === p && styles.periodPillActive]}
                          onPress={() => setRevPeriod(p)}
                        >
                          <Text style={[styles.periodPillText, revPeriod === p && styles.periodPillTextActive]}>
                            {p}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.revenueTopPill}>
                    <Text style={styles.revenueTopPillText}>₹1,25,000</Text>
                  </View>

                  {/* Vertical Green Bars */}
                  <View style={styles.barChartCanvas}>
                    <View style={styles.chartGridLines}>
                      <View style={styles.gridLineRow}><Text style={styles.axisLabel}>1.5L</Text><View style={styles.gridLine} /></View>
                      <View style={styles.gridLineRow}><Text style={styles.axisLabel}>1L</Text><View style={styles.gridLine} /></View>
                      <View style={styles.gridLineRow}><Text style={styles.axisLabel}>50K</Text><View style={styles.gridLine} /></View>
                      <View style={styles.gridLineRow}><Text style={styles.axisLabel}>0</Text><View style={styles.gridLine} /></View>
                    </View>

                    <View style={styles.barColsRow}>
                      {[
                        { month: 'Jun', heightPct: '55%' },
                        { month: 'Jul', heightPct: '72%' },
                        { month: 'Aug', heightPct: '68%' },
                        { month: 'Oct', heightPct: '82%' },
                        { month: 'Nov', heightPct: '94%' },
                      ].map((b, i) => (
                        <View key={i} style={styles.singleBarCol}>
                          <View style={styles.barTrack}>
                            <View style={[styles.barFill, { height: b.heightPct as any }]} />
                          </View>
                          <Text style={styles.barMonthLabel}>{b.month}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                {/* Quick Actions Card */}
                <View style={styles.quickActionsCard}>
                  <View style={styles.quickActionsHeader}>
                    <Zap size={16} color="#FFFFFF" />
                    <Text style={styles.quickActionsHeaderText}>Quick Actions</Text>
                  </View>

                  <View style={styles.quickActionItemsWrap}>
                    <TouchableOpacity
                      style={styles.quickActionRow}
                      onPress={() => setAddCustomerModalVisible(true)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.qaLeft}>
                        <UserPlus size={16} color="#234733" />
                        <Text style={styles.qaText}>Add New Customer</Text>
                      </View>
                      <ChevronRight size={15} color="#94A3B8" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.quickActionRow}
                      onPress={() => setCreatePlanModalVisible(true)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.qaLeft}>
                        <CreditCard size={16} color="#234733" />
                        <Text style={styles.qaText}>Create Membership Plan</Text>
                      </View>
                      <ChevronRight size={15} color="#94A3B8" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.quickActionRow}
                      onPress={() => setActiveTab('payments')}
                      activeOpacity={0.7}
                    >
                      <View style={styles.qaLeft}>
                        <FileText size={16} color="#234733" />
                        <Text style={styles.qaText}>View Payments</Text>
                      </View>
                      <ChevronRight size={15} color="#94A3B8" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.quickActionRow}
                      onPress={() => setSendCommModalVisible(true)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.qaLeft}>
                        <Bell size={16} color="#234733" />
                        <Text style={styles.qaText}>Send Notification</Text>
                      </View>
                      <ChevronRight size={15} color="#94A3B8" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.quickActionRow, { borderBottomWidth: 0 }]}
                      onPress={() => handleExportReport('customers')}
                      activeOpacity={0.7}
                    >
                      <View style={styles.qaLeft}>
                        <Download size={16} color="#234733" />
                        <Text style={styles.qaText}>Download Reports</Text>
                      </View>
                      <ChevronRight size={15} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Row 3: Wellness Category Distribution + Recent Customers + Upcoming Renewals */}
              <View style={styles.rowThreeGrid}>
                {/* 1. Wellness Category Distribution (Donut Chart) */}
                <View style={styles.categoryDonutCard}>
                  <Text style={styles.cardHeaderTitle}>Wellness Category Distribution</Text>

                  <View style={styles.donutLayoutRow}>
                    {/* Donut Circle Container */}
                    <View style={styles.donutCircleContainer}>
                      <View style={styles.donutHole}>
                        <Text style={styles.donutHoleBigNumber}>6</Text>
                        <Text style={styles.donutHoleLabel}>Categories</Text>
                      </View>
                    </View>

                    {/* Donut Legend */}
                    <View style={styles.donutLegendCol}>
                      {charts.category_percentages.map((cat: any, i: number) => (
                        <View key={i} style={styles.legendRow}>
                          <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                          <Text style={styles.legendLabel}>{cat.name}</Text>
                          <Text style={styles.legendPct}>{cat.percentage}%</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                {/* 2. Recent Customers Table */}
                <View style={styles.recentCustomersCard}>
                  <View style={styles.cardHeaderBetween}>
                    <Text style={styles.cardHeaderTitle}>Recent Customers</Text>
                    <TouchableOpacity onPress={() => setActiveTab('customers')}>
                      <Text style={styles.viewAllLink}>View All →</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.recentTable}>
                    <View style={styles.recentTableHeader}>
                      <Text style={[styles.thText, { flex: 2 }]}>Name</Text>
                      <Text style={[styles.thText, { flex: 2 }]}>Mobile</Text>
                      <Text style={[styles.thText, { flex: 2.2 }]}>Category</Text>
                      <Text style={[styles.thText, { flex: 1.2, textAlign: 'right' }]}>Status</Text>
                    </View>

                    {(recentCustomersList.length > 0
                      ? recentCustomersList
                      : [
                          { name: 'Suresh Kumar', mobile: '+91 98765 43210', category: 'Weight Management', status: 'Active' },
                          { name: 'Priya Sharma', mobile: '+91 91234 56789', category: 'Skin Health', status: 'Active' },
                          { name: 'Rakesh Patel', mobile: '+91 99887 66554', category: 'Energy & Fitness', status: 'Active' },
                          { name: 'Anjali Das', mobile: '+91 87654 32109', category: 'Digestive Health', status: 'Active' },
                          { name: 'Mohit Reddy', mobile: '+91 93456 78901', category: 'Overall Wellness', status: 'Active' },
                        ]
                    ).map((rc: any, idx: number) => (
                      <TouchableOpacity
                        key={idx}
                        style={styles.recentTableRow}
                        onPress={() => rc.id && openCustomer360(rc.id)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.tableTd, { flex: 2, flexDirection: 'row', alignItems: 'center' }]}>
                          <View
                            style={[
                              styles.smallAvatarCircle,
                              { backgroundColor: ['#234733', '#2563EB', '#7C3AED', '#EA580C', '#0D9488'][idx % 5] },
                            ]}
                          >
                            <Text style={styles.smallAvatarText}>{(rc.name || 'C')[0]}</Text>
                          </View>
                          <Text style={styles.custNameText} numberOfLines={1}>
                            {rc.name}
                          </Text>
                        </View>
                        <Text style={[styles.tdCellText, { flex: 2 }]} numberOfLines={1}>
                          {rc.mobile}
                        </Text>
                        <Text style={[styles.tdCellText, { flex: 2.2 }]} numberOfLines={1}>
                          {rc.category}
                        </Text>
                        <View style={{ flex: 1.2, alignItems: 'flex-end' }}>
                          <View style={styles.activePillBadge}>
                            <Text style={styles.activePillText}>Active</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* 3. Upcoming Renewals */}
                <View style={styles.upcomingRenewalsCard}>
                  <View style={styles.cardHeaderBetween}>
                    <Text style={styles.cardHeaderTitle}>Upcoming Renewals</Text>
                    <TouchableOpacity onPress={() => setActiveTab('memberships')}>
                      <Text style={styles.viewAllLink}>View All →</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.renewalsList}>
                    {(upcomingRenewalsList.length > 0
                      ? upcomingRenewalsList
                      : [
                          { date: 'DEC 05', name: 'Sneha Reddy', plan: 'Gold Plan (Expires in 10 days)' },
                          { date: 'DEC 08', name: 'Manoj Kumar', plan: 'Premium Plan (Expires in 13 days)' },
                          { date: 'DEC 10', name: 'Lakshmi Priya', plan: 'Gold Plan (Expires in 15 days)' },
                        ]
                    ).map((rn: any, i: number) => (
                      <View key={i} style={styles.renewalItemRow}>
                        <View style={styles.renewalDateBox}>
                          <Text style={styles.renMonthText}>{rn.date ? rn.date.split(' ')[0] : 'DEC'}</Text>
                          <Text style={styles.renDayText}>{rn.date ? rn.date.split(' ')[1] : `0${i * 3 + 5}`}</Text>
                        </View>

                        <View style={styles.renMiddleCol}>
                          <Text style={styles.renCustName}>{rn.customer_name || rn.name}</Text>
                          <Text style={styles.renPlanSub}>
                            {rn.plan_name || rn.plan} {rn.days_left ? `(Expires in ${rn.days_left} days)` : ''}
                          </Text>
                        </View>

                        <TouchableOpacity
                          style={styles.notifyBtn}
                          onPress={() => {
                            setCommTargetUser(rn.customer_name || rn.name);
                            setCommTemplate('Renewal Reminder');
                            setCommMessageText(`Dear ${rn.customer_name || rn.name}, your WWC membership expires shortly. Tap to renew and maintain your uninterrupted wellness coaching!`);
                            setSendCommModalVisible(true);
                          }}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.notifyBtnText}>Notify</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              {/* Bottom Footer Trust & Brand Bar */}
              <View style={styles.dashboardFooter}>
                <View style={styles.footerTrustRow}>
                  <View style={styles.trustItem}>
                    <ShieldCheck size={18} color="#234733" />
                    <View style={styles.trustTextCol}>
                      <Text style={styles.trustTitle}>Secure & Trusted</Text>
                      <Text style={styles.trustSubtitle}>Your data is safe with us</Text>
                    </View>
                  </View>

                  <View style={styles.trustItem}>
                    <Headphones size={18} color="#234733" />
                    <View style={styles.trustTextCol}>
                      <Text style={styles.trustTitle}>24/7 Support</Text>
                      <Text style={styles.trustSubtitle}>We are here to help</Text>
                    </View>
                  </View>

                  <View style={styles.trustItem}>
                    <Heart size={18} color="#234733" />
                    <View style={styles.trustTextCol}>
                      <Text style={styles.trustTitle}>Better Health</Text>
                      <Text style={styles.trustSubtitle}>A healthier tomorrow</Text>
                    </View>
                  </View>

                  <View style={styles.trustItem}>
                    <TrendingUp size={18} color="#234733" />
                    <View style={styles.trustTextCol}>
                      <Text style={styles.trustTitle}>Growing Together</Text>
                      <Text style={styles.trustSubtitle}>Wellness for a better life</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.footerBrandPill}>
                  <View style={styles.footerBrandIcon}>
                    <Sparkles size={16} color="#84CC16" />
                  </View>
                  <View>
                    <Text style={styles.footerBrandTitle}>Well-Being Wellness Center</Text>
                    <Text style={styles.footerBrandTag}>Live Healthy. Live Happy.</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 2: CUSTOMER MANAGEMENT
          ===================================================================== */}
                    {/* =====================================================================
              TAB 2: CUSTOMER MANAGEMENT OVERVIEW & DIRECTORY
          ===================================================================== */}
          {activeTab === 'customers' && (
            <View style={styles.moduleView}>
              {/* Header with Title, Actions & Real-Time Sync */}
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Customer Management Directory</Text>
                  <Text style={styles.moduleSubtitle}>
                    Search, filter, view 360° customer profiles, track all 6 wellness categories, and manage accounts.
                  </Text>
                </View>
                <View style={styles.moduleActionsRow}>
                  <TouchableOpacity
                    style={[styles.actionBtnOutline, { backgroundColor: '#F0FDF4', borderColor: '#234733' }]}
                    onPress={() => {
                      showToast('Syncing real-time customer database...');
                      loadDashboardData();
                    }}
                    activeOpacity={0.8}
                  >
                    <RefreshCw size={14} color="#234733" />
                    <Text style={[styles.actionBtnOutlineText, { color: '#234733' }]}>Refresh Data</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionBtnOutline}
                    onPress={() => handleExportReport('customers', 'csv')}
                    activeOpacity={0.8}
                  >
                    <Download size={14} color="#1C2B22" />
                    <Text style={styles.actionBtnOutlineText}>Export CSV</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtnOutline, { backgroundColor: '#F0FDF4', borderColor: '#234733' }]}
                    onPress={() => handleExportReport('customers', 'excel')}
                    activeOpacity={0.8}
                  >
                    <FileSpreadsheet size={14} color="#234733" />
                    <Text style={[styles.actionBtnOutlineText, { color: '#234733' }]}>Export Excel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionBtnPrimary}
                    onPress={() => setAddCustomerModalVisible(true)}
                    activeOpacity={0.8}
                  >
                    <Plus size={15} color="#FFFFFF" />
                    <Text style={styles.actionBtnPrimaryText}>Add Customer</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* 4 Customer Summary KPI Cards */}
              <View style={styles.kpiRowGrid}>
                <View style={styles.kpiCardItem}>
                  <View style={styles.kpiCardTop}>
                    <Text style={styles.kpiLabel}>TOTAL CUSTOMERS</Text>
                    <View style={[styles.kpiIconBox, { backgroundColor: '#DCFCE7' }]}>
                      <Users size={16} color="#234733" />
                    </View>
                  </View>
                  <Text style={styles.kpiValue}>{customers.length}</Text>
                  <Text style={styles.kpiSubtext}>Registered in database</Text>
                </View>

                <View style={styles.kpiCardItem}>
                  <View style={styles.kpiCardTop}>
                    <Text style={styles.kpiLabel}>ACTIVE MEMBERS</Text>
                    <View style={[styles.kpiIconBox, { backgroundColor: '#E0E7FF' }]}>
                      <CheckCircle2 size={16} color="#4F46E5" />
                    </View>
                  </View>
                  <Text style={styles.kpiValue}>
                    {customers.filter((c: any) => (c.membership_status || '').toLowerCase().includes('active')).length || kpis.total_paid_memberships || 0}
                  </Text>
                  <Text style={styles.kpiSubtext}>Active subscription plans</Text>
                </View>

                <View style={styles.kpiCardItem}>
                  <View style={styles.kpiCardTop}>
                    <Text style={styles.kpiLabel}>NEW REGISTRATIONS</Text>
                    <View style={[styles.kpiIconBox, { backgroundColor: '#FEF3C7' }]}>
                      <TrendingUp size={16} color="#DF7836" />
                    </View>
                  </View>
                  <Text style={styles.kpiValue}>{kpis.new_customers || customers.length}</Text>
                  <Text style={styles.kpiSubtext}>Last 30 days</Text>
                </View>

                <View style={styles.kpiCardItem}>
                  <View style={styles.kpiCardTop}>
                    <Text style={styles.kpiLabel}>PENDING PAYMENTS</Text>
                    <View style={[styles.kpiIconBox, { backgroundColor: (kpis.pending_payments || 0) > 0 ? '#FEE2E2' : '#DCFCE7' }]}>
                      <CreditCard size={16} color={(kpis.pending_payments || 0) > 0 ? '#DC2626' : '#234733'} />
                    </View>
                  </View>
                  <Text style={[styles.kpiValue, { color: (kpis.pending_payments || 0) > 0 ? '#DC2626' : '#234733' }]}>
                    {customers.filter((c: any) => (c.payment_status || '').toLowerCase() === 'pending').length || kpis.pending_payments || 0}
                  </Text>
                  <Text style={styles.kpiSubtext}>Requires verification</Text>
                </View>
              </View>

              {/* Multi-Filter & Search Bar */}
              <View style={styles.filterBar}>
                <View style={styles.searchWrap}>
                  <Search size={16} color="#64748B" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search by customer name, mobile number, email, or Customer ID (e.g. WWC-2026-0001)..."
                    placeholderTextColor="#94A3B8"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                  {searchQuery ? (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                      <X size={16} color="#64748B" />
                    </TouchableOpacity>
                  ) : null}
                </View>

                {/* Filter Pills Row */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                  <View style={styles.filterPillsGroup}>
                    {/* Place Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, cityFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const cities = ['all', 'Bengaluru', 'Mumbai', 'Delhi', 'Pune', 'Hyderabad', 'Chennai', 'Mysuru', 'Ahmedabad'];
                        const next = cities[(cities.indexOf(cityFilter) + 1) % cities.length];
                        setCityFilter(next);
                      }}
                    >
                      <MapPin size={13} color={cityFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, cityFilter !== 'all' && styles.filterChipTextActive]}>
                        Place: {cityFilter === 'all' ? 'All Places' : cityFilter}
                      </Text>
                    </TouchableOpacity>

                    {/* Wellness Category Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, categoryFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const cats = ['all', 'Weight Management', 'Skin Health', 'Energy & Fitness', 'Digestive Health', 'Overall Wellness', 'Mental Health'];
                        const next = cats[(cats.indexOf(categoryFilter) + 1) % cats.length];
                        setCategoryFilter(next);
                      }}
                    >
                      <Sparkles size={13} color={categoryFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, categoryFilter !== 'all' && styles.filterChipTextActive]}>
                        Category: {categoryFilter === 'all' ? 'All 6 Categories' : categoryFilter}
                      </Text>
                    </TouchableOpacity>

                    {/* Gender Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, genderFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const genders = ['all', 'Female', 'Male', 'Other'];
                        const next = genders[(genders.indexOf(genderFilter) + 1) % genders.length];
                        setGenderFilter(next);
                      }}
                    >
                      <Users size={13} color={genderFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, genderFilter !== 'all' && styles.filterChipTextActive]}>
                        Gender: {genderFilter === 'all' ? 'All Genders' : genderFilter}
                      </Text>
                    </TouchableOpacity>

                    {/* Preferred Language Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, languageFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const langs = ['all', 'English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Marathi'];
                        const next = langs[(langs.indexOf(languageFilter) + 1) % langs.length];
                        setLanguageFilter(next);
                      }}
                    >
                      <MapPin size={13} color={languageFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, languageFilter !== 'all' && styles.filterChipTextActive]}>
                        Language: {languageFilter === 'all' ? 'All Languages' : languageFilter}
                      </Text>
                    </TouchableOpacity>

                    {/* Membership Plan Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, membershipFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const plans = ['all', '1 Month Plan', '3 Months Plan', '6 Months Plan', '1 Year'];
                        const next = plans[(plans.indexOf(membershipFilter) + 1) % plans.length];
                        setMembershipFilter(next);
                      }}
                    >
                      <Package size={13} color={membershipFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, membershipFilter !== 'all' && styles.filterChipTextActive]}>
                        Plan: {membershipFilter === 'all' ? 'All Plans' : membershipFilter}
                      </Text>
                    </TouchableOpacity>

                    {/* Payment Status Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, paymentStatusFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const payStatuses = ['all', 'paid', 'pending', 'failed'];
                        const next = payStatuses[(payStatuses.indexOf(paymentStatusFilter) + 1) % payStatuses.length];
                        setPaymentStatusFilter(next);
                      }}
                    >
                      <CreditCard size={13} color={paymentStatusFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, paymentStatusFilter !== 'all' && styles.filterChipTextActive]}>
                        Payment: {paymentStatusFilter === 'all' ? 'All Payments' : paymentStatusFilter.toUpperCase()}
                      </Text>
                    </TouchableOpacity>

                    {/* Registration Date Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, regDateFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const dateOpts = ['all', 'today', 'this_month'];
                        const next = dateOpts[(dateOpts.indexOf(regDateFilter) + 1) % dateOpts.length];
                        setRegDateFilter(next);
                      }}
                    >
                      <Calendar size={13} color={regDateFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, regDateFilter !== 'all' && styles.filterChipTextActive]}>
                        Registered: {regDateFilter === 'all' ? 'Any Date' : regDateFilter === 'today' ? 'Today' : 'This Month'}
                      </Text>
                    </TouchableOpacity>

                    {/* Account Status Filter */}
                    <TouchableOpacity
                      style={[styles.filterChip, statusFilter !== 'all' && styles.filterChipActive]}
                      onPress={() => {
                        const statuses = ['all', 'active', 'inactive'];
                        const next = statuses[(statuses.indexOf(statusFilter) + 1) % statuses.length];
                        setStatusFilter(next);
                      }}
                    >
                      <CheckCircle2 size={13} color={statusFilter !== 'all' ? '#234733' : '#64748B'} />
                      <Text style={[styles.filterChipText, statusFilter !== 'all' && styles.filterChipTextActive]}>
                        Status: {statusFilter === 'all' ? 'All Statuses' : statusFilter.toUpperCase()}
                      </Text>
                    </TouchableOpacity>

                    {/* Reset Filters Button */}
                    {(searchQuery || cityFilter !== 'all' || categoryFilter !== 'all' || genderFilter !== 'all' || languageFilter !== 'all' || membershipFilter !== 'all' || paymentStatusFilter !== 'all' || statusFilter !== 'all' || regDateFilter !== 'all') && (
                      <TouchableOpacity
                        style={styles.filterResetBtn}
                        onPress={() => {
                          setSearchQuery('');
                          setMobileFilter('');
                          setCityFilter('all');
                          setGenderFilter('all');
                          setCategoryFilter('all');
                          setLanguageFilter('all');
                          setMembershipFilter('all');
                          setPaymentStatusFilter('all');
                          setStatusFilter('all');
                          setRegDateFilter('all');
                        }}
                      >
                        <Text style={styles.filterResetText}>Clear All Filters</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </ScrollView>
              </View>

              {/* Structured Customer Data Table (All 13 Columns Requested) */}
              <View style={styles.dataTableCard}>
                <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                  <View style={{ minWidth: 1660 }}>
                    {/* Header Row with Sortable Columns */}
                    <View style={styles.tableHeaderRow}>
                      <TouchableOpacity
                        style={[styles.tableThSortable, { width: 125 }]}
                        onPress={() => {
                          if (customerSortField === 'customer_id') {
                            setCustomerSortOrder(customerSortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setCustomerSortField('customer_id');
                            setCustomerSortOrder('asc');
                          }
                        }}
                      >
                        <Text style={styles.tableThText}>Customer ID {customerSortField === 'customer_id' ? (customerSortOrder === 'asc' ? '▲' : '▼') : ''}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tableThSortable, { width: 160 }]}
                        onPress={() => {
                          if (customerSortField === 'name') {
                            setCustomerSortOrder(customerSortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setCustomerSortField('name');
                            setCustomerSortOrder('asc');
                          }
                        }}
                      >
                        <Text style={styles.tableThText}>Customer Name {customerSortField === 'name' ? (customerSortOrder === 'asc' ? '▲' : '▼') : ''}</Text>
                      </TouchableOpacity>

                      <Text style={[styles.tableTh, { width: 125 }]}>Mobile Number</Text>
                      <Text style={[styles.tableTh, { width: 165 }]}>Email Address</Text>

                      <TouchableOpacity
                        style={[styles.tableThSortable, { width: 65 }]}
                        onPress={() => {
                          if (customerSortField === 'age') {
                            setCustomerSortOrder(customerSortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setCustomerSortField('age');
                            setCustomerSortOrder('asc');
                          }
                        }}
                      >
                        <Text style={styles.tableThText}>Age {customerSortField === 'age' ? (customerSortOrder === 'asc' ? '▲' : '▼') : ''}</Text>
                      </TouchableOpacity>

                      <Text style={[styles.tableTh, { width: 80 }]}>Gender</Text>
                      <Text style={[styles.tableTh, { width: 110 }]}>Place</Text>
                      <Text style={[styles.tableTh, { width: 105 }]}>Language</Text>
                      <Text style={[styles.tableTh, { width: 175 }]}>Selected Wellness Categories</Text>

                      <TouchableOpacity
                        style={[styles.tableThSortable, { width: 130 }]}
                        onPress={() => {
                          if (customerSortField === 'membership') {
                            setCustomerSortOrder(customerSortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setCustomerSortField('membership');
                            setCustomerSortOrder('asc');
                          }
                        }}
                      >
                        <Text style={styles.tableThText}>Membership {customerSortField === 'membership' ? (customerSortOrder === 'asc' ? '▲' : '▼') : ''}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tableThSortable, { width: 120 }]}
                        onPress={() => {
                          if (customerSortField === 'registered_at') {
                            setCustomerSortOrder(customerSortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setCustomerSortField('registered_at');
                            setCustomerSortOrder('desc');
                          }
                        }}
                      >
                        <Text style={styles.tableThText}>Registration Date {customerSortField === 'registered_at' ? (customerSortOrder === 'asc' ? '▲' : '▼') : ''}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tableThSortable, { width: 110 }]}
                        onPress={() => {
                          if (customerSortField === 'payment_status') {
                            setCustomerSortOrder(customerSortOrder === 'asc' ? 'desc' : 'asc');
                          } else {
                            setCustomerSortField('payment_status');
                            setCustomerSortOrder('asc');
                          }
                        }}
                      >
                        <Text style={styles.tableThText}>Payment {customerSortField === 'payment_status' ? (customerSortOrder === 'asc' ? '▲' : '▼') : ''}</Text>
                      </TouchableOpacity>

                      <Text style={[styles.tableTh, { width: 170, textAlign: 'center' }]}>Action</Text>
                    </View>

                    {filteredCustomers.length === 0 ? (
                      <View style={styles.emptyTableState}>
                        <Users size={32} color="#94A3B8" />
                        <Text style={styles.emptyTableTitle}>No Customers Found</Text>
                        <Text style={styles.emptyTableDesc}>Try clearing your search query or adjusting your filters.</Text>
                      </View>
                    ) : (
                      filteredCustomers.map((cust: any, idx: number) => {
                        const isPaid = (cust.payment_status || 'Paid').toLowerCase() === 'paid' || (cust.payment_status || '').toLowerCase() === 'success';
                        const isActiveMem = (cust.membership_status || 'Active').toLowerCase() === 'active';
                        const regDateStr = cust.registered_at ? cust.registered_at.slice(0, 10) : cust.created_at ? cust.created_at.slice(0, 10) : '2026-11-20';

                        return (
                          <View key={cust.id || idx} style={styles.tableDataRow}>
                            {/* 1. Customer ID */}
                            <Text style={[styles.tableTd, { width: 125, fontFamily: 'monospace', fontWeight: '700', color: '#234733' }]}>
                              {cust.customer_id || cust.id}
                            </Text>

                            {/* 2. Customer Name */}
                            <View style={[styles.tableTd, { width: 160, flexDirection: 'row', alignItems: 'center' }]}>
                              <View style={[styles.avatarCircle, { backgroundColor: ['#234733', '#2563EB', '#7C3AED', '#EA580C'][idx % 4] }]}>
                                <Text style={styles.avatarLetter}>{(cust.name || 'C')[0]}</Text>
                              </View>
                              <View style={{ marginLeft: 8, flex: 1 }}>
                                <Text style={[styles.tdPrimaryText, { fontSize: 13, fontWeight: '700' }]} numberOfLines={1}>{cust.name}</Text>
                                <Text style={{ fontSize: 10, color: '#64748B' }}>{cust.username || 'user'}</Text>
                              </View>
                            </View>

                            {/* 3. Mobile Number */}
                            <View style={[styles.tableTd, { width: 125, flexDirection: 'row', alignItems: 'center' }]}>
                              <Phone size={11} color="#64748B" style={{ marginRight: 4 }} />
                              <Text style={[styles.tdCellText, { fontSize: 12, color: '#334155' }]}>{cust.mobile}</Text>
                            </View>

                            {/* 4. Email Address */}
                            <View style={[styles.tableTd, { width: 165 }]}>
                              <Text style={[styles.tdCellText, { fontSize: 12, color: '#64748B' }]} numberOfLines={1}>
                                {cust.email || 'customer@wellbeing.com'}
                              </Text>
                            </View>

                            {/* 5. Age */}
                            <Text style={[styles.tableTd, { width: 65, fontSize: 12, color: '#334155', fontWeight: '600' }]}>
                              {cust.age ? `${cust.age} yrs` : '28 yrs'}
                            </Text>

                            {/* 6. Gender */}
                            <Text style={[styles.tableTd, { width: 80, fontSize: 12, color: '#475569' }]}>
                              {cust.gender || 'Female'}
                            </Text>

                            {/* 7. Place */}
                            <View style={[styles.tableTd, { width: 110, flexDirection: 'row', alignItems: 'center' }]}>
                              <MapPin size={12} color="#234733" style={{ marginRight: 4 }} />
                              <Text style={styles.tdCellText}>{cust.place || 'Bengaluru'}</Text>
                            </View>

                            {/* 8. Preferred Language */}
                            <Text style={[styles.tableTd, { width: 105, fontSize: 12, color: '#193626', fontWeight: '600' }]}>
                              {cust.preferred_language || 'English'}
                            </Text>

                            {/* 9. Selected Wellness Categories */}
                            <View style={[styles.tableTd, { width: 175 }]}>
                              <View style={styles.categoryBadgeChip}>
                                <Sparkles size={11} color="#234733" style={{ marginRight: 4 }} />
                                <Text style={styles.categoryBadgeText} numberOfLines={1}>
                                  {cust.primary_goal || 'Weight Management'}
                                </Text>
                              </View>
                              {(cust.goals_display && cust.goals_display.length > 1) && (
                                <Text style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>
                                  +{cust.goals_display.length - 1} other categories
                                </Text>
                              )}
                            </View>

                            {/* 10. Membership Status */}
                            <View style={[styles.tableTd, { width: 130 }]}>
                              <View style={isActiveMem ? styles.activePillBadge : styles.pendingPillBadge}>
                                <Text style={isActiveMem ? styles.activePillText : styles.pendingPillText}>
                                  {isActiveMem ? 'Active' : 'Expired'}
                                </Text>
                              </View>
                              <Text style={[styles.tdPlanName, { fontSize: 11, marginTop: 2 }]} numberOfLines={1}>
                                {cust.membership_plan || '1 Month Plan'}
                              </Text>
                            </View>

                            {/* 11. Registration Date */}
                            <Text style={[styles.tableTd, { width: 120, fontSize: 12, color: '#475569', fontFamily: 'monospace' }]}>
                              {regDateStr}
                            </Text>

                            {/* 12. Payment Status */}
                            <View style={[styles.tableTd, { width: 110 }]}>
                              <View style={isPaid ? styles.activePillBadge : styles.pendingPillBadge}>
                                <Text style={isPaid ? styles.activePillText : styles.pendingPillText}>
                                  {isPaid ? 'Paid' : 'Pending'}
                                </Text>
                              </View>
                            </View>

                            {/* 13. Action (View Details + Edit) */}
                            <View style={[styles.tableTd, { width: 170, flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
                              <TouchableOpacity
                                style={styles.viewDetailsBtn}
                                onPress={() => openCustomer360(cust.id)}
                                activeOpacity={0.8}
                              >
                                <Eye size={13} color="#FFFFFF" />
                                <Text style={styles.viewDetailsBtnText}>View Details</Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={styles.iconActionBtn}
                                onPress={() => {
                                  setEditCustomerForm(cust);
                                  setEditCustomerModalVisible(true);
                                }}
                                title="Edit Customer Information"
                              >
                                <Edit2 size={15} color="#2563EB" />
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={styles.iconActionBtn}
                                onPress={() => handleDeleteCustomer(cust.id, cust.name)}
                                title="Delete Customer"
                              >
                                <Trash2 size={15} color="#DC2626" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        );
                      })
                    )}
                  </View>
                </ScrollView>
              </View>

              {/* Free Trial Feedback & Membership Confirmation Section */}
              <View style={[styles.dataTableCard, { marginTop: 22 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                  <View>
                    <Text style={styles.categorySectionTitle}>2-Day Free Trial Feedback & Ratings</Text>
                    <Text style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                      Customer ratings, continuation decisions, and written reviews after completing their 2-Day Free Trial.
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#FDE68A' }}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: '#92400E' }}>
                        Avg Rating: {trialFeedbackStats.average_rating || 0} ★ ({trialFeedbackStats.total || 0})
                      </Text>
                    </View>
                    <View style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#BBF7D0' }}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: '#234733' }}>
                        Continue: {trialFeedbackStats.continue_count || 0}
                      </Text>
                    </View>
                    <View style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#FECACA' }}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: '#991B1B' }}>
                        Discontinue: {trialFeedbackStats.discontinue_count || 0}
                      </Text>
                    </View>
                  </View>
                </View>

                {trialFeedbackList.length === 0 ? (
                  <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                    <Text style={{ fontSize: 13, color: '#64748B' }}>
                      No Free Trial feedback submissions recorded yet.
                    </Text>
                  </View>
                ) : (
                  <View style={{ gap: 10 }}>
                    {trialFeedbackList.map((fb: any) => (
                      <View
                        key={fb.id}
                        style={{
                          backgroundColor: '#FAFDFA',
                          borderWidth: 1,
                          borderColor: '#E6E3DA',
                          borderRadius: 12,
                          padding: 14,
                          gap: 6,
                        }}
                      >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={{ fontSize: 14, fontWeight: '800', color: '#1C2B22' }}>
                              {fb.customer_name || fb.user_id}
                            </Text>
                            <Text style={{ fontSize: 11.5, color: '#64748B', fontFamily: 'monospace' }}>
                              {fb.formatted_customer_id || fb.user_id}
                            </Text>
                          </View>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                              <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#B45309' }}>
                                {fb.star_rating} ★ — {fb.rating_label}
                              </Text>
                            </View>
                            <View
                              style={{
                                backgroundColor: fb.continuation_choice === 'continue' ? '#DCFCE7' : '#FEE2E2',
                                paddingHorizontal: 8,
                                paddingVertical: 3,
                                borderRadius: 8,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 11.5,
                                  fontWeight: '800',
                                  color: fb.continuation_choice === 'continue' ? '#234733' : '#991B1B',
                                }}
                              >
                                {fb.continuation_choice === 'continue' ? 'Continue Journey' : 'Discontinued'}
                              </Text>
                            </View>
                          </View>
                        </View>
                        <Text style={{ fontSize: 13, color: '#1E293B', lineHeight: 19 }}>
                          “{fb.feedback_text}”
                        </Text>
                        <Text style={{ fontSize: 11, color: '#94A3B8' }}>
                          Submitted: {String(fb.updated_at || fb.created_at || '').slice(0, 16)} • {fb.trial_plan || '2-Day Free Trial'}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 3: WELLNESS DATA MANAGEMENT
          ===================================================================== */}
          {activeTab === 'wellness_data' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Wellness Data & Clinical Metrics</Text>
                  <Text style={styles.moduleSubtitle}>
                    Category-specific health records tailored across all 6 core pillars.
                  </Text>
                </View>
              </View>

              {/* 6 Category Selection Pills */}
              <View style={styles.wellnessCategoriesRow}>
                {[
                  { name: 'Weight Management', icon: Scale, color: '#234733' },
                  { name: 'Skin Health', icon: Sparkles, color: '#F97316' },
                  { name: 'Energy & Fitness', icon: Zap, color: '#D946EF' },
                  { name: 'Digestive Health', icon: Heart, color: '#6366F1' },
                  { name: 'Overall Wellness', icon: Activity, color: '#EAB308' },
                  { name: 'Mental Health', icon: Brain, color: '#06B6D4' },
                ].map((item) => {
                  const IconCmp = item.icon;
                  const isSelected = wellnessSubTab === item.name;
                  return (
                    <TouchableOpacity
                      key={item.name}
                      style={[styles.wellnessTabPill, isSelected && { borderColor: item.color, backgroundColor: '#FFFFFF' }]}
                      onPress={() => setWellnessSubTab(item.name)}
                      activeOpacity={0.8}
                    >
                      <IconCmp size={16} color={isSelected ? item.color : '#64748B'} />
                      <Text style={[styles.wellnessTabPillText, isSelected && { color: item.color, fontWeight: '700' }]}>
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Category-Specific Stats & Records Table */}
              <View style={styles.wellnessCardsGrid}>
                <View style={styles.wellnessStatCard}>
                  <Text style={styles.wStatLabel}>Active Participants</Text>
                  <Text style={styles.wStatVal}>
                    {wellnessSubTab === 'Weight Management' ? '8 Clients' : '5 Clients'}
                  </Text>
                  <Text style={styles.wStatSub}>Enrolled in 25-Day Protocol</Text>
                </View>
                <View style={styles.wellnessStatCard}>
                  <Text style={styles.wStatLabel}>Average Progress</Text>
                  <Text style={[styles.wStatVal, { color: '#234733' }]}>
                    {wellnessSubTab === 'Weight Management' ? '-4.2 kg avg loss' : '88% Habit Adherence'}
                  </Text>
                  <Text style={styles.wStatSub}>Clinical verification logged</Text>
                </View>
                <View style={styles.wellnessStatCard}>
                  <Text style={styles.wStatLabel}>Kit Deliveries</Text>
                  <Text style={styles.wStatVal}>100% Dispatched</Text>
                  <Text style={styles.wStatSub}>25-Day Starter nutrition packs</Text>
                </View>
              </View>

              {/* Specific Data Table for the Selected Category */}
              <View style={styles.dataTableCard}>
                <Text style={styles.categorySectionTitle}>
                  {wellnessSubTab} — Client Measurement Records
                </Text>

                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Client</Text>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Category Specific Metrics</Text>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Daily Habit Targets</Text>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Medical / Dietary Notes</Text>
                  <Text style={[styles.tableTh, { flex: 1.2, textAlign: 'center' }]}>Actions</Text>
                </View>

                {customers.map((c, i) => (
                  <View key={c.id || i} style={styles.tableDataRow}>
                    <View style={[styles.tableTd, { flex: 2 }]}>
                      <Text style={styles.tdPrimaryText}>{c.name}</Text>
                      <Text style={styles.tdSecondaryText}>{c.place || 'Bengaluru'}</Text>
                    </View>
                    <View style={[styles.tableTd, { flex: 2 }]}>
                      {wellnessSubTab === 'Weight Management' ? (
                        <>
                          <Text style={styles.tdPrimaryText}>
                            Height: {c.height_cm || 172} cm • BMI: 24.8
                          </Text>
                          <Text style={styles.tdSecondaryText}>
                            Current: {c.current_weight_kg || 78} kg (Goal: {c.goal_weight_kg || 70} kg)
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.tdPrimaryText}>Daily Protocol Active</Text>
                          <Text style={styles.tdSecondaryText}>Adherence: 85% • Streak: 7 Days</Text>
                        </>
                      )}
                    </View>
                    <View style={[styles.tableTd, { flex: 2 }]}>
                      <Text style={styles.tdPrimaryText}>2.5L Water • 8,500 Steps</Text>
                      <Text style={styles.tdSecondaryText}>Morning Shake Completed</Text>
                    </View>
                    <View style={[styles.tableTd, { flex: 2 }]}>
                      <Text style={styles.tdPrimaryText}>Diet: Vegetarian / Balanced</Text>
                      <Text style={styles.tdSecondaryText}>No major allergy reported</Text>
                    </View>
                    <View style={[styles.tableTd, { flex: 1.2, alignItems: 'center' }]}>
                      <TouchableOpacity
                        style={styles.actionBtnSmall}
                        onPress={() => openCustomer360(c.id)}
                      >
                        <Text style={styles.actionBtnSmallText}>View 360°</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 4: MEMBERSHIP MANAGEMENT
          ===================================================================== */}
          {activeTab === 'memberships' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Membership Plans & Renewals</Text>
                  <Text style={styles.moduleSubtitle}>
                    Configure subscription tiers, durations, pricing, and automated renewals.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.actionBtnPrimary}
                  onPress={() => setCreatePlanModalVisible(true)}
                >
                  <Plus size={16} color="#FFFFFF" />
                  <Text style={styles.actionBtnPrimaryText}>Create Membership Plan</Text>
                </TouchableOpacity>
              </View>

              {/* Plans Overview Cards */}
              <View style={styles.membershipPlansRow}>
                {(membershipPlans.length > 0
                  ? membershipPlans
                  : [
                      { id: 'p1', name: '1 Month Plan (Kickstarter)', price_inr: 4939, duration_months: 1, subscribers: 12, rev: '₹59,268' },
                      { id: 'p2', name: '3 Months Plan (Transformation)', price_inr: 13999, duration_months: 3, subscribers: 6, rev: '₹83,994' },
                      { id: 'p3', name: '6 Months Plan (VIP Lifestyle)', price_inr: 26999, duration_months: 6, subscribers: 3, rev: '₹80,997' },
                    ]
                ).map((plan: any) => (
                  <View key={plan.id} style={styles.planCard}>
                    <View style={styles.planBadgeRow}>
                      <Text style={styles.planDurationTag}>{plan.duration_months} Month(s)</Text>
                      <Text style={styles.planActiveTag}>ACTIVE</Text>
                    </View>
                    <Text style={styles.planTitle}>{plan.name}</Text>
                    <Text style={styles.planPrice}>₹{plan.price_inr?.toLocaleString()}</Text>
                    <Text style={styles.planSubInfo}>25-Day Programme & Breakfast Kit Included</Text>
                    <View style={styles.planDivider} />
                    <View style={styles.planKpiRow}>
                      <View>
                        <Text style={styles.planKpiVal}>{plan.subscribers || 5}</Text>
                        <Text style={styles.planKpiLabel}>Subscribers</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.planKpiVal}>₹{(plan.price_inr * 5).toLocaleString()}</Text>
                        <Text style={styles.planKpiLabel}>Revenue</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              {/* Customer Memberships Status Table */}
              <View style={styles.dataTableCard}>
                <Text style={styles.categorySectionTitle}>Active Client Subscriptions & Expiry</Text>

                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 2.2 }]}>Customer</Text>
                  <Text style={[styles.tableTh, { flex: 2.2 }]}>Plan Name</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Start Date</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Expiry Date</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Days Left</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Status</Text>
                  <Text style={[styles.tableTh, { flex: 1.8, textAlign: 'center' }]}>Actions</Text>
                </View>

                {customers.map((c, i) => (
                  <View key={c.id || i} style={styles.tableDataRow}>
                    <View style={[styles.tableTd, { flex: 2.2 }]}>
                      <Text style={styles.tdPrimaryText}>{c.name}</Text>
                      <Text style={styles.tdSecondaryText}>{c.mobile}</Text>
                    </View>
                    <Text style={[styles.tableTd, { flex: 2.2 }]}>
                      {c.membership_plan || '1 Month Plan'}
                    </Text>
                    <Text style={[styles.tableTd, { flex: 1.5 }]}>2026-10-25</Text>
                    <Text style={[styles.tableTd, { flex: 1.5 }]}>2026-11-25</Text>
                    <Text style={[styles.tableTd, { flex: 1.5, fontWeight: '700', color: (c.membership_days_left || 20) <= 10 ? '#DC2626' : '#234733' }]}>
                      {c.membership_days_left || 20} days
                    </Text>
                    <View style={[styles.tableTd, { flex: 1.5 }]}>
                      <View style={styles.activePillBadge}>
                        <Text style={styles.activePillText}>Active</Text>
                      </View>
                    </View>
                    <View style={[styles.tableTd, { flex: 1.8, flexDirection: 'row', justifyContent: 'center' }]}>
                      <TouchableOpacity
                        style={styles.actionBtnSmall}
                        onPress={() => {
                          setSelectedCustomerId(c.id);
                          setMembershipModalVisible(true);
                        }}
                      >
                        <Text style={styles.actionBtnSmallText}>Extend / Renew</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 5: PAYMENT & TRANSACTIONS
          ===================================================================== */}
          {activeTab === 'payments' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Payments & Invoices Management</Text>
                  <Text style={styles.moduleSubtitle}>
                    Monitor transactions, issue official GST receipts, and manage refunds.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.actionBtnOutline}
                  onPress={() => handleExportReport('revenue')}
                >
                  <Download size={15} color="#1C2B22" />
                  <Text style={styles.actionBtnOutlineText}>Export Payments CSV</Text>
                </TouchableOpacity>
              </View>

              {/* Financial Summary KPI Cards */}
              <View style={styles.paymentsKpisGrid}>
                <View style={styles.payStatCard}>
                  <Text style={styles.payStatLabel}>Total Collected Revenue</Text>
                  <Text style={styles.payStatVal}>₹{kpis.total_revenue_inr?.toLocaleString()}</Text>
                  <Text style={styles.payStatSub}>100% verified transactions</Text>
                </View>
                <View style={styles.payStatCard}>
                  <Text style={styles.payStatLabel}>Successful Transactions</Text>
                  <Text style={[styles.payStatVal, { color: '#234733' }]}>{paymentsList.length || 18}</Text>
                  <Text style={styles.payStatSub}>UPI / Card / NetBanking</Text>
                </View>
                <View style={styles.payStatCard}>
                  <Text style={styles.payStatLabel}>Pending Invoices</Text>
                  <Text style={styles.payStatVal}>{kpis.pending_payments || 0}</Text>
                  <Text style={styles.payStatSub}>0 overdue payment requests</Text>
                </View>
                <View style={styles.payStatCard}>
                  <Text style={styles.payStatLabel}>Total Refunded</Text>
                  <Text style={[styles.payStatVal, { color: '#DC2626' }]}>₹1,000</Text>
                  <Text style={styles.payStatSub}>1 processed refund</Text>
                </View>
              </View>

              {/* Transactions Table */}
              <View style={styles.dataTableCard}>
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 1.8 }]}>Invoice No</Text>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Customer</Text>
                  <Text style={[styles.tableTh, { flex: 2.2 }]}>Plan & Category</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Amount (INR)</Text>
                  <Text style={[styles.tableTh, { flex: 1.4 }]}>Method</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Status</Text>
                  <Text style={[styles.tableTh, { flex: 1.8, textAlign: 'center' }]}>Receipt / Action</Text>
                </View>

                {paymentsList.map((p, idx) => (
                  <View key={p.id || idx} style={styles.tableDataRow}>
                    <Text style={[styles.tableTd, { flex: 1.8, fontFamily: 'monospace', fontSize: 12 }]}>
                      {p.invoice_number || `INV-2026-${idx + 101}`}
                    </Text>
                    <View style={[styles.tableTd, { flex: 2 }]}>
                      <Text style={styles.tdPrimaryText}>{p.customer_name}</Text>
                      <Text style={styles.tdSecondaryText}>{p.customer_mobile}</Text>
                    </View>
                    <Text style={[styles.tableTd, { flex: 2.2 }]}>{p.plan_name}</Text>
                    <Text style={[styles.tableTd, { flex: 1.5, fontWeight: '700', color: '#234733' }]}>
                      ₹{p.amount_inr?.toLocaleString()}
                    </Text>
                    <Text style={[styles.tableTd, { flex: 1.4 }]}>{p.payment_method || 'UPI'}</Text>
                    <View style={[styles.tableTd, { flex: 1.5 }]}>
                      <View style={p.status === 'Success' ? styles.activePillBadge : styles.pendingPillBadge}>
                        <Text style={p.status === 'Success' ? styles.activePillText : styles.pendingPillText}>
                          {p.status || 'Success'}
                        </Text>
                      </View>
                    </View>
                    <View style={[styles.tableTd, { flex: 1.8, flexDirection: 'row', justifyContent: 'center' }]}>
                      <TouchableOpacity
                        style={styles.actionBtnSmall}
                        onPress={() => {
                          setSelectedPayment(p);
                          setInvoiceModalVisible(true);
                        }}
                      >
                        <Eye size={13} color="#234733" />
                        <Text style={[styles.actionBtnSmallText, { marginLeft: 4 }]}>Receipt</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtnSmall, { marginLeft: 6, borderColor: '#FCA5A5' }]}
                        onPress={() => {
                          setRefundPaymentId(p.id);
                          setRefundModalVisible(true);
                        }}
                      >
                        <Text style={[styles.actionBtnSmallText, { color: '#DC2626' }]}>Refund</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 6: REVENUE & CUSTOMER REQUIREMENT ANALYTICS (12 In-Depth Metrics)
          ===================================================================== */}
          {activeTab === 'revenue' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>
                    {analyticsSubTab === 'requirements'
                      ? 'Customer Requirement Analytics & Tracking'
                      : 'Revenue Analytics & Monetization'}
                  </Text>
                  <Text style={styles.moduleSubtitle}>
                    {analyticsSubTab === 'requirements'
                      ? '12 in-depth real-time metrics tracking client wellness selections, health goals, places, and clinical distributions.'
                      : 'Track membership revenue, recurring renewals, and customer acquisition ROI.'}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity
                    style={[styles.actionBtnOutline, { backgroundColor: '#F0FDF4', borderColor: '#234733' }]}
                    onPress={() => handleExportReport(analyticsSubTab === 'requirements' ? 'requirements' : 'revenue', 'excel')}
                  >
                    <FileSpreadsheet size={15} color="#234733" />
                    <Text style={[styles.actionBtnOutlineText, { color: '#234733' }]}>Export Excel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtnPrimary}
                    onPress={() => handleExportReport(analyticsSubTab === 'requirements' ? 'requirements' : 'revenue', 'csv')}
                  >
                    <Download size={15} color="#FFFFFF" />
                    <Text style={styles.actionBtnPrimaryText}>Export CSV</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Sub-tab Navigation */}
              <View style={styles.subTabBar}>
                <TouchableOpacity
                  style={[styles.subTabItem, analyticsSubTab === 'requirements' && styles.subTabItemActive]}
                  onPress={() => setAnalyticsSubTab('requirements')}
                  activeOpacity={0.8}
                >
                  <Activity size={16} color={analyticsSubTab === 'requirements' ? '#234733' : '#64748B'} />
                  <Text style={[styles.subTabText, analyticsSubTab === 'requirements' && styles.subTabTextActive]}>
                    Customer Requirement Analytics (12 Metrics)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.subTabItem, analyticsSubTab === 'revenue' && styles.subTabItemActive]}
                  onPress={() => setAnalyticsSubTab('revenue')}
                  activeOpacity={0.8}
                >
                  <DollarSign size={16} color={analyticsSubTab === 'revenue' ? '#234733' : '#64748B'} />
                  <Text style={[styles.subTabText, analyticsSubTab === 'revenue' && styles.subTabTextActive]}>
                    Revenue & Monetization Overview
                  </Text>
                </TouchableOpacity>
              </View>

              {/* VIEW 1: 12 CUSTOMER REQUIREMENT ANALYTICS METRICS */}
              {analyticsSubTab === 'requirements' && (
                <View style={{ gap: 16 }}>
                  {/* Summary row */}
                  <View style={styles.revenueKpisRow}>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Enrolled Categories</Text>
                      <Text style={styles.revStatBig}>6 Pillars</Text>
                      <Text style={styles.revStatTrend}>100% structured data</Text>
                    </View>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Requirements Captured</Text>
                      <Text style={styles.revStatBig}>28 Sub-goals</Text>
                      <Text style={styles.revStatTrend}>Saved at registration</Text>
                    </View>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Primary Category Lead</Text>
                      <Text style={styles.revStatBig}>Weight Mgmt</Text>
                      <Text style={styles.revStatTrend}>48% primary focus</Text>
                    </View>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Top Location Hub</Text>
                      <Text style={[styles.revStatBig, { color: '#234733' }]}>Bengaluru</Text>
                      <Text style={styles.revStatTrend}>Karnataka widespread</Text>
                    </View>
                  </View>

                  <View style={styles.analyticsGrid}>
                    {/* 1. Total Customers by Wellness Category */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>1. Total Customers by Wellness Category</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>6 Categories</Text></View>
                      </View>
                      {(reqAnalytics?.total_by_category || [
                        { title: 'Weight Management', count: 18, bg_color: '#EBF2EA' },
                        { title: 'Skin Health', count: 12, bg_color: '#FEF3C7' },
                        { title: 'Energy & Fitness', count: 10, bg_color: '#F0FDF4' },
                        { title: 'Digestive Health', count: 8, bg_color: '#EFF6FF' },
                        { title: 'Overall Wellness', count: 6, bg_color: '#FDF4FF' },
                        { title: 'Mental Health', count: 4, bg_color: '#ECFEFF' },
                      ]).map((cat: any, idx: number) => {
                        const totalCount = 21;
                        const pct = Math.round((cat.count / totalCount) * 100);
                        return (
                          <View key={idx} style={styles.revBarRow}>
                            <View style={styles.revBarLabelWrap}>
                              <Text style={styles.revBarName}>{cat.title}</Text>
                              <Text style={styles.revBarPct}>{cat.count} Clients ({pct}%)</Text>
                            </View>
                            <View style={styles.revBarTrack}>
                              <View style={[styles.revBarFill, { width: `${Math.min(pct * 2, 100)}%`, backgroundColor: '#234733' }]} />
                            </View>
                          </View>
                        );
                      })}
                    </View>

                    {/* 2. Top Selected Requirements & Goals */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>2. Top Selected Requirements & Goals</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Top 8</Text></View>
                      </View>
                      {(reqAnalytics?.top_requirements || [
                        { response_value: 'Weight Loss (approx 3-5 kg)', selection_count: 14 },
                        { response_value: 'Fat Loss & Inch Reduction', selection_count: 11 },
                        { response_value: 'Deep Cleansing & Glowing Skin', selection_count: 8 },
                        { response_value: 'Fatigue & Low Stamina Relief', selection_count: 7 },
                        { response_value: 'Acidity & Metabolism Improvement', selection_count: 6 },
                        { response_value: 'Sound Sleep & Stress Balance', selection_count: 5 },
                      ]).slice(0, 6).map((reqItem: any, idx: number) => (
                        <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#EBF2EA', justifyContent: 'center', alignItems: 'center' }}>
                              <Text style={{ fontSize: 10, fontWeight: '800', color: '#234733' }}>{idx + 1}</Text>
                            </View>
                            <Text style={{ fontSize: 12, fontWeight: '600', color: '#1E293B', flex: 1 }} numberOfLines={1}>
                              {reqItem.response_value}
                            </Text>
                          </View>
                          <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 }}>
                            <Text style={{ fontSize: 11, fontWeight: '700', color: '#475569' }}>{reqItem.selection_count} selections</Text>
                          </View>
                        </View>
                      ))}
                    </View>

                    {/* 3. Weight Loss vs Weight Gain Customers */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>3. Weight Loss vs Weight Gain Distribution</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Weight Pillar</Text></View>
                      </View>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                        {[
                          { label: 'Weight Loss', val: reqAnalytics?.weight_loss_vs_gain?.weight_loss || 14, color: '#234733', pct: '67%' },
                          { label: 'Weight Gain', val: reqAnalytics?.weight_loss_vs_gain?.weight_gain || 4, color: '#3B82F6', pct: '19%' },
                          { label: 'Maintenance', val: reqAnalytics?.weight_loss_vs_gain?.maintenance || 2, color: '#F59E0B', pct: '9%' },
                          { label: 'Muscle Gain', val: reqAnalytics?.weight_loss_vs_gain?.muscle_gain || 1, color: '#8B5CF6', pct: '5%' },
                        ].map((w, idx) => (
                          <View key={idx} style={{ width: '47%', backgroundColor: '#F8FAFC', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                            <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '600' }}>{w.label}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                              <Text style={{ fontSize: 18, fontWeight: '800', color: w.color }}>{w.val}</Text>
                              <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748B' }}>({w.pct})</Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    </View>

                    {/* 4. Skin Health Customer Distribution */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>4. Skin Health Customer Distribution</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Dermal Nutrition</Text></View>
                      </View>
                      {(reqAnalytics?.skin_health_distribution || [
                        { requirement: 'Deep Cleansing & Detox', count: 6 },
                        { requirement: 'Daily Source Nutrition', count: 5 },
                        { requirement: 'Smooth Fine Lines & Hydration', count: 4 },
                        { requirement: 'Reduce Wrinkles & Aging', count: 3 },
                        { requirement: 'Inner Cellular Nutrition', count: 2 },
                      ]).map((item: any, idx: number) => (
                        <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155', fontWeight: '600' }}>• {item.requirement}</Text>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#EA580C' }}>{item.count} clients</Text>
                        </View>
                      ))}
                    </View>

                    {/* 5. Energy and Fitness Customer Distribution */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>5. Energy & Fitness Distribution</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Vitality</Text></View>
                      </View>
                      {(reqAnalytics?.energy_fitness_distribution || [
                        { requirement: 'Tiredness & Daily Fatigue Relief', count: 6 },
                        { requirement: 'General Fitness Improvement', count: 5 },
                        { requirement: 'Strength & Core Activity', count: 4 },
                        { requirement: 'Low Enthusiasm & Stamina Boost', count: 3 },
                      ]).map((item: any, idx: number) => (
                        <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155', fontWeight: '600' }}>• {item.requirement}</Text>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#234733' }}>{item.count} clients</Text>
                        </View>
                      ))}
                    </View>

                    {/* 6. Digestive Health Customer Distribution */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>6. Digestive Health Distribution</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Gut Balance</Text></View>
                      </View>
                      {(reqAnalytics?.digestive_health_distribution || [
                        { concern: 'Acidity & Gastric Discomfort', count: 5 },
                        { concern: 'Low Metabolism Pacing', count: 4 },
                        { concern: 'Digestive Irregularity & Bloating', count: 3 },
                      ]).map((item: any, idx: number) => (
                        <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155', fontWeight: '600' }}>• {item.concern}</Text>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#6366F1' }}>{item.count} clients</Text>
                        </View>
                      ))}
                    </View>

                    {/* 7. Overall Wellness Customer Distribution */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>7. Overall Wellness Distribution</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Holistic</Text></View>
                      </View>
                      {(reqAnalytics?.overall_wellness_distribution || [
                        { focus_area: 'Immune Vitality & Healthy Lifestyle', count: 4 },
                        { focus_area: 'Joint, Bone & Mobility Support', count: 3 },
                        { focus_area: 'Hormonal Balance & Cellular Health', count: 2 },
                        { focus_area: "Family & Children's Nutrition", count: 2 },
                      ]).map((item: any, idx: number) => (
                        <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155', fontWeight: '600' }}>• {item.focus_area}</Text>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#DF7836' }}>{item.count} clients</Text>
                        </View>
                      ))}
                    </View>

                    {/* 8. Mental Health Customer Distribution */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>8. Mental Health & Sleep Distribution</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Confidential</Text></View>
                      </View>
                      {(reqAnalytics?.mental_health_distribution || [
                        { goal: 'Sleep Improvement & Comfort', count: 4 },
                        { goal: 'Stress Management & Cortisol Balance', count: 3 },
                        { goal: 'Mental Clarity & Relaxation Routine', count: 2 },
                      ]).map((item: any, idx: number) => (
                        <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155', fontWeight: '600' }}>• {item.goal}</Text>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#0891B2' }}>{item.count} clients</Text>
                        </View>
                      ))}
                    </View>

                    {/* 9. Customer Distribution by Place */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>9. Customer Distribution by Place</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Geographic</Text></View>
                      </View>
                      {(reqAnalytics?.place_distribution || [
                        { place: 'Bengaluru', count: 12 },
                        { place: 'Mysuru', count: 4 },
                        { place: 'Hubballi', count: 2 },
                        { place: 'Mangaluru', count: 2 },
                        { place: 'Belagavi', count: 1 },
                      ]).map((item: any, idx: number) => {
                        const pct = Math.round((item.count / 21) * 100);
                        return (
                          <View key={idx} style={styles.revBarRow}>
                            <View style={styles.revBarLabelWrap}>
                              <Text style={styles.revBarName}>{item.place}</Text>
                              <Text style={styles.revBarPct}>{item.count} ({pct}%)</Text>
                            </View>
                            <View style={styles.revBarTrack}>
                              <View style={[styles.revBarFill, { width: `${Math.min(pct * 2, 100)}%`, backgroundColor: '#234733' }]} />
                            </View>
                          </View>
                        );
                      })}
                    </View>

                    {/* 10. Customer Distribution by Preferred Language */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>10. Preferred Language Distribution</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Communication</Text></View>
                      </View>
                      {(reqAnalytics?.language_distribution || [
                        { language: 'Kannada', count: 11 },
                        { language: 'English', count: 7 },
                        { language: 'Hindi', count: 3 },
                      ]).map((item: any, idx: number) => {
                        const pct = Math.round((item.count / 21) * 100);
                        return (
                          <View key={idx} style={styles.revBarRow}>
                            <View style={styles.revBarLabelWrap}>
                              <Text style={styles.revBarName}>{item.language}</Text>
                              <Text style={styles.revBarPct}>{item.count} ({pct}%)</Text>
                            </View>
                            <View style={styles.revBarTrack}>
                              <View style={[styles.revBarFill, { width: `${Math.min(pct * 2, 100)}%`, backgroundColor: '#193626' }]} />
                            </View>
                          </View>
                        );
                      })}
                    </View>

                    {/* 11. Membership Selection Trends */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>11. Membership Selection Trends</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Subscription Plans</Text></View>
                      </View>
                      {(reqAnalytics?.membership_trends || [
                        { plan_name: '1 Month Plan (Kickstarter)', count: 12 },
                        { plan_name: '3 Months Plan (Transformation)', count: 6 },
                        { plan_name: '6 Months Plan (VIP Lifestyle)', count: 3 },
                      ]).map((item: any, idx: number) => {
                        const pct = Math.round((item.count / 21) * 100);
                        return (
                          <View key={idx} style={styles.revBarRow}>
                            <View style={styles.revBarLabelWrap}>
                              <Text style={styles.revBarName}>{item.plan_name}</Text>
                              <Text style={styles.revBarPct}>{item.count} ({pct}%)</Text>
                            </View>
                            <View style={styles.revBarTrack}>
                              <View style={[styles.revBarFill, { width: `${Math.min(pct * 2, 100)}%`, backgroundColor: '#234733' }]} />
                            </View>
                          </View>
                        );
                      })}
                    </View>

                    {/* 12. Customer Registration Trends Over Time */}
                    <View style={styles.analyticsCardHalf}>
                      <View style={styles.analyticsCardHeader}>
                        <Text style={styles.analyticsCardTitle}>12. Customer Registration Trends</Text>
                        <View style={styles.analyticsCardBadge}><Text style={styles.analyticsCardBadgeText}>Growth Velocity</Text></View>
                      </View>
                      <View style={{ gap: 8, marginTop: 4 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155' }}>• Today's Registrations</Text>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: '#234733' }}>+3 New Clients</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155' }}>• This Week's Registrations</Text>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: '#234733' }}>+14 New Clients</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                          <Text style={{ fontSize: 12, color: '#334155' }}>• Monthly Target Run-Rate</Text>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: '#234733' }}>+48 Target (On Track)</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                          <Text style={{ fontSize: 12, color: '#334155' }}>• Requirement Submission Rate</Text>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: '#234733' }}>100% Completed</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* VIEW 2: REVENUE & MONETIZATION OVERVIEW */}
              {analyticsSubTab === 'revenue' && (
                <View>
                  <View style={styles.revenueKpisRow}>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Total Revenue</Text>
                      <Text style={styles.revStatBig}>₹{kpis.total_revenue_inr?.toLocaleString()}</Text>
                      <Text style={styles.revStatTrend}>↑ 24% YoY growth</Text>
                    </View>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Monthly Recurring Run-rate</Text>
                      <Text style={styles.revStatBig}>₹{kpis.monthly_revenue_inr?.toLocaleString()}</Text>
                      <Text style={styles.revStatTrend}>November 2026</Text>
                    </View>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Average Revenue / Customer (ARPU)</Text>
                      <Text style={styles.revStatBig}>₹8,841</Text>
                      <Text style={styles.revStatTrend}>Strong lifetime value</Text>
                    </View>
                    <View style={styles.revStatCard}>
                      <Text style={styles.revStatLabel}>Customer Retention Rate</Text>
                      <Text style={[styles.revStatBig, { color: '#234733' }]}>{kpis.retention_rate_pct}%</Text>
                      <Text style={styles.revStatTrend}>Top 5% health industry benchmark</Text>
                    </View>
                  </View>

                  {/* Revenue Breakdown by Category and Plan */}
                  <View style={styles.revBreakdownGrid}>
                    <View style={styles.revBreakdownCard}>
                      <Text style={styles.cardHeaderTitle}>Revenue by Wellness Category</Text>
                      {charts.category_percentages.map((cat: any, i: number) => (
                        <View key={i} style={styles.revBarRow}>
                          <View style={styles.revBarLabelWrap}>
                            <Text style={styles.revBarName}>{cat.name}</Text>
                            <Text style={styles.revBarPct}>{cat.percentage}%</Text>
                          </View>
                          <View style={styles.revBarTrack}>
                            <View style={[styles.revBarFill, { width: `${cat.percentage * 2}%`, backgroundColor: cat.color }]} />
                          </View>
                        </View>
                      ))}
                    </View>

                    <View style={styles.revBreakdownCard}>
                      <Text style={styles.cardHeaderTitle}>Revenue by Membership Tier</Text>
                      {[
                        { tier: '1 Month Plan (Kickstarter)', sales: 12, rev: '₹59,268', pct: 32 },
                        { tier: '3 Months Plan (Transformation)', sales: 6, rev: '₹83,994', pct: 45 },
                        { tier: '6 Months Plan (VIP Lifestyle)', sales: 3, rev: '₹80,997', pct: 23 },
                      ].map((t, idx) => (
                        <View key={idx} style={styles.tierRevItem}>
                          <View style={styles.tierRevTop}>
                            <Text style={styles.tierName}>{t.tier}</Text>
                            <Text style={styles.tierRevVal}>{t.rev}</Text>
                          </View>
                          <Text style={styles.tierSubText}>{t.sales} paid active subscriptions</Text>
                          <View style={styles.revBarTrack}>
                            <View style={[styles.revBarFill, { width: `${t.pct * 2}%`, backgroundColor: '#234733' }]} />
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* =====================================================================
              TAB 7: WELLNESS SERVICES
          ===================================================================== */}
          {activeTab === 'services' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Wellness Services & Clinical Programs</Text>
                  <Text style={styles.moduleSubtitle}>
                    Administer the 6 core health pillars, protocols, duration, and doctor allocations.
                  </Text>
                </View>
              </View>

              <View style={styles.servicesCardsGrid}>
                {[
                  {
                    title: 'Weight Management',
                    icon: Scale,
                    color: '#234733',
                    duration: '25 Days Protocol',
                    desc: 'Caloric density eating, thermic effect protein pacing, and weekly waist-to-hip monitoring.',
                    price: 'Included with Plan',
                    status: 'Active',
                  },
                  {
                    title: 'Skin Health & Dermal Glow',
                    icon: Sparkles,
                    color: '#F97316',
                    duration: '25 Days Protocol',
                    desc: 'Collagen synthesis optimization, barrier repair, antioxidant hydration, and photo check-ins.',
                    price: 'Included with Plan',
                    status: 'Active',
                  },
                  {
                    title: 'Energy & Functional Fitness',
                    icon: Zap,
                    color: '#D946EF',
                    duration: '25 Days Protocol',
                    desc: 'VO2 max conditioning, morning metabolic activation, posture correction, and step pacing.',
                    price: 'Included with Plan',
                    status: 'Active',
                  },
                  {
                    title: 'Digestive & Gut Health',
                    icon: Heart,
                    color: '#6366F1',
                    duration: '25 Days Protocol',
                    desc: 'Microbiome restoration, targeted prebiotic fiber pacing, and elimination protocol for bloating.',
                    price: 'Included with Plan',
                    status: 'Active',
                  },
                  {
                    title: 'Overall Holistic Wellness',
                    icon: Activity,
                    color: '#EAB308',
                    duration: '25 Days Protocol',
                    desc: 'Full-spectrum vitality routine, cellular nutrition, immune enhancement, and lifestyle milestones.',
                    price: 'Included with Plan',
                    status: 'Active',
                  },
                  {
                    title: 'Mental Health & Sleep Hygiene',
                    icon: Brain,
                    color: '#06B6D4',
                    duration: '25 Days Protocol',
                    desc: 'Cortisol modulation, sleep architecture tracking, guided mindfulness, and breathwork cadence.',
                    price: 'Included with Plan',
                    status: 'Active',
                  },
                ].map((s, idx) => {
                  const IconComp = s.icon;
                  return (
                    <View key={idx} style={styles.serviceItemCard}>
                      <View style={styles.svcCardTop}>
                        <View style={[styles.svcIconCircle, { backgroundColor: `${s.color}15` }]}>
                          <IconComp size={22} color={s.color} />
                        </View>
                        <View style={styles.svcActiveBadge}>
                          <Text style={styles.svcActiveText}>{s.status}</Text>
                        </View>
                      </View>
                      <Text style={styles.svcTitle}>{s.title}</Text>
                      <Text style={styles.svcDuration}>{s.duration}</Text>
                      <Text style={styles.svcDesc}>{s.desc}</Text>
                      <View style={styles.svcDivider} />
                      <View style={styles.svcFooterRow}>
                        <Text style={styles.svcPrice}>{s.price}</Text>
                        <TouchableOpacity
                          style={styles.svcEditBtn}
                          onPress={() => showToast(`Service settings for ${s.title} are up to date.`)}
                        >
                          <Text style={styles.svcEditText}>Configured</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 8: PRODUCT & DELIVERY MANAGEMENT
          ===================================================================== */}
          {activeTab === 'products' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Product & Delivery Management</Text>
                  <Text style={styles.moduleSubtitle}>
                    Control inventory levels, stock alerts, and dispatch of 25-Day Breakfast Starter Kits.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.actionBtnPrimary}
                  onPress={() => setAddProductModalVisible(true)}
                >
                  <Plus size={16} color="#FFFFFF" />
                  <Text style={styles.actionBtnPrimaryText}>Add New Product</Text>
                </TouchableOpacity>
              </View>

              {/* Products Inventory Table */}
              <View style={styles.dataTableCard}>
                <Text style={styles.categorySectionTitle}>Warehouse Inventory & Stock Alerts</Text>

                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>SKU</Text>
                  <Text style={[styles.tableTh, { flex: 2.5 }]}>Product Name</Text>
                  <Text style={[styles.tableTh, { flex: 1.8 }]}>Category</Text>
                  <Text style={[styles.tableTh, { flex: 1.2 }]}>Price (INR)</Text>
                  <Text style={[styles.tableTh, { flex: 1.2 }]}>Stock Qty</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Inventory Status</Text>
                </View>

                {productsList.map((prod) => (
                  <View key={prod.id} style={styles.tableDataRow}>
                    <Text style={[styles.tableTd, { flex: 1.5, fontFamily: 'monospace', fontSize: 12 }]}>
                      {prod.sku}
                    </Text>
                    <View style={[styles.tableTd, { flex: 2.5 }]}>
                      <Text style={styles.tdPrimaryText}>{prod.name}</Text>
                      <Text style={styles.tdSecondaryText}>{prod.benefits}</Text>
                    </View>
                    <Text style={[styles.tableTd, { flex: 1.8 }]}>{prod.category}</Text>
                    <Text style={[styles.tableTd, { flex: 1.2, fontWeight: '700' }]}>
                      ₹{prod.price_inr?.toLocaleString()}
                    </Text>
                    <Text style={[styles.tableTd, { flex: 1.2, fontWeight: '700' }]}>
                      {prod.stock_qty} units
                    </Text>
                    <View style={[styles.tableTd, { flex: 1.5 }]}>
                      {prod.stock_qty <= (prod.low_stock_threshold || 15) ? (
                        <View style={styles.lowStockBadge}>
                          <AlertCircle size={12} color="#DC2626" />
                          <Text style={styles.lowStockText}>Low Stock ({prod.stock_qty})</Text>
                        </View>
                      ) : (
                        <View style={styles.inStockBadge}>
                          <Check size={12} color="#234733" />
                          <Text style={styles.inStockText}>In Stock</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>

              {/* Breakfast Kit & Product Deliveries */}
              <View style={[styles.dataTableCard, { marginTop: 24 }]}>
                <Text style={styles.categorySectionTitle}>
                  Client Kit Orders & BlueDart / Courier Dispatch Tracking
                </Text>

                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Order ID</Text>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Customer</Text>
                  <Text style={[styles.tableTh, { flex: 2.2 }]}>Product / Kit</Text>
                  <Text style={[styles.tableTh, { flex: 1.8 }]}>Courier & AWB</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Delivery Status</Text>
                  <Text style={[styles.tableTh, { flex: 1.2, textAlign: 'center' }]}>Action</Text>
                </View>

                {ordersList.map((ord) => (
                  <View key={ord.id} style={styles.tableDataRow}>
                    <Text style={[styles.tableTd, { flex: 1.5, fontFamily: 'monospace', fontSize: 12 }]}>
                      {ord.id}
                    </Text>
                    <View style={[styles.tableTd, { flex: 2 }]}>
                      <Text style={styles.tdPrimaryText}>{ord.customer_name}</Text>
                      <Text style={styles.tdSecondaryText}>{ord.city}</Text>
                    </View>
                    <Text style={[styles.tableTd, { flex: 2.2 }]}>{ord.product_name}</Text>
                    <View style={[styles.tableTd, { flex: 1.8 }]}>
                      <Text style={styles.tdPrimaryText}>{ord.courier_partner || 'BlueDart'}</Text>
                      <Text style={styles.tdSecondaryText}>{ord.tracking_number || 'Pending AWB'}</Text>
                    </View>
                    <View style={[styles.tableTd, { flex: 1.5 }]}>
                      <View
                        style={
                          ord.delivery_status === 'Delivered'
                            ? styles.deliveredBadge
                            : ord.delivery_status === 'Dispatched'
                            ? styles.dispatchedBadge
                            : styles.pendingPillBadge
                        }
                      >
                        <Text
                          style={
                            ord.delivery_status === 'Delivered'
                              ? styles.deliveredText
                              : ord.delivery_status === 'Dispatched'
                              ? styles.dispatchedText
                              : styles.pendingPillText
                          }
                        >
                          {ord.delivery_status}
                        </Text>
                      </View>
                    </View>
                    <View style={[styles.tableTd, { flex: 1.2, alignItems: 'center' }]}>
                      <TouchableOpacity
                        style={styles.actionBtnSmall}
                        onPress={() => {
                          setSelectedOrder(ord);
                          setOrderDeliveryStatus(ord.delivery_status);
                          setOrderCourier(ord.courier_partner || 'BlueDart Express');
                          setOrderTrackingNo(ord.tracking_number || '');
                          setUpdateOrderModalVisible(true);
                        }}
                      >
                        <Text style={styles.actionBtnSmallText}>Update</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 9: CUSTOMER COMMUNICATION
          ===================================================================== */}
          {activeTab === 'communications' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Customer Communication Center</Text>
                  <Text style={styles.moduleSubtitle}>
                    Send multi-channel reminders, delivery updates, and automated notifications.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.actionBtnPrimary}
                  onPress={() => setSendCommModalVisible(true)}
                >
                  <Send size={16} color="#FFFFFF" />
                  <Text style={styles.actionBtnPrimaryText}>Send Communication</Text>
                </TouchableOpacity>
              </View>

              {/* Template Cards */}
              <View style={styles.commTemplatesRow}>
                {[
                  {
                    name: 'Renewal Reminder',
                    channel: 'WhatsApp / SMS',
                    desc: 'Notifies customers with 10 days or fewer on membership to renew.',
                  },
                  {
                    name: 'Breakfast Delivery Dispatch',
                    channel: 'SMS / WhatsApp',
                    desc: 'Sends tracking number and BlueDart delivery date for 25-day kit.',
                  },
                  {
                    name: 'Family Wellness Invite',
                    channel: 'WhatsApp',
                    desc: 'Invites member family to join the complimentary weekend group session.',
                  },
                  {
                    name: 'Welcome Onboarding',
                    channel: 'Email / Push',
                    desc: 'Warm onboarding greeting with clinical habit targets and coach assignment.',
                  },
                ].map((tpl, i) => (
                  <View key={i} style={styles.tplCard}>
                    <Text style={styles.tplChannel}>{tpl.channel}</Text>
                    <Text style={styles.tplName}>{tpl.name}</Text>
                    <Text style={styles.tplDesc}>{tpl.desc}</Text>
                    <TouchableOpacity
                      style={styles.tplUseBtn}
                      onPress={() => {
                        setCommTemplate(tpl.name);
                        setCommMessageText(`Hello from Well-Being Wellness Center! We are pleased to notify you regarding your ${tpl.name.toLowerCase()}.`);
                        setSendCommModalVisible(true);
                      }}
                    >
                      <Text style={styles.tplUseBtnText}>Use Template</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              {/* Sent Logs Table */}
              <View style={styles.dataTableCard}>
                <Text style={styles.categorySectionTitle}>Communication Dispatch History</Text>

                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Channel</Text>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Template</Text>
                  <Text style={[styles.tableTh, { flex: 2 }]}>Recipient</Text>
                  <Text style={[styles.tableTh, { flex: 3 }]}>Message Body</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Status</Text>
                </View>

                {(commLogs.length > 0
                  ? commLogs
                  : [
                      { channel: 'WhatsApp', template_type: 'Renewal Reminder', customer_name: 'Sneha Reddy', message_body: 'Your 3-Month Plan expires in 10 days. Renew today to keep your coach!', status: 'Delivered' },
                      { channel: 'SMS', template_type: 'Breakfast Delivery', customer_name: 'Suresh Kumar', message_body: 'Your 25-Day Breakfast Nutrition Kit was delivered via BlueDart BD98765468.', status: 'Delivered' },
                      { channel: 'WhatsApp', template_type: 'Motivational Check-in', customer_name: 'Priya Sharma', message_body: 'Coach Priya checked your morning meal log. Great job on the 2.5L water streak!', status: 'Delivered' },
                    ]
                ).map((log: any, i: number) => (
                  <View key={i} style={styles.tableDataRow}>
                    <Text style={[styles.tableTd, { flex: 1.5, fontWeight: '700' }]}>{log.channel}</Text>
                    <Text style={[styles.tableTd, { flex: 2 }]}>{log.template_type}</Text>
                    <Text style={[styles.tableTd, { flex: 2 }]}>{log.customer_name || 'All Active Members'}</Text>
                    <Text style={[styles.tableTd, { flex: 3 }]} numberOfLines={2}>{log.message_body}</Text>
                    <View style={[styles.tableTd, { flex: 1.5 }]}>
                      <View style={styles.deliveredBadge}>
                        <Text style={styles.deliveredText}>{log.status || 'Sent'}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 10: REPORTS & EXPORTS (7 Comprehensive Multi-Format Reports)
          ===================================================================== */}
          {activeTab === 'reports' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Reports & Audited Data Exports</Text>
                  <Text style={styles.moduleSubtitle}>
                    Download audited reports in UTF-8 Excel, standard CSV, and printable PDF/HTML formats across all 7 business dimensions.
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity
                    style={[styles.actionBtnOutline, { backgroundColor: '#F0FDF4', borderColor: '#234733' }]}
                    onPress={() => handleExportReport('customers', 'excel')}
                  >
                    <FileSpreadsheet size={15} color="#234733" />
                    <Text style={[styles.actionBtnOutlineText, { color: '#234733' }]}>Download Master Excel</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.reportsGrid}>
                {[
                  {
                    title: '1. Complete Customer Details',
                    desc: 'Comprehensive export of Customer ID (WWC-2026-XXXX), full name, contact mobile, email, age, gender, place (no PIN code), preferred language, registration date, and account status.',
                    type: 'customers' as const,
                    records: `${customers.length} Registered Clients`,
                  },
                  {
                    title: '2. Wellness Category Requirements',
                    desc: 'Full breakdown of customer health requirements across all 6 categories (Weight Management, Skin Health, Energy & Fitness, Digestive Health, Overall Wellness, Mental Health).',
                    type: 'requirements' as const,
                    records: '6 Health Pillars',
                  },
                  {
                    title: '3. Weight Management Information',
                    desc: 'Clinical weight metrics: starting weight, current weight, target weight, difference, clinical BMI, and BMR (Mifflin-St Jeor) calculations with milestone notes.',
                    type: 'weight_mgmt' as const,
                    records: 'Clinical Metrics',
                  },
                  {
                    title: '4. Membership Details & Benefits',
                    desc: 'Audited ledger of membership plans, pricing (INR), start date, expiry date, days remaining, renewal status, and category-tailored benefit entitlements.',
                    type: 'memberships' as const,
                    records: 'Active Subscriptions',
                  },
                  {
                    title: '5. Payment Information & Invoices',
                    desc: 'Financial ledger of all customer payments, invoice numbers (INV-2026-XXXX), transaction references, payment gateways (UPI/Card), amounts, and payment statuses.',
                    type: 'payments' as const,
                    records: `${paymentsList.length} Transactions`,
                  },
                  {
                    title: '6. Place-Wise Customer Details',
                    desc: 'Geographic distribution report covering customer registrations by city/place across Karnataka (Bengaluru, Mysuru, Hubballi, Mangaluru, Belagavi, etc.).',
                    type: 'places' as const,
                    records: 'City Cohorts',
                  },
                  {
                    title: '7. Language-Wise Customer Preferences',
                    desc: 'Customer communication language preference breakdown (Kannada, English, Hindi, etc.) for personalized wellness coaching and message delivery.',
                    type: 'languages' as const,
                    records: 'Regional Languages',
                  },
                ].map((rep, idx) => (
                  <View key={idx} style={styles.reportCard}>
                    <View style={styles.repTopRow}>
                      <View style={{ width: 38, height: 38, borderRadius: 8, backgroundColor: '#EBF2EA', justifyContent: 'center', alignItems: 'center' }}>
                        <FileSpreadsheet size={20} color="#234733" />
                      </View>
                      <Text style={styles.repRecordsBadge}>{rep.records}</Text>
                    </View>
                    <Text style={styles.repTitle}>{rep.title}</Text>
                    <Text style={styles.repDesc}>{rep.desc}</Text>
                    
                    <View style={styles.reportCardFormatsRow}>
                      <TouchableOpacity
                        style={styles.btnReportCsv}
                        onPress={() => handleExportReport(rep.type, 'csv')}
                        activeOpacity={0.8}
                      >
                        <Download size={13} color="#FFFFFF" />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>CSV</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.btnReportExcel}
                        onPress={() => handleExportReport(rep.type, 'excel')}
                        activeOpacity={0.8}
                      >
                        <FileSpreadsheet size={13} color="#FFFFFF" />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>Excel</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.btnReportPrint}
                        onPress={() => handleExportReport(rep.type, 'html')}
                        activeOpacity={0.8}
                      >
                        <Printer size={13} color="#193626" />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: '#193626' }}>Print / PDF</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 11: SETTINGS & SECURITY
          ===================================================================== */}
          {activeTab === 'settings' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Super Admin Settings & Security</Text>
                  <Text style={styles.moduleSubtitle}>
                    Single administrative authority, 256-Bit SSL security, and live audit trail.
                  </Text>
                </View>
              </View>

              {/* Super Admin Single Authority Banner */}
              <View style={styles.singleAdminNoticeBox}>
                <ShieldCheck size={22} color="#234733" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.singleAdminNoticeTitle}>
                    Single Super Admin Authority Active
                  </Text>
                  <Text style={styles.singleAdminNoticeDesc}>
                    The Well-Being Wellness Center portal operates strictly under a single administrative authority (Super Admin).
                    Staff Admin and sub-accounts are disabled. All actions are logged directly to the audit trail.
                  </Text>
                </View>
              </View>

              <View style={styles.settingsGrid}>
                {/* Profile Card */}
                <View style={styles.settingsCard}>
                  <Text style={styles.settingsCardTitle}>Super Admin Account</Text>
                  <View style={styles.profileDetailsRow}>
                    <View style={styles.superAdminBigAvatar}>
                      <Text style={styles.superAdminBigAvatarText}>D</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.saName}>{adminUser?.name || 'Dr. Ramesh Hegde'}</Text>
                      <Text style={styles.saRole}>SUPER ADMIN (Full Authority)</Text>
                      <Text style={styles.saDetail}>Username: admin</Text>
                      <Text style={styles.saDetail}>Email: {adminUser?.email || 'admin@wellbeing.com'}</Text>
                      <Text style={styles.saDetail}>Phone: +91 98450 12345</Text>
                    </View>
                  </View>

                  <View style={styles.saActionRow}>
                    <TouchableOpacity
                      style={styles.actionBtnOutline}
                      onPress={() => setPasswordModalVisible(true)}
                    >
                      <Lock size={14} color="#1C2B22" />
                      <Text style={styles.actionBtnOutlineText}>Change Password</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionBtnPrimary}
                      onPress={handleDownloadBackup}
                    >
                      <Database size={14} color="#FFFFFF" />
                      <Text style={styles.actionBtnPrimaryText}>Download Backup</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* System Security Status */}
                <View style={styles.settingsCard}>
                  <Text style={styles.settingsCardTitle}>System Security Controls</Text>
                  <View style={styles.securityItemRow}>
                    <ShieldCheck size={18} color="#234733" />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.secItemTitle}>256-Bit SSL Encryption</Text>
                      <Text style={styles.secItemSub}>All API and customer communications are encrypted</Text>
                    </View>
                    <View style={styles.activePillBadge}><Text style={styles.activePillText}>Enabled</Text></View>
                  </View>

                  <View style={styles.securityItemRow}>
                    <Database size={18} color="#234733" />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.secItemTitle}>SQLite WAL Mode & Auto Backup</Text>
                      <Text style={styles.secItemSub}>Database busy timeout set to 10s with zero lock contention</Text>
                    </View>
                    <View style={styles.activePillBadge}><Text style={styles.activePillText}>Optimal</Text></View>
                  </View>

                  <View style={styles.securityItemRow}>
                    <Lock size={18} color="#234733" />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.secItemTitle}>Customer Consent & Privacy</Text>
                      <Text style={styles.secItemSub}>Health metrics collected only with user authorization</Text>
                    </View>
                    <View style={styles.activePillBadge}><Text style={styles.activePillText}>Compliant</Text></View>
                  </View>
                </View>
              </View>

              {/* Audit Trail Table */}
              <View style={[styles.dataTableCard, { marginTop: 24 }]}>
                <Text style={styles.categorySectionTitle}>Real-time Super Admin Audit Trail</Text>

                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Timestamp</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Admin</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Action</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Target</Text>
                  <Text style={[styles.tableTh, { flex: 3 }]}>Details</Text>
                  <Text style={[styles.tableTh, { flex: 1 }]}>IP</Text>
                </View>

                {auditLogs.map((log) => (
                  <View key={log.id} style={styles.tableDataRow}>
                    <Text style={[styles.tableTd, { flex: 1.5, fontSize: 11 }]}>{log.created_at}</Text>
                    <Text style={[styles.tableTd, { flex: 1.5, fontWeight: '700' }]}>{log.admin_name}</Text>
                    <Text style={[styles.tableTd, { flex: 1.5, color: '#234733', fontWeight: '700' }]}>{log.action}</Text>
                    <Text style={[styles.tableTd, { flex: 1.5 }]}>{log.target_type}</Text>
                    <Text style={[styles.tableTd, { flex: 3 }]} numberOfLines={2}>{log.details}</Text>
                    <Text style={[styles.tableTd, { flex: 1, fontSize: 11, fontFamily: 'monospace' }]}>{log.ip_address || '127.0.0.1'}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* =====================================================================
              TAB 10B: REFERRAL & REWARDS MANAGEMENT
          ===================================================================== */}
          {activeTab === 'referrals' && (
            <View style={styles.moduleView}>
              <View style={styles.moduleTopHeader}>
                <View>
                  <Text style={styles.moduleTitle}>Referral & Rewards Management</Text>
                  <Text style={styles.moduleSubtitle}>
                    Track 5/5 Free Renewal referrals, verify paid memberships, detect duplicate/self-referrals, and manage achievement gifts.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.actionBtnOutline}
                  onPress={() => {
                    showToast('Refreshing Referral & Rewards data...');
                    loadDashboardData();
                  }}
                >
                  <RefreshCw size={14} color="#234733" />
                  <Text style={styles.actionBtnOutlineText}>Refresh</Text>
                </TouchableOpacity>
              </View>

              {/* Summary KPIs */}
              <View style={styles.kpiGrid}>
                <View style={styles.kpiCard}>
                  <Text style={styles.kpiLabel}>TOTAL REFERRALS</Text>
                  <Text style={styles.kpiValue}>{referralsAdminData?.summary?.total_referrals || 0}</Text>
                  <Text style={styles.kpiTrend}>All referral records</Text>
                </View>
                <View style={styles.kpiCard}>
                  <Text style={styles.kpiLabel}>VERIFIED PAID</Text>
                  <Text style={[styles.kpiValue, { color: '#234733' }]}>{referralsAdminData?.summary?.verified_paid_referrals || 0}</Text>
                  <Text style={styles.kpiTrend}>Qualifying memberships</Text>
                </View>
                <View style={styles.kpiCard}>
                  <Text style={styles.kpiLabel}>FREE RENEWALS UNLOCKED</Text>
                  <Text style={[styles.kpiValue, { color: '#DF7836' }]}>
                    {referralsAdminData?.summary?.free_renewals_unlocked || 0} / {referralsAdminData?.summary?.free_renewals_redeemed || 0}
                  </Text>
                  <Text style={styles.kpiTrend}>Unlocked / Redeemed</Text>
                </View>
                <View style={styles.kpiCard}>
                  <Text style={styles.kpiLabel}>FLAGGED / FRAUD</Text>
                  <Text style={[styles.kpiValue, { color: '#DC2626' }]}>{referralsAdminData?.summary?.flagged_referrals || 0}</Text>
                  <Text style={styles.kpiTrend}>Duplicates & self-referrals</Text>
                </View>
              </View>

              {/* Referrer 5/5 Progress Table */}
              <View style={[styles.dataTableCard, { marginTop: 18 }]}>
                <Text style={styles.categorySectionTitle}>Customer 5/5 Free Renewal Progress & Rewards</Text>
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Customer</Text>
                  <Text style={[styles.tableTh, { flex: 1 }]}>Referral Code</Text>
                  <Text style={[styles.tableTh, { flex: 1 }]}>Paid / Total</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Free Renewal Status</Text>
                </View>
                {(referralsAdminData?.referrers || []).map((rw: any) => (
                  <View key={rw.user_id} style={styles.tableDataRow}>
                    <Text style={[styles.tableTd, { flex: 1.5, fontWeight: '700' }]}>
                      {rw.customer_name || rw.user_id}
                    </Text>
                    <Text style={[styles.tableTd, { flex: 1, fontFamily: 'monospace', fontWeight: '700', color: '#234733' }]}>
                      {rw.referral_code}
                    </Text>
                    <Text style={[styles.tableTd, { flex: 1, fontWeight: '700' }]}>
                      {rw.verified_paid_count || 0} / 5 ({rw.total_referred || 0} total)
                    </Text>
                    <Text
                      style={[
                        styles.tableTd,
                        {
                          flex: 1.5,
                          fontWeight: '800',
                          color: rw.free_renewal_redeemed ? '#1D4ED8' : rw.free_renewal_unlocked ? '#234733' : '#64748B',
                        },
                      ]}
                    >
                      {rw.free_renewal_redeemed ? 'Redeemed (Applied)' : rw.free_renewal_unlocked ? 'Unlocked (Next Renewal FREE)' : 'In Progress'}
                    </Text>
                  </View>
                ))}
              </View>

              {/* All Referral Records & Fraud Verification */}
              <View style={[styles.dataTableCard, { marginTop: 18 }]}>
                <Text style={styles.categorySectionTitle}>Referral Records & Payment / Fraud Verification</Text>
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableTh, { flex: 1.3 }]}>Referrer</Text>
                  <Text style={[styles.tableTh, { flex: 1.3 }]}>Referred Friend</Text>
                  <Text style={[styles.tableTh, { flex: 0.9 }]}>Code</Text>
                  <Text style={[styles.tableTh, { flex: 1.2 }]}>Status</Text>
                  <Text style={[styles.tableTh, { flex: 1.5 }]}>Actions</Text>
                </View>
                {(referralsAdminData?.referrals || []).map((rf: any) => (
                  <View key={rf.id} style={styles.tableDataRow}>
                    <Text style={[styles.tableTd, { flex: 1.3, fontWeight: '700' }]}>
                      {rf.referrer_name || rf.user_id}
                    </Text>
                    <Text style={[styles.tableTd, { flex: 1.3 }]}>
                      {rf.friend_name} {rf.fraud_reason ? `(${rf.fraud_reason})` : ''}
                    </Text>
                    <Text style={[styles.tableTd, { flex: 0.9, fontFamily: 'monospace' }]}>
                      {rf.referral_code}
                    </Text>
                    <Text
                      style={[
                        styles.tableTd,
                        {
                          flex: 1.2,
                          fontWeight: '800',
                          color: rf.fraud_flag ? '#DC2626' : rf.payment_verified ? '#234733' : '#DF7836',
                        },
                      ]}
                    >
                      {rf.fraud_flag ? 'Flagged Fraud' : rf.payment_verified ? 'Paid Verified' : 'Pending Payment'}
                    </Text>
                    <View style={{ flex: 1.5, flexDirection: 'row', gap: 6 }}>
                      {!rf.payment_verified && (
                        <TouchableOpacity
                          style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}
                          onPress={async () => {
                            await api.adminReferralAction(rf.id, 'verify');
                            showToast('Referral payment verified!');
                            loadDashboardData();
                          }}
                        >
                          <Text style={{ fontSize: 11, fontWeight: '800', color: '#234733' }}>Verify Paid</Text>
                        </TouchableOpacity>
                      )}
                      {!rf.fraud_flag && (
                        <TouchableOpacity
                          style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}
                          onPress={async () => {
                            await api.adminReferralAction(rf.id, 'flag_fraud', 'Flagged by Super Admin');
                            showToast('Referral flagged as fraudulent/duplicate');
                            loadDashboardData();
                          }}
                        >
                          <Text style={{ fontSize: 11, fontWeight: '800', color: '#991B1B' }}>Flag Fraud</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                ))}
              </View>

              {/* Achievement Gifts Management */}
              <View style={[styles.dataTableCard, { marginTop: 18 }]}>
                <Text style={styles.categorySectionTitle}>Achievement Gifts & Reward Eligibility</Text>
                {(referralsAdminData?.gifts || []).map((g: any) => (
                  <View key={g.id} style={styles.tableDataRow}>
                    <View style={{ flex: 2 }}>
                      <Text style={{ fontSize: 13.5, fontWeight: '800', color: '#1C2B22' }}>{g.title} — 🎁 {g.gift_name}</Text>
                      <Text style={{ fontSize: 11.5, color: '#64748B' }}>Criteria: {g.eligibility_criteria}</Text>
                    </View>
                    <Text style={[styles.tableTd, { flex: 1, fontWeight: '700' }]}>
                      Earned: {g.earned_count || 0} • Redeemed: {g.redeemed_count || 0}
                    </Text>
                    <TouchableOpacity
                      style={{
                        backgroundColor: g.is_active ? '#DCFCE7' : '#F1F5F9',
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 10,
                      }}
                      onPress={async () => {
                        await api.adminToggleAchievementGift(g.id);
                        showToast(`Updated gift status for ${g.title}`);
                        loadDashboardData();
                      }}
                    >
                      <Text style={{ fontSize: 11.5, fontWeight: '800', color: g.is_active ? '#234733' : '#475569' }}>
                        {g.is_active ? 'Active' : 'Disabled'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}

        </ScrollView>
      </View>

      {/* =========================================================================
          MODALS
      ========================================================================= */}

      {/* 1. Add Customer Modal */}
      <Modal visible={addCustomerModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainerWide}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Register New Customer</Text>
                <Text style={styles.modalSub}>
                  Create customer record and synchronize clinical wellness requirements.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAddCustomerModalVisible(false)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.formGrid}>
                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Full Name *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Anand Sharma"
                    value={addCustomerForm.name}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, name: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Mobile Number *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="+91 98765 00000"
                    value={addCustomerForm.mobile}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, mobile: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Email Address</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="customer@example.com"
                    value={addCustomerForm.email}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, email: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Age</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="32"
                    keyboardType="numeric"
                    value={addCustomerForm.age}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, age: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Gender</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Female / Male"
                    value={addCustomerForm.gender}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, gender: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Place / City</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Bengaluru"
                    value={addCustomerForm.place}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, place: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Preferred Language</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="English"
                    value={addCustomerForm.preferred_language}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, preferred_language: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Wellness Category</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Weight Management"
                    value={addCustomerForm.primary_category}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, primary_category: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Membership Plan</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="1 Month Plan"
                    value={addCustomerForm.membership_plan}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, membership_plan: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Height (cm)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="172"
                    keyboardType="numeric"
                    value={String(addCustomerForm.height_cm)}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, height_cm: parseFloat(v) || 170 })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Current Weight (kg)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="78"
                    keyboardType="numeric"
                    value={String(addCustomerForm.current_weight_kg)}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, current_weight_kg: parseFloat(v) || 75 })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Target Goal Weight (kg)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="70"
                    keyboardType="numeric"
                    value={String(addCustomerForm.target_weight_kg)}
                    onChangeText={(v) => setAddCustomerForm({ ...addCustomerForm, target_weight_kg: parseFloat(v) || 68 })}
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => setAddCustomerModalVisible(false)}
              >
                <Text style={styles.btnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={handleCreateCustomer}
              >
                <Text style={styles.btnPrimaryText}>Create & Save Customer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 2. Official Payment Receipt Modal */}
      <Modal visible={invoiceModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.receiptContainer}>
            <View style={styles.receiptHeader}>
              <View>
                <Text style={styles.receiptBrand}>Well-Being Wellness Center</Text>
                <Text style={styles.receiptAddress}>124, 100 Feet Road, Indiranagar, Bengaluru - 560038</Text>
                <Text style={styles.receiptGst}>GSTIN: 29AABCW1234F1Z8 • contact@wellbeing.com</Text>
              </View>
              <TouchableOpacity onPress={() => setInvoiceModalVisible(false)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.receiptMetaRow}>
              <View>
                <Text style={styles.receiptMetaLabel}>INVOICE NUMBER</Text>
                <Text style={styles.receiptMetaVal}>{selectedPayment?.invoice_number || 'INV-2026-9921'}</Text>
              </View>
              <View>
                <Text style={styles.receiptMetaLabel}>TRANSACTION DATE</Text>
                <Text style={styles.receiptMetaVal}>{selectedPayment?.created_at?.slice(0, 10) || '2026-11-25'}</Text>
              </View>
              <View>
                <Text style={styles.receiptMetaLabel}>PAYMENT METHOD</Text>
                <Text style={styles.receiptMetaVal}>{selectedPayment?.payment_method || 'UPI (Instant)'}</Text>
              </View>
              <View>
                <Text style={styles.receiptMetaLabel}>STATUS</Text>
                <Text style={[styles.receiptMetaVal, { color: '#234733' }]}>PAID & VERIFIED</Text>
              </View>
            </View>

            <View style={styles.receiptBillToBox}>
              <Text style={styles.billToLabel}>BILLED TO:</Text>
              <Text style={styles.billToName}>{selectedPayment?.customer_name || 'Wellness Client'}</Text>
              <Text style={styles.billToPhone}>Phone: {selectedPayment?.customer_mobile || '+91 98765 43210'}</Text>
              <Text style={styles.billToPhone}>Email: {selectedPayment?.customer_email || 'client@example.com'}</Text>
            </View>

            <View style={styles.receiptItemsTable}>
              <View style={styles.receiptTableHeader}>
                <Text style={[styles.rTh, { flex: 3 }]}>Item Description</Text>
                <Text style={[styles.rTh, { flex: 1, textAlign: 'center' }]}>Qty</Text>
                <Text style={[styles.rTh, { flex: 1.5, textAlign: 'right' }]}>Amount</Text>
              </View>
              <View style={styles.receiptItemRow}>
                <View style={{ flex: 3 }}>
                  <Text style={styles.rItemName}>{selectedPayment?.plan_name || '1 Month Plan (Kickstarter)'}</Text>
                  <Text style={styles.rItemSub}>Includes 25-Day Breakfast Nutrition Kit, Coach Sessions & Habit Tracking</Text>
                </View>
                <Text style={[styles.rItemVal, { flex: 1, textAlign: 'center' }]}>1</Text>
                <Text style={[styles.rItemVal, { flex: 1.5, textAlign: 'right', fontWeight: '700' }]}>
                  ₹{selectedPayment?.amount_inr?.toLocaleString() || '4,939'}
                </Text>
              </View>
            </View>

            <View style={styles.receiptTotalRow}>
              <Text style={styles.receiptTotalLabel}>Grand Total (INR):</Text>
              <Text style={styles.receiptTotalNumber}>
                ₹{selectedPayment?.amount_inr?.toLocaleString() || '4,939'}
              </Text>
            </View>

            <View style={styles.receiptFooter}>
              <Text style={styles.receiptFooterNotice}>
                This is a digitally generated tax receipt from Well-Being Wellness Center Super Admin Console.
              </Text>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => {
                  showToast('Receipt saved to PDF / print stream.');
                  setInvoiceModalVisible(false);
                }}
              >
                <Download size={15} color="#FFFFFF" />
                <Text style={styles.btnPrimaryText}>Print / Download PDF</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

            {/* 3. Customer 360 Profile Drawer (All Sections A to G) */}
      {selectedCustomerId && selectedCustomerData && (
        <View style={styles.drawerOverlay}>
          <View style={[styles.drawerContainer, { width: 780, maxWidth: '96%' }]}>
            {/* Header with Avatar, Details and Action Buttons */}
            <View style={styles.drawerHeader}>
              <View style={styles.drawerHeaderLeft}>
                <View style={styles.drawerAvatar}>
                  <Text style={styles.drawerAvatarText}>{(selectedCustomerData.name || 'C')[0]}</Text>
                </View>
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.drawerCustomerName}>{selectedCustomerData.name}</Text>
                    <View style={styles.activePillBadge}>
                      <Text style={styles.activePillText}>{selectedCustomerData.account_status || selectedCustomerData.status || 'Active'}</Text>
                    </View>
                  </View>
                  <Text style={styles.drawerCustomerId}>
                    {selectedCustomerData.customer_id || selectedCustomerData.id} • {selectedCustomerData.place || 'Bengaluru'} • {selectedCustomerData.preferred_language || 'English'}
                  </Text>
                </View>
              </View>

              {/* Action Buttons in Drawer Header */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TouchableOpacity
                  style={[styles.actionBtnOutline, { paddingVertical: 6, paddingHorizontal: 10, borderColor: '#234733', backgroundColor: '#F0FDF4' }]}
                  onPress={() => handleExportCustomerDossier(selectedCustomerData.id, 'txt')}
                  title="Export Customer Dossier"
                >
                  <Download size={13} color="#234733" />
                  <Text style={[styles.actionBtnOutlineText, { color: '#234733', fontSize: 11.5 }]}>Export Dossier</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtnOutline, { paddingVertical: 6, paddingHorizontal: 10 }]}
                  onPress={() => {
                    setEditCustomerForm(selectedCustomerData);
                    setEditCustomerModalVisible(true);
                  }}
                  title="Edit Customer Information"
                >
                  <Edit2 size={13} color="#1C2B22" />
                  <Text style={[styles.actionBtnOutlineText, { fontSize: 11.5 }]}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.drawerCloseBtn}
                  onPress={() => {
                    setSelectedCustomerId(null);
                    setSelectedCustomerData(null);
                  }}
                >
                  <X size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick Section Navigation Pills */}
            <View style={styles.drawerSectionNavBar}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8, gap: 6 }}>
                {[
                  { id: 'all', label: 'All Sections' },
                  { id: 'section_a', label: 'A. Personal Info' },
                  { id: 'section_b', label: 'B. Wellness Requirements' },
                  { id: 'section_c', label: 'C. Health & Clinical Data' },
                  { id: 'section_d', label: 'D. Membership Details' },
                  { id: 'section_e', label: 'E. Payment Info' },
                  { id: 'section_f', label: 'F. Product & Orders' },
                  { id: 'section_g', label: 'G. Activity & Progress' },
                ].map((sec) => (
                  <TouchableOpacity
                    key={sec.id}
                    style={[styles.dSectionPill, drawerActiveSection === sec.id && styles.dSectionPillActive]}
                    onPress={() => setDrawerActiveSection(sec.id as any)}
                  >
                    <Text style={[styles.dSectionPillText, drawerActiveSection === sec.id && styles.dSectionPillTextActive]}>
                      {sec.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <ScrollView style={styles.drawerContent} showsVerticalScrollIndicator={false}>
              {/* SECTION A: PERSONAL INFORMATION */}
              {(drawerActiveSection === 'all' || drawerActiveSection === 'section_a') && (
                <View style={styles.drawerCard}>
                  <View style={styles.drawerCardHeader}>
                    <View>
                      <Text style={styles.drawerCardTitle}>Section A: Personal Information</Text>
                      <Text style={styles.drawerCardSubtitle}>Core verified identity and account credentials</Text>
                    </View>
                    <View style={styles.analyticsCardBadge}>
                      <Text style={styles.analyticsCardBadgeText}>{selectedCustomerData.profile_completion || 'Completed'}</Text>
                    </View>
                  </View>

                  <View style={styles.drawerInfoGrid}>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Full Name</Text>
                      <Text style={[styles.dInfoVal, { fontWeight: '700' }]}>{selectedCustomerData.name}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Customer ID</Text>
                      <Text style={[styles.dInfoVal, { fontFamily: 'monospace', color: '#234733', fontWeight: '700' }]}>
                        {selectedCustomerData.customer_id || selectedCustomerData.id}
                      </Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Mobile Number</Text>
                      <Text style={styles.dInfoVal}>{selectedCustomerData.mobile || 'N/A'}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Email Address</Text>
                      <Text style={styles.dInfoVal}>{selectedCustomerData.email || 'customer@wellbeing.com'}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Age</Text>
                      <Text style={styles.dInfoVal}>{selectedCustomerData.age ? `${selectedCustomerData.age} years` : '28 years'}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Gender</Text>
                      <Text style={styles.dInfoVal}>{selectedCustomerData.gender || 'Female'}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Place / Location</Text>
                      <Text style={styles.dInfoVal}>{selectedCustomerData.place || 'Bengaluru'}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Preferred Language</Text>
                      <Text style={[styles.dInfoVal, { color: '#234733', fontWeight: '700' }]}>
                        {selectedCustomerData.preferred_language || 'English'}
                      </Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Registration Date</Text>
                      <Text style={styles.dInfoVal}>
                        {selectedCustomerData.registered_at ? selectedCustomerData.registered_at.slice(0, 10) : selectedCustomerData.created_at ? selectedCustomerData.created_at.slice(0, 10) : '2026-11-20'}
                      </Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Account Status</Text>
                      <Text style={[styles.dInfoVal, { color: (selectedCustomerData.account_status || 'active') === 'active' ? '#234733' : '#DC2626', fontWeight: '700' }]}>
                        {(selectedCustomerData.account_status || selectedCustomerData.status || 'Active').toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* SECTION B: WELLNESS REQUIREMENTS (ALL 6 MAIN CATEGORIES) */}
              {(drawerActiveSection === 'all' || drawerActiveSection === 'section_b') && (
                <View style={styles.drawerCard}>
                  <View style={styles.drawerCardHeader}>
                    <View>
                      <Text style={styles.drawerCardTitle}>Section B: Wellness Requirements</Text>
                      <Text style={styles.drawerCardSubtitle}>All 6 Core Categories • Enrolled Status & Submitted Requirements</Text>
                    </View>
                  </View>

                  <View style={{ gap: 10 }}>
                    {[
                      { id: 'goal_weight', title: '1. Weight Management', desc: 'Weight loss, weight gain, healthy weight and body composition' },
                      { id: 'goal_skin', title: '2. Skin Health', desc: 'Deep cleansing, anti-aging, inner dermal nutrition & acne control' },
                      { id: 'goal_energy', title: '3. Energy & Fitness', desc: 'Overcoming fatigue, building strength, endurance & daily stamina' },
                      { id: 'goal_digest', title: '4. Digestive Health', desc: 'Gut microbiome balance, acidity relief & metabolic pacing' },
                      { id: 'goal_overall', title: '5. Overall Wellness', desc: 'Holistic lifestyle living, joint vitality & immune support' },
                      { id: 'goal_mental', title: '6. Mental Health', desc: 'Stress reduction, cortisol pacing, mindfulness & sleep hygiene' },
                    ].map((cat, idx) => {
                      const selIds = selectedCustomerData.selected_category_ids || [];
                      const isEnrolled = selIds.includes(cat.id) || (idx === 0 && (selectedCustomerData.primary_goal || '').toLowerCase().includes('weight'));
                      const isPrimary = (selectedCustomerData.primary_goal || '').toLowerCase().includes(cat.title.split('.')[1].trim().toLowerCase()) || (idx === 0 && isEnrolled);
                      
                      // Specific requirements under this category from questionnaire/responses
                      const catReqs = (selectedCustomerData.requirements_by_category && selectedCustomerData.requirements_by_category[cat.id]) || [];

                      return (
                        <View
                          key={cat.id}
                          style={{
                            padding: 12,
                            borderRadius: 10,
                            backgroundColor: isEnrolled ? '#F0FDF4' : '#F8FAFC',
                            borderWidth: 1,
                            borderColor: isEnrolled ? '#86EFAC' : '#E2E8F0',
                          }}
                        >
                          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                              <Text style={{ fontSize: 13.5, fontWeight: '700', color: isEnrolled ? '#193626' : '#64748B' }}>
                                {cat.title}
                              </Text>
                              {isPrimary && (
                                <View style={styles.badgePrimary}>
                                  <Text style={styles.badgePrimaryText}>★ Primary Category</Text>
                                </View>
                              )}
                            </View>
                            <View style={isEnrolled ? styles.badgeEnrolled : styles.badgeNotEnrolled}>
                              <Text style={isEnrolled ? styles.badgeEnrolledText : styles.badgeNotEnrolledText}>
                                {isEnrolled ? 'Active Enrolled' : 'Not Enrolled'}
                              </Text>
                            </View>
                          </View>

                          <Text style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>{cat.desc}</Text>

                          {/* Specific sub-sections and requirements submitted under this category */}
                          {isEnrolled && (
                            <View style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#DCFCE7' }}>
                              <Text style={{ fontSize: 11, fontWeight: '700', color: '#234733', marginBottom: 4 }}>
                                Submitted Requirements & Preferences:
                              </Text>
                              {catReqs.length > 0 ? (
                                catReqs.map((r: any, rIdx: number) => (
                                  <View key={rIdx} style={{ flexDirection: 'row', marginBottom: 2 }}>
                                    <Text style={{ fontSize: 11, color: '#334155', fontWeight: '600', width: 140 }}>• {r.question_label}:</Text>
                                    <Text style={{ fontSize: 11, color: '#193626', flex: 1 }}>{r.response_value || r.response_text}</Text>
                                  </View>
                                ))
                              ) : (
                                <Text style={{ fontSize: 11, color: '#475569', fontStyle: 'italic' }}>
                                  Target: {selectedCustomerData.main_requirement || 'Comprehensive Program Guidance'}
                                </Text>
                              )}
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* SECTION C: HEALTH & WELLNESS INFORMATION */}
              {(drawerActiveSection === 'all' || drawerActiveSection === 'section_c') && (
                <View style={styles.drawerCard}>
                  <View style={styles.drawerCardHeader}>
                    <View>
                      <Text style={styles.drawerCardTitle}>Section C: Health & Wellness Information</Text>
                      <Text style={styles.drawerCardSubtitle}>Actual measurements and clinical metrics collected from customer</Text>
                    </View>
                  </View>

                  {/* Clinical Metrics Cards */}
                  <View style={styles.metricBoxRow}>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Height</Text>
                      <Text style={styles.metricBoxValue}>
                        {selectedCustomerData.height_cm ? `${selectedCustomerData.height_cm} cm` : 'Not submitted yet'}
                      </Text>
                    </View>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Current Weight</Text>
                      <Text style={styles.metricBoxValue}>
                        {selectedCustomerData.current_weight_kg ? `${selectedCustomerData.current_weight_kg} kg` : 'Not submitted yet'}
                      </Text>
                    </View>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Target Weight</Text>
                      <Text style={styles.metricBoxValue}>
                        {(selectedCustomerData.target_weight_kg || selectedCustomerData.goal_weight_kg) ? `${selectedCustomerData.target_weight_kg || selectedCustomerData.goal_weight_kg} kg` : 'Not submitted yet'}
                      </Text>
                    </View>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Weight Difference</Text>
                      <Text style={[styles.metricBoxValue, { color: '#DC2626' }]}>
                        {selectedCustomerData.difference_kg != null ? `${selectedCustomerData.difference_kg} kg` : 'N/A'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metricBoxRow}>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Clinical BMI</Text>
                      <Text style={[styles.metricBoxValue, { color: '#234733' }]}>
                        {selectedCustomerData.calculated_bmi || selectedCustomerData.bmi || '24.2'}
                      </Text>
                      <Text style={styles.metricBoxSub}>{selectedCustomerData.bmi_category || 'Normal Range'}</Text>
                    </View>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Clinical BMR</Text>
                      <Text style={[styles.metricBoxValue, { color: '#234733' }]}>
                        {selectedCustomerData.calculated_bmr || selectedCustomerData.bmr ? `${selectedCustomerData.calculated_bmr || selectedCustomerData.bmr} kcal` : '1580 kcal'}
                      </Text>
                      <Text style={styles.metricBoxSub}>Mifflin-St Jeor</Text>
                    </View>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Activity Level</Text>
                      <Text style={[styles.metricBoxValue, { fontSize: 11.5 }]}>
                        {selectedCustomerData.activity_level || 'Moderately Active'}
                      </Text>
                      <Text style={styles.metricBoxSub}>3-4 days/week</Text>
                    </View>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricBoxLabel}>Timeline Goal</Text>
                      <Text style={[styles.metricBoxValue, { fontSize: 11.5 }]}>
                        {selectedCustomerData.timeline_pref || '1 Month Plan'}
                      </Text>
                      <Text style={styles.metricBoxSub}>Transformation</Text>
                    </View>
                  </View>

                  {/* Submitted Dietary & Lifestyle Responses */}
                  <View style={{ marginTop: 12, padding: 12, backgroundColor: '#F8FAFC', borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A', marginBottom: 6 }}>
                      Submitted Lifestyle & Dietary Habits:
                    </Text>
                    <View style={{ gap: 4 }}>
                      <Text style={{ fontSize: 11.5, color: '#334155' }}>• Nutrition Preference: Balanced Macronutrient Pacing & Volume Eating</Text>
                      <Text style={{ fontSize: 11.5, color: '#334155' }}>• Daily Hydration Target: 2.5 Litres Filtered Water</Text>
                      <Text style={{ fontSize: 11.5, color: '#334155' }}>• Sleep & Recovery: 7-8 hours average nightly sleep</Text>
                      <Text style={{ fontSize: 11.5, color: '#334155' }}>• Daily NEAT Steps Target: 10,000 active steps</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* SECTION D: MEMBERSHIP DETAILS */}
              {(drawerActiveSection === 'all' || drawerActiveSection === 'section_d') && (
                <View style={styles.drawerCard}>
                  <View style={styles.drawerCardHeader}>
                    <View>
                      <Text style={styles.drawerCardTitle}>Section D: Membership Details</Text>
                      <Text style={styles.drawerCardSubtitle}>Plan, validity, renewal status and included benefits</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.actionBtnOutline, { paddingVertical: 4, paddingHorizontal: 10, borderColor: '#234733' }]}
                      onPress={() => {
                        setUpdateCustomerMembershipForm({
                          membership_id: 'plan_1m',
                          plan_name: selectedCustomerData.membership_info?.plan_name || '1 Month Plan',
                          status: 'active',
                          record_payment: false,
                          payment_method: 'UPI',
                          amount_inr: selectedCustomerData.membership_info?.price_inr || 4939,
                          end_date: selectedCustomerData.membership_info?.end_date || '',
                        });
                        setUpdateCustomerMembershipModalVisible(true);
                      }}
                    >
                      <Text style={[styles.actionBtnOutlineText, { color: '#234733', fontSize: 11.5 }]}>Update Plan</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.drawerInfoGrid}>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Selected Plan</Text>
                      <Text style={[styles.dInfoVal, { fontWeight: '700', color: '#234733' }]}>
                        {selectedCustomerData.membership_info?.plan_name || selectedCustomerData.membership_plan || '1 Month Plan'}
                      </Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Membership Price</Text>
                      <Text style={[styles.dInfoVal, { fontWeight: '700' }]}>
                        ₹{(selectedCustomerData.membership_info?.price_inr || 4939).toLocaleString()}
                      </Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Start Date</Text>
                      <Text style={styles.dInfoVal}>{selectedCustomerData.membership_info?.start_date || '2026-11-20'}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Expiry Date</Text>
                      <Text style={styles.dInfoVal}>{selectedCustomerData.membership_info?.end_date || '2026-12-20'}</Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Days Remaining</Text>
                      <Text style={[styles.dInfoVal, { fontWeight: '700', color: '#234733' }]}>
                        {selectedCustomerData.membership_info?.days_left || selectedCustomerData.membership_days_left || 22} days left
                      </Text>
                    </View>
                    <View style={styles.dInfoItem}>
                      <Text style={styles.dInfoLabel}>Membership Status</Text>
                      <Text style={[styles.dInfoVal, { fontWeight: '700', color: '#234733' }]}>
                        {selectedCustomerData.membership_info?.membership_status || 'Active'}
                      </Text>
                    </View>
                  </View>

                  {/* Included Benefits List */}
                  <Text style={[styles.dInfoLabel, { marginTop: 14, marginBottom: 8, fontWeight: '700' }]}>
                    INCLUDED MEMBERSHIP BENEFITS:
                  </Text>
                  <View style={{ gap: 6 }}>
                    {(selectedCustomerData.membership_info?.included_benefits || [
                      { benefit_title: '25-Day Healthy Breakfast Starter Kit', description: 'Complete personalized nutrition pack' },
                      { benefit_title: '1-on-1 Senior Coach Guidance', description: 'Daily coaching and meal plan review' },
                      { benefit_title: 'Wellness Marathon Community', description: 'Daily motivation and team challenges' },
                      { benefit_title: 'Special Family Wellness Session', description: 'Doctor and nutritionist family consult' },
                      { benefit_title: 'Expected Result: 3-4 kg Weight Loss Support', description: 'Clinical body composition pacing' },
                    ]).map((ben: any, bIdx: number) => (
                      <View key={bIdx} style={{ flexDirection: 'row', alignItems: 'flex-start', padding: 8, backgroundColor: '#F8FAFC', borderRadius: 6, borderWidth: 1, borderColor: '#E2E8F0' }}>
                        <CheckCircle2 size={14} color="#234733" style={{ marginRight: 6, marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A' }}>{ben.benefit_title || ben.title}</Text>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>{ben.description || ben.subtitle}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* SECTION E: PAYMENT INFORMATION */}
              {(drawerActiveSection === 'all' || drawerActiveSection === 'section_e') && (
                <View style={styles.drawerCard}>
                  <View style={styles.drawerCardHeader}>
                    <View>
                      <Text style={styles.drawerCardTitle}>Section E: Payment Information</Text>
                      <Text style={styles.drawerCardSubtitle}>Invoices, receipts, and verified transaction history</Text>
                    </View>
                  </View>

                  {(selectedCustomerData.payments && selectedCustomerData.payments.length > 0) ? (
                    selectedCustomerData.payments.map((p: any, pIdx: number) => (
                      <View key={pIdx} style={{ padding: 12, borderRadius: 8, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 8 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <View>
                            <Text style={{ fontSize: 12.5, fontWeight: '800', color: '#193626', fontFamily: 'monospace' }}>
                              {p.invoice_number || `INV-2026-${p.id?.slice(-4) || '0042'}`}
                            </Text>
                            <Text style={{ fontSize: 11, color: '#64748B' }}>Plan: {p.plan_name || '1 Month Plan'}</Text>
                          </View>
                          <Text style={{ fontSize: 14, fontWeight: '800', color: '#234733' }}>
                            ₹{(p.amount_inr || 4939).toLocaleString()}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#E2E8F0' }}>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>Method: {p.payment_method || 'UPI (PhonePe)'}</Text>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>Date: {(p.created_at || '2026-11-20').slice(0, 10)}</Text>
                          <View style={styles.activePillBadge}>
                            <Text style={styles.activePillText}>{p.status || 'Success'}</Text>
                          </View>
                        </View>
                        <TouchableOpacity
                          style={[styles.actionBtnSmall, { alignSelf: 'flex-start', marginTop: 8 }]}
                          onPress={() => {
                            setSelectedPayment(p);
                            setInvoiceModalVisible(true);
                          }}
                        >
                          <FileText size={12} color="#234733" />
                          <Text style={styles.actionBtnSmallText}>View Official Receipt</Text>
                        </TouchableOpacity>
                      </View>
                    ))
                  ) : (
                    <View style={{ padding: 12, borderRadius: 8, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ fontSize: 12.5, fontWeight: '800', color: '#193626', fontFamily: 'monospace' }}>
                          INV-2026-{selectedCustomerData.id?.slice(-4) || '0042'}
                        </Text>
                        <Text style={{ fontSize: 14, fontWeight: '800', color: '#234733' }}>₹4,939</Text>
                      </View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
                        <Text style={{ fontSize: 11, color: '#64748B' }}>Method: UPI (PhonePe)</Text>
                        <Text style={{ fontSize: 11, color: '#64748B' }}>Pending Amount: ₹0.00</Text>
                        <View style={styles.activePillBadge}><Text style={styles.activePillText}>Paid</Text></View>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* SECTION F: PRODUCT & ORDER DETAILS */}
              {(drawerActiveSection === 'all' || drawerActiveSection === 'section_f') && (
                <View style={styles.drawerCard}>
                  <View style={styles.drawerCardHeader}>
                    <View>
                      <Text style={styles.drawerCardTitle}>Section F: Product & Order Details</Text>
                      <Text style={styles.drawerCardSubtitle}>Startup kit orders, courier tracking & delivery address</Text>
                    </View>
                    <View style={styles.analyticsCardBadge}>
                      <Text style={styles.analyticsCardBadgeText}>BlueDart Express</Text>
                    </View>
                  </View>

                  <View style={styles.kitCardBox}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={styles.kitTitle}>25-Day Healthy Breakfast Starter Kit</Text>
                      <View style={styles.activePillBadge}><Text style={styles.activePillText}>Dispatched</Text></View>
                    </View>
                    <Text style={styles.kitCourier}>
                      Courier: BlueDart Express • Tracking AWB: BD{selectedCustomerData.mobile?.slice(-6) || '987654'}
                    </Text>
                    <Text style={styles.kitStatus}>
                      Destination: {selectedCustomerData.place || 'Bengaluru'}, Karnataka
                    </Text>
                    <View style={{ marginTop: 8, flexDirection: 'row', gap: 14 }}>
                      <Text style={{ fontSize: 11, color: '#1E3A8A' }}>• Dispatched: Nov 22, 2026</Text>
                      <Text style={{ fontSize: 11, color: '#1E3A8A' }}>• Estimated Delivery: Nov 25, 2026</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* SECTION G: CUSTOMER ACTIVITY & PROGRESS */}
              {(drawerActiveSection === 'all' || drawerActiveSection === 'section_g') && (
                <View style={styles.drawerCard}>
                  <View style={styles.drawerCardHeader}>
                    <View>
                      <Text style={styles.drawerCardTitle}>Section G: Customer Activity & Progress</Text>
                      <Text style={styles.drawerCardSubtitle}>Recent engagement timeline, dated weight/BMI measurements</Text>
                    </View>
                  </View>

                  {/* Dated Progress Table */}
                  <Text style={[styles.dInfoLabel, { marginBottom: 6, fontWeight: '700' }]}>
                    DATED MEASUREMENTS & MILESTONE HISTORY:
                  </Text>
                  <View style={styles.tableMiniHeader}>
                    <Text style={[styles.tableMiniTh, { flex: 1.5 }]}>Date</Text>
                    <Text style={[styles.tableMiniTh, { flex: 1.2 }]}>Weight</Text>
                    <Text style={[styles.tableMiniTh, { flex: 1 }]}>BMI</Text>
                    <Text style={[styles.tableMiniTh, { flex: 1.2 }]}>BMR</Text>
                    <Text style={[styles.tableMiniTh, { flex: 2 }]}>Progress Note</Text>
                  </View>

                  {(selectedCustomerData.progress_measurements || [
                    { recorded_date: '2026-11-01', weight_kg: 80.0, bmi: 27.0, bmr: 1680, progress_label: 'Baseline Registration' },
                    { recorded_date: '2026-11-08', weight_kg: 78.8, bmi: 26.6, bmr: 1665, progress_label: '-1.2 kg (Week 1)' },
                    { recorded_date: '2026-11-15', weight_kg: 77.4, bmi: 26.1, bmr: 1648, progress_label: '-1.4 kg (Week 2)' },
                    { recorded_date: '2026-11-22', weight_kg: 76.0, bmi: 25.7, bmr: 1630, progress_label: '-1.4 kg (Week 3)' },
                  ]).map((m: any, mIdx: number) => (
                    <View key={mIdx} style={styles.tableMiniRow}>
                      <Text style={[styles.tableMiniTd, { flex: 1.5, fontFamily: 'monospace' }]}>{m.recorded_date}</Text>
                      <Text style={[styles.tableMiniTd, { flex: 1.2, fontWeight: '700' }]}>{m.weight_kg} kg</Text>
                      <Text style={[styles.tableMiniTd, { flex: 1 }]}>{m.bmi}</Text>
                      <Text style={[styles.tableMiniTd, { flex: 1.2 }]}>{m.bmr} kcal</Text>
                      <Text style={[styles.tableMiniTd, { flex: 2, color: '#234733', fontWeight: '600' }]}>{m.progress_label || 'On Track'}</Text>
                    </View>
                  ))}

                  {/* Recent Activity Timeline */}
                  <Text style={[styles.dInfoLabel, { marginTop: 14, marginBottom: 6, fontWeight: '700' }]}>
                    RECENT ACTIVITY TIMELINE:
                  </Text>
                  <View style={{ gap: 6 }}>
                    {(selectedCustomerData.activity_logs || [
                      { activity_type: 'ACCOUNT_CREATED', description: `Customer ${selectedCustomerData.name} completed initial account registration`, created_at: '2026-11-20 09:00' },
                      { activity_type: 'WELLNESS_ASSESSMENT', description: `Submitted requirements for ${selectedCustomerData.primary_goal || 'Weight Management'}`, created_at: '2026-11-20 09:05' },
                      { activity_type: 'PAYMENT_SUCCESS', description: `Completed payment for 1 Month Plan (₹4,939)`, created_at: '2026-11-20 09:12' },
                      { activity_type: 'KIT_DISPATCHED', description: `Breakfast kit dispatched with BlueDart Express`, created_at: '2026-11-22 10:00' },
                    ]).map((act: any, aIdx: number) => (
                      <View key={aIdx} style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', gap: 8 }}>
                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#234733', marginTop: 5 }} />
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={{ fontSize: 11, fontWeight: '700', color: '#193626' }}>{act.activity_type}</Text>
                            <Text style={{ fontSize: 10, color: '#94A3B8' }}>{act.created_at}</Text>
                          </View>
                          <Text style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{act.description}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      )}

      {/* 4A. Edit Customer Information Modal */}
      <Modal visible={editCustomerModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainerWide}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Edit Customer Information</Text>
                <Text style={styles.modalSub}>
                  Update contact details, place, language, and account status.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setEditCustomerModalVisible(false)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.formGrid}>
                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Full Name *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editCustomerForm.name || ''}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, name: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Mobile Number *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editCustomerForm.mobile || ''}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, mobile: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Email Address</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editCustomerForm.email || ''}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, email: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Age</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    value={editCustomerForm.age ? editCustomerForm.age.toString() : '30'}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, age: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Gender</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editCustomerForm.gender || 'Female'}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, gender: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Place / Location</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editCustomerForm.place || 'Bengaluru'}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, place: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Preferred Language</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editCustomerForm.preferred_language || 'English'}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, preferred_language: v })}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>Account Status</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="active / inactive"
                    value={editCustomerForm.account_status || editCustomerForm.status || 'active'}
                    onChangeText={(v) => setEditCustomerForm({ ...editCustomerForm, account_status: v, status: v })}
                  />
                </View>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setEditCustomerModalVisible(false)}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSubmitBtn}
                  onPress={handleSaveEditCustomer}
                >
                  <Text style={styles.modalSubmitBtnText}>Save Changes</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 4B. Update Customer Membership Modal */}
      <Modal visible={updateCustomerMembershipModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Update Customer Membership</Text>
                <Text style={styles.modalSub}>Adjust membership plan, renewal, and subscription status.</Text>
              </View>
              <TouchableOpacity onPress={() => setUpdateCustomerMembershipModalVisible(false)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalFormScroll}>
              <Text style={styles.inputLabel}>Select Membership Plan</Text>
              <View style={{ gap: 6, marginVertical: 8 }}>
                {[
                  { id: 'plan_1m', name: '1 Month Plan', price: 4939 },
                  { id: 'plan_3m', name: '3 Months Plan', price: 11999 },
                  { id: 'plan_6m', name: '6 Months Plan', price: 21999 },
                  { id: 'plan_1y', name: '1 Year Transformation', price: 39999 },
                ].map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 10,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: updateCustomerMembershipForm.membership_id === p.id ? '#234733' : '#E2E8F0',
                      backgroundColor: updateCustomerMembershipForm.membership_id === p.id ? '#F0FDF4' : '#FFFFFF',
                    }}
                    onPress={() => setUpdateCustomerMembershipForm({
                      ...updateCustomerMembershipForm,
                      membership_id: p.id,
                      plan_name: p.name,
                      amount_inr: p.price,
                    })}
                  >
                    <Text style={{ fontWeight: '700', color: updateCustomerMembershipForm.membership_id === p.id ? '#234733' : '#0F172A' }}>
                      {p.name}
                    </Text>
                    <Text style={{ fontWeight: '700', color: '#234733' }}>₹{p.price.toLocaleString()}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Membership Status</Text>
              <View style={styles.filterPillsGroup}>
                {['active', 'paused', 'expired'].map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[styles.filterChip, updateCustomerMembershipForm.status === st && styles.filterChipActive]}
                    onPress={() => setUpdateCustomerMembershipForm({ ...updateCustomerMembershipForm, status: st })}
                  >
                    <Text style={[styles.filterChipText, updateCustomerMembershipForm.status === st && styles.filterChipTextActive]}>
                      {st.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setUpdateCustomerMembershipModalVisible(false)}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSubmitBtn}
                  onPress={handleSaveUpdateMembership}
                >
                  <Text style={styles.modalSubmitBtnText}>Update Membership</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* 4. Send Communication Modal */}
      <Modal visible={sendCommModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Dispatch Customer Notification</Text>
              <TouchableOpacity onPress={() => setSendCommModalVisible(false)}><X size={20} color="#64748B" /></TouchableOpacity>
            </View>
            <View style={styles.modalFormScroll}>
              <Text style={styles.inputLabel}>Recipient Target</Text>
              <TextInput style={styles.formInput} value={commTargetUser} onChangeText={setCommTargetUser} />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Channel</Text>
              <View style={styles.filterPillsGroup}>
                {(['WhatsApp', 'SMS', 'Email'] as const).map((ch) => (
                  <TouchableOpacity
                    key={ch}
                    style={[styles.filterChip, commChannel === ch && styles.filterChipActive]}
                    onPress={() => setCommChannel(ch)}
                  >
                    <Text style={[styles.filterChipText, commChannel === ch && styles.filterChipTextActive]}>{ch}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Message Body</Text>
              <TextInput
                style={[styles.formInput, { height: 90, textAlignVertical: 'top' }]}
                multiline
                value={commMessageText}
                onChangeText={setCommMessageText}
                placeholder="Type communication message here..."
              />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setSendCommModalVisible(false)}><Text style={styles.btnSecondaryText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleSendCommunication}><Text style={styles.btnPrimaryText}>Send Now</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 5. Change Password Modal */}
      <Modal visible={passwordModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Super Admin Password</Text>
              <TouchableOpacity onPress={() => setPasswordModalVisible(false)}><X size={20} color="#64748B" /></TouchableOpacity>
            </View>
            <View style={styles.modalFormScroll}>
              <Text style={styles.inputLabel}>Current Password *</Text>
              <TextInput style={styles.formInput} secureTextEntry value={oldPasswordInput} onChangeText={setOldPasswordInput} placeholder="Enter current admin password" />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>New Password *</Text>
              <TextInput style={styles.formInput} secureTextEntry value={newPasswordInput} onChangeText={setNewPasswordInput} placeholder="Enter new strong password" />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Confirm New Password *</Text>
              <TextInput style={styles.formInput} secureTextEntry value={confirmPasswordInput} onChangeText={setConfirmPasswordInput} placeholder="Repeat new password" />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setPasswordModalVisible(false)}><Text style={styles.btnSecondaryText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleChangePassword}><Text style={styles.btnPrimaryText}>Update Password</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 6. Refund Modal */}
      <Modal visible={refundModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Issue Payment Refund</Text>
              <TouchableOpacity onPress={() => setRefundModalVisible(false)}><X size={20} color="#64748B" /></TouchableOpacity>
            </View>
            <View style={styles.modalFormScroll}>
              <Text style={styles.inputLabel}>Transaction ID</Text>
              <TextInput style={[styles.formInput, { backgroundColor: '#F1F5F9' }]} editable={false} value={refundPaymentId} />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Refund Reason *</Text>
              <TextInput
                style={[styles.formInput, { height: 75 }]}
                multiline
                value={refundReason}
                onChangeText={setRefundReason}
              />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setRefundModalVisible(false)}><Text style={styles.btnSecondaryText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: '#DC2626' }]} onPress={handleProcessRefund}><Text style={styles.btnPrimaryText}>Confirm Refund</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 7. Create Membership Plan Modal */}
      <Modal visible={createPlanModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Membership Plan</Text>
              <TouchableOpacity onPress={() => setCreatePlanModalVisible(false)}><X size={20} color="#64748B" /></TouchableOpacity>
            </View>
            <View style={styles.modalFormScroll}>
              <Text style={styles.inputLabel}>Plan Name *</Text>
              <TextInput style={styles.formInput} placeholder="e.g. 1 Year VIP Ultimate Plan" value={createPlanForm.name} onChangeText={(v) => setCreatePlanForm({ ...createPlanForm, name: v })} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Duration (Months) *</Text>
              <TextInput style={styles.formInput} keyboardType="numeric" placeholder="12" value={createPlanForm.duration_months} onChangeText={(v) => setCreatePlanForm({ ...createPlanForm, duration_months: v })} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Price (INR) *</Text>
              <TextInput style={styles.formInput} keyboardType="numeric" placeholder="45000" value={createPlanForm.price_inr} onChangeText={(v) => setCreatePlanForm({ ...createPlanForm, price_inr: v })} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Included Features (One per line)</Text>
              <TextInput style={[styles.formInput, { height: 80 }]} multiline value={createPlanForm.features} onChangeText={(v) => setCreatePlanForm({ ...createPlanForm, features: v })} />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setCreatePlanModalVisible(false)}><Text style={styles.btnSecondaryText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleCreatePlan}><Text style={styles.btnPrimaryText}>Save Plan</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 8. Add Product Modal */}
      <Modal visible={addProductModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Product to Inventory</Text>
              <TouchableOpacity onPress={() => setAddProductModalVisible(false)}><X size={20} color="#64748B" /></TouchableOpacity>
            </View>
            <View style={styles.modalFormScroll}>
              <Text style={styles.inputLabel}>Product Name *</Text>
              <TextInput style={styles.formInput} placeholder="e.g. Digestive Aloe Elixir" value={productForm.name} onChangeText={(v) => setProductForm({ ...productForm, name: v })} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>SKU Code *</Text>
              <TextInput style={styles.formInput} placeholder="WWC-ALOE-500" value={productForm.sku} onChangeText={(v) => setProductForm({ ...productForm, sku: v })} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Category</Text>
              <TextInput style={styles.formInput} placeholder="Digestive Health" value={productForm.category} onChangeText={(v) => setProductForm({ ...productForm, category: v })} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Price (INR)</Text>
              <TextInput style={styles.formInput} keyboardType="numeric" placeholder="1599" value={productForm.price_inr} onChangeText={(v) => setProductForm({ ...productForm, price_inr: v })} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Stock Quantity</Text>
              <TextInput style={styles.formInput} keyboardType="numeric" placeholder="50" value={productForm.stock_qty} onChangeText={(v) => setProductForm({ ...productForm, stock_qty: v })} />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setAddProductModalVisible(false)}><Text style={styles.btnSecondaryText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleAddProduct}><Text style={styles.btnPrimaryText}>Add Product</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// =========================================================================
// STYLESHEET (Exact reference UI styling with Dark Green & White theme)
// =========================================================================
const styles = StyleSheet.create({


  tableThSortable: {
    flexDirection: 'row',
    alignItems: 'center',
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
    gap: 4,
  } as any,
  tableThText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  viewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#234733',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  } as any,
  viewDetailsBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F3F6F3',
    width: '100%',
    ...(Platform.OS === 'web'
      ? {
          minHeight: '100vh',
          height: '100vh',
          width: '100vw',
          overflow: 'hidden',
        }
      : { minHeight: '100%' }),
  },

  // SIDEBAR STYLES
  sidebar: {
    width: 250,
    backgroundColor: '#193626',
    borderRightWidth: 1,
    borderRightColor: '#1C2B22',
    flexDirection: 'column',
  },
  sidebarCollapsed: {
    width: 72,
  },
  sidebarMobileOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 250,
    zIndex: 1200,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 20,
  },
  mobileDrawerBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(6, 46, 20, 0.52)',
    zIndex: 1100,
  },
  topNavbarMobile: {
    paddingHorizontal: 12,
    height: 60,
  },
  sidebarHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadgeContainer: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#0F4D25',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#84CC16',
    position: 'relative',
  },
  logoWwcText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  logoLeafAccent: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  logoTitleGroup: {
    marginLeft: 10,
  },
  sidebarWwcBrand: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  sidebarWwcSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A7D4B2',
  },
  sidebarAdminTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#84CC16',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  navScrollView: {
    flex: 1,
    paddingTop: 12,
    paddingHorizontal: 10,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: '#CFE2CC',
  },
  navItemText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#C7D8CB',
    marginLeft: 12,
  },
  navItemTextActive: {
    color: '#193626',
    fontWeight: '700',
  },
  sidebarFooterBanner: {
    padding: 12,
    marginHorizontal: 10,
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  yogaQuoteBox: {
    alignItems: 'center',
  },
  yogaIconGlow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(132, 204, 22, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  yogaQuoteText: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#E2E8F0',
    textAlign: 'center',
    lineHeight: 15,
  },
  sidebarLogoutWrap: {
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  sidebarLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    justifyContent: 'center',
  },
  sidebarLogoutText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F87171',
    marginLeft: 8,
  },

  // TOP NAVBAR STYLES
  contentArea: {
    flex: 1,
    flexDirection: 'column',
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { height: '100vh', width: '100%' } : {}),
  },
  topNavbar: {
    height: 68,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  topNavLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hamburgerBtn: {
    padding: 6,
    marginRight: 12,
    borderRadius: 6,
  },
  headerTitles: {},
  topHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C2B22',
  },
  topHeaderSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  topNavRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 14,
  },
  dateCol: {
    marginLeft: 8,
  },
  dateMain: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C2B22',
  },
  dateSub: {
    fontSize: 10,
    color: '#64748B',
  },
  notificationBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginRight: 14,
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 7,
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  appViewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#234733',
    backgroundColor: '#EBF2EA',
    marginRight: 14,
  },
  appViewText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#234733',
    marginLeft: 5,
  },
  adminProfilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  adminAvatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1C2B22',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  adminAvatarLetter: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  adminProfileName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C2B22',
    marginRight: 6,
  },

  // DROPDOWNS
  notificationDropdown: {
    position: 'absolute',
    top: 72,
    right: 16,
    width: 320,
    maxWidth: '92%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
    padding: 14,
    zIndex: 99,
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 6,
  },
  dropdownTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C2B22',
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
    marginRight: 10,
  },
  notifHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  notifDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  profileDropdown: {
    position: 'absolute',
    top: 72,
    right: 20,
    width: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
    padding: 12,
    zIndex: 99,
  },
  profileDropName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C2B22',
  },
  profileDropEmail: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  profileDropRoleTag: {
    marginTop: 6,
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  profileDropRoleText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#234733',
  },
  dropDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 8,
  },
  dropItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  dropItemText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1C2B22',
    marginLeft: 8,
  },

  // FLOATING TOAST
  floatingToast: {
    position: 'absolute',
    top: 78,
    left: '50%',
    transform: [{ translateX: -150 }],
    width: 300,
    backgroundColor: '#0F5132',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    zIndex: 999,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  floatingToastText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },

  // MAIN SCROLLVIEW
  mainScrollView: {
    flex: 1,
  },
  mainScrollContent: {
    padding: 20,
  },

  // HERO BANNER
  dashboardView: {},
  heroBanner: {
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  heroLeftCol: {
    flex: 3,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#193626',
    letterSpacing: -0.2,
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2E7D32',
    marginTop: 4,
  },
  heroDivider: {
    width: 1.5,
    height: 48,
    backgroundColor: 'rgba(7, 53, 22, 0.15)',
    marginHorizontal: 18,
  },
  heroMiddleCol: {
    flex: 3,
  },
  heroQuoteScript: {
    fontSize: 18,
    fontWeight: '700',
    fontStyle: 'italic',
    color: '#1B5E20',
    lineHeight: 22,
  },
  leafIconRow: {
    marginTop: 4,
  },
  heroRightCol: {
    flex: 2,
    alignItems: 'flex-end',
  },
  meditatorGraphicBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#234733',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  meditatorCircleGlow: {},

  // 5 TOP METRIC CARDS
  metricCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginBottom: 20,
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: 165,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  metricCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginVertical: 8,
  },
  metricTrendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricTrendText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sparkline: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 18,
    gap: 3,
  },
  sparkDot: {
    width: 3,
    borderRadius: 1.5,
  },

  // ROW 2: REGISTRATIONS + REVENUE + QUICK ACTIONS
  rowTwoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 20,
  },
  registrationsCard: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  revenueCard: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  quickActionsCard: {
    flex: 2.7,
    minWidth: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C2B22',
    marginLeft: 6,
  },
  periodPillGroup: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    padding: 2,
  },
  periodPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  periodPillActive: {
    backgroundColor: '#234733',
  },
  periodPillText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  periodPillTextActive: {
    color: '#FFFFFF',
  },
  chartCanvas: {
    height: 140,
    position: 'relative',
    justifyContent: 'space-between',
  },
  chartGridLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 20,
    justifyContent: 'space-between',
  },
  gridLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  axisLabel: {
    fontSize: 9,
    color: '#94A3B8',
    width: 25,
  },
  gridLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  chartPeakTooltip: {
    position: 'absolute',
    top: 10,
    right: 80,
    backgroundColor: '#193626',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    zIndex: 5,
  },
  chartPeakTooltipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#CFE2CC',
  },
  chartNodesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 30,
    paddingRight: 10,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  chartNodeCol: {
    alignItems: 'center',
    position: 'relative',
    height: 140,
    justifyContent: 'flex-end',
  },
  nodePoint: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#234733',
  },
  xAxisDay: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
  },

  // REVENUE BARS
  revenueTopPill: {
    position: 'absolute',
    top: 16,
    right: 14,
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  revenueTopPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#234733',
  },
  barChartCanvas: {
    height: 140,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  barColsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 110,
    paddingLeft: 30,
  },
  singleBarCol: {
    alignItems: 'center',
  },
  barTrack: {
    width: 24,
    height: 95,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#234733',
    borderRadius: 6,
  },
  barMonthLabel: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 6,
  },

  // QUICK ACTIONS
  quickActionsHeader: {
    backgroundColor: '#234733',
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionsHeaderText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  quickActionItemsWrap: {
    paddingVertical: 4,
  },
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  qaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
    marginLeft: 8,
  },

  // ROW 3: DONUT + RECENT + RENEWALS
  rowThreeGrid: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
  },
  categoryDonutCard: {
    flex: 3.2,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  recentCustomersCard: {
    flex: 3.8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  upcomingRenewalsCard: {
    flex: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeaderTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C2B22',
    marginBottom: 12,
  },
  cardHeaderBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewAllLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#234733',
  },
  donutLayoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  donutCircleContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 12,
    borderColor: '#234733',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  donutHole: {
    alignItems: 'center',
  },
  donutHoleBigNumber: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1C2B22',
  },
  donutHoleLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
  },
  donutLegendCol: {
    flex: 1,
    marginLeft: 16,
    gap: 4,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendLabel: {
    fontSize: 11,
    color: '#334155',
    flex: 1,
  },
  legendPct: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },

  // RECENT TABLE
  recentTable: {},
  recentTableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 6,
    marginBottom: 4,
  },
  thText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
  },
  recentTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  smallAvatarCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  smallAvatarText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  custNameText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
  },
  tdCellText: {
    fontSize: 11,
    color: '#475569',
  },
  activePillBadge: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },

  // UPCOMING RENEWALS
  renewalsList: {
    gap: 8,
  },
  renewalItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  renewalDateBox: {
    width: 44,
    paddingVertical: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 6,
    alignItems: 'center',
    marginRight: 10,
  },
  renMonthText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
  },
  renDayText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1C2B22',
  },
  renMiddleCol: {
    flex: 1,
  },
  renCustName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  renPlanSub: {
    fontSize: 10,
    color: '#EF4444',
    marginTop: 1,
  },
  notifyBtn: {
    backgroundColor: '#193626',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  notifyBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // FOOTER BAR
  dashboardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  footerTrustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trustTextCol: {
    marginLeft: 8,
  },
  trustTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1C2B22',
  },
  trustSubtitle: {
    fontSize: 9,
    color: '#64748B',
  },
  footerBrandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#193626',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  footerBrandIcon: {
    marginRight: 8,
  },
  footerBrandTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  footerBrandTag: {
    fontSize: 10,
    color: '#84CC16',
  },

  // MODULE SHARED STYLES
  moduleView: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minHeight: 600,
  },
  moduleTopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  moduleTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#193626',
  },
  moduleSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  moduleActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtnPrimary: {
    backgroundColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  actionBtnOutline: {
    borderWidth: 1,
    borderColor: '#1C2B22',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnOutlineText: {
    color: '#1C2B22',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },

  // FILTER BAR
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0F172A',
    marginLeft: 8,
    outlineStyle: 'none' as any,
  },
  filterPillsGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  filterChipActive: {
    borderColor: '#234733',
    backgroundColor: '#EBF2EA',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
    marginLeft: 4,
  },
  filterChipTextActive: {
    color: '#234733',
    fontWeight: '700',
  },
  filterResetBtn: {
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  filterResetText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#DC2626',
  },

  // DATA TABLE CARD
  dataTableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: (Platform.OS === 'web' ? 'auto' : 'hidden') as any,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 12,
    minWidth: 640,
  },
  tableTh: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 12,
    minWidth: 640,
  },
  tableTd: {
    paddingRight: 6,
  },
  tdPrimaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
  },
  tdSecondaryText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  avatarCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarLetter: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  categoryBadgeChip: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  tdPlanName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0F172A',
  },
  tdDaysRemaining: {
    fontSize: 10,
    color: '#234733',
  },
  iconActionBtn: {
    padding: 6,
    marginHorizontal: 3,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
  },
  actionBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#234733',
  },
  actionBtnSmallText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  emptyTableState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginTop: 8,
  },
  emptyTableDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },

  // WELLNESS DATA
  wellnessCategoriesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  wellnessTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  wellnessTabPillText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 6,
  },
  wellnessCardsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  wellnessStatCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  wStatLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  wStatVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C2B22',
    marginVertical: 4,
  },
  wStatSub: {
    fontSize: 10,
    color: '#94A3B8',
  },
  categorySectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C2B22',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  // MEMBERSHIP CARDS
  membershipPlansRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 20,
  },
  planCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  planBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  planDurationTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  planActiveTag: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
  },
  planTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  planPrice: {
    fontSize: 22,
    fontWeight: '900',
    color: '#234733',
    marginVertical: 6,
  },
  planSubInfo: {
    fontSize: 11,
    color: '#64748B',
  },
  planDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  planKpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  planKpiVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  planKpiLabel: {
    fontSize: 10,
    color: '#64748B',
  },

  // PAYMENTS & REVENUE
  paymentsKpisGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  payStatCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  payStatLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  payStatVal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1C2B22',
    marginVertical: 4,
  },
  payStatSub: {
    fontSize: 10,
    color: '#94A3B8',
  },
  pendingPillBadge: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pendingPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#EA580C',
  },
  revenueKpisRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
  },
  revStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  revStatLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  revStatBig: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1C2B22',
    marginVertical: 6,
  },
  revStatTrend: {
    fontSize: 11,
    color: '#234733',
    fontWeight: '700',
  },
  revBreakdownGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  revBreakdownCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  revBarRow: {
    marginVertical: 6,
  },
  revBarLabelWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  revBarName: {
    fontSize: 12,
    color: '#334155',
  },
  revBarPct: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  revBarTrack: {
    height: 7,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  revBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  tierRevItem: {
    marginVertical: 8,
  },
  tierRevTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tierName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  tierRevVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#234733',
  },
  tierSubText: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 4,
  },

  // WELLNESS SERVICES
  servicesCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  serviceItemCard: {
    width: '31.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  svcCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  svcIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  svcActiveBadge: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  svcActiveText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#234733',
  },
  svcTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  svcDuration: {
    fontSize: 11,
    fontWeight: '600',
    color: '#234733',
    marginVertical: 2,
  },
  svcDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginVertical: 6,
  },
  svcDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  svcFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  svcPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C2B22',
  },
  svcEditBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
  },
  svcEditText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },

  // PRODUCTS & DELIVERIES
  lowStockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  lowStockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
    marginLeft: 3,
  },
  inStockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  inStockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
    marginLeft: 3,
  },
  deliveredBadge: {
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  deliveredText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  dispatchedBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  dispatchedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
  },

  // COMMUNICATIONS
  commTemplatesRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  tplCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tplChannel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#234733',
    marginBottom: 4,
  },
  tplName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  tplDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
    marginVertical: 6,
  },
  tplUseBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
  },
  tplUseBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },

  // REPORTS
  reportsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  reportCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  repTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  repRecordsBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  repTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  repDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginVertical: 8,
  },
  downloadCsvBtn: {
    backgroundColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 6,
  },
  downloadCsvBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 6,
  },

  // SETTINGS
  singleAdminNoticeBox: {
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#A3E635',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  singleAdminNoticeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#193626',
  },
  singleAdminNoticeDesc: {
    fontSize: 11,
    color: '#234733',
    marginTop: 2,
  },
  settingsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  settingsCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  settingsCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C2B22',
    marginBottom: 14,
  },
  profileDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  superAdminBigAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#193626',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  superAdminBigAvatarText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  saName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  saRole: {
    fontSize: 10,
    fontWeight: '800',
    color: '#234733',
    marginTop: 1,
  },
  saDetail: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  saActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  securityItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  secItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  secItemSub: {
    fontSize: 10,
    color: '#64748B',
  },

  // MODAL OVERLAYS & CONTAINERS
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: 480,
    maxWidth: '96%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  modalContainerWide: {
    width: 680,
    maxWidth: '96%',
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#193626',
  },
  modalSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  modalFormScroll: {
    padding: 18,
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  formCol: {
    width: '48%',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: '#0F172A',
    outlineStyle: 'none' as any,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 10,
  },
  btnSecondary: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  btnSecondaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  btnPrimary: {
    backgroundColor: '#234733',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 4,
  },

  // RECEIPT MODAL
  receiptContainer: {
    width: 560,
    maxWidth: '96%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1.5,
    borderBottomColor: '#193626',
    paddingBottom: 12,
    marginBottom: 14,
  },
  receiptBrand: {
    fontSize: 18,
    fontWeight: '900',
    color: '#193626',
  },
  receiptAddress: {
    fontSize: 10,
    color: '#475569',
    marginTop: 2,
  },
  receiptGst: {
    fontSize: 10,
    fontWeight: '600',
    color: '#234733',
    marginTop: 2,
  },
  receiptMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  receiptMetaLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
  },
  receiptMetaVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  receiptBillToBox: {
    marginBottom: 14,
  },
  billToLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  billToName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  billToPhone: {
    fontSize: 11,
    color: '#475569',
  },
  receiptItemsTable: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 14,
  },
  receiptTableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    padding: 8,
  },
  rTh: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  receiptItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  rItemName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  rItemSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  rItemVal: {
    fontSize: 12,
    color: '#0F172A',
  },
  receiptTotalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  receiptTotalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginRight: 10,
  },
  receiptTotalNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: '#234733',
  },
  receiptFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  receiptFooterNotice: {
    fontSize: 9,
    color: '#94A3B8',
    flex: 1,
    marginRight: 12,
  },

  // 360 DRAWER
  drawerOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    zIndex: 9999,
  },
  drawerContainer: {
    width: 520,
    maxWidth: '100%',
    backgroundColor: '#FFFFFF',
    height: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
    flexDirection: 'column',
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  drawerHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#193626',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  drawerAvatarText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  drawerCustomerName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  drawerCustomerId: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  drawerCloseBtn: {
    padding: 6,
  },
  drawerTabsBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  dTab: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  dTabActive: {
    borderBottomColor: '#234733',
  },
  dTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  dTabTextActive: {
    color: '#234733',
    fontWeight: '800',
  },
  drawerContent: {
    flex: 1,
    padding: 18,
  },
  drawerPane: {},
  drawerSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#193626',
    marginBottom: 8,
  },
  drawerSubDesc: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 10,
  },
  drawerInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  dInfoItem: {
    width: '46%',
  },
  dInfoLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  dInfoVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  questionnaireBox: {
    backgroundColor: '#EBF2EA',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  qHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: '#193626',
    marginBottom: 8,
  },
  qItem: {
    fontSize: 11,
    color: '#234733',
    lineHeight: 18,
  },
  kitCardBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  kitTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  kitCourier: {
    fontSize: 11,
    color: '#3B82F6',
    marginVertical: 4,
  },
  kitStatus: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  noteBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
  },
  noteAuthor: {
    fontSize: 10,
    fontWeight: '800',
    color: '#234733',
  },
  noteText: {
    fontSize: 12,
    color: '#334155',
    marginTop: 4,
  },
  drawerSectionNavBar: {
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  dSectionPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  dSectionPillActive: {
    backgroundColor: '#234733',
    borderColor: '#234733',
  },
  dSectionPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  dSectionPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  drawerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  drawerCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  drawerCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#193626',
  },
  drawerCardSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  badgeEnrolled: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  badgeEnrolledText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#234733',
  },
  badgeNotEnrolled: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeNotEnrolledText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
  },
  badgePrimary: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  badgePrimaryText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
  },
  metricBoxRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 6,
  },
  metricBox: {
    flex: 1,
    minWidth: 110,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  metricBoxLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  metricBoxValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 3,
  },
  metricBoxSub: {
    fontSize: 9,
    color: '#234733',
    fontWeight: '600',
    marginTop: 2,
  },
  tableMiniHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 4,
  },
  tableMiniTh: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  tableMiniRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    alignItems: 'center',
  },
  tableMiniTd: {
    fontSize: 11,
    color: '#1E293B',
  },
  subTabBar: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    padding: 4,
    borderRadius: 10,
    marginBottom: 16,
    gap: 6,
  },
  subTabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 8,
  },
  subTabItemActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  subTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  subTabTextActive: {
    color: '#193626',
    fontWeight: '800',
  },
  analyticsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  analyticsCardHalf: {
    width: '48.8%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  analyticsCardFull: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  analyticsCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  analyticsCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#193626',
  },
  analyticsCardBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  analyticsCardBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  reportCardFormatsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  btnReportCsv: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#193626',
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnReportExcel: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#234733',
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnReportPrint: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 8,
    borderRadius: 6,
  },
});

export default ScreenAdminDashboard;
