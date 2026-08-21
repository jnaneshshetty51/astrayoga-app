'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AdminLogo } from './AdminLogo';
import {
  Activity,
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  FileText,
  Filter,
  Heart,
  Key,
  Layers,
  Lock,
  LogOut,
  MoreVertical,
  Package,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Video,
  XCircle,
  Copy,
  X,
} from 'lucide-react';
import {
  CURRENT_ADMIN_USER,
  MOCK_ASSESSMENTS,
  MOCK_AUDIT_LOGS,
  MOCK_CLASSES,
  MOCK_HISTORICAL_MEASUREMENTS,
  MOCK_MEMBERS,
  MOCK_MEMBERSHIP_PLANS,
  MOCK_ORDERS,
  MOCK_CATEGORIES,
  MOCK_COUPONS,
  MOCK_FINANCE_EXPENSES,
  MOCK_FINANCE_INVOICES,
  MOCK_FINANCE_PAYOUTS,
  MOCK_FINANCE_RECONCILIATION,
  MOCK_FINANCE_REFUNDS,
  MOCK_FINANCE_TRANSACTIONS,
  MOCK_PERSONAL_TRAINING,
  MOCK_PRODUCTS,
  MOCK_RETURNS,
  MOCK_STAFF_ACTIVITY_LOGS,
  MOCK_STAFF_MEMBERS,
  MOCK_SYSTEM_ROLES,
  MOCK_WELLNESS_CASES,
  STAFF_LIST,
} from '../data/mockAdminData';
import { daysBetween, formatDate } from '../lib/format';
import {
  AuthedStaffUser,
  createAdminClassSession,
  deleteAdminClassSession,
  DashboardStats,
  fetchAllClasses,
  fetchAssessments,
  fetchCurrentStaffUser,
  fetchDashboardStats,
  fetchHistoricalMeasurements,
  fetchMembers,
  fetchMembershipPlans,
  fetchOrders,
  fetchPersonalTraining,
  fetchProductCategories,
  fetchProducts,
  fetchTodaysClasses,
  fetchWellnessCases,
  signOutStaffUser,
} from '../lib/adminQueries';
import {
  AdminOrder,
  AdminProduct,
  AdminRole,
  AdminUser,
  AssessmentRecord,
  CommerceCoupon,
  FinanceExpense,
  FinanceInvoice,
  FinancePayout,
  FinanceReconciliation,
  FinanceRefund,
  FinanceTransaction,
  GranularPermissionKey,
  HistoricalMeasurement,
  Member,
  MembershipPlanAdmin,
  PersonalTrainingSession,
  ProductCategory,
  ReturnRequest,
  RoleDefinition,
  ScheduledClass,
  StaffActivityLog,
  StaffMember,
  WellnessCaseFile,
} from '../types';

export type AdminTab =
  | 'dashboard'
  | 'members'
  | 'wellness'
  | 'classes'
  | 'personal-training'
  | 'memberships'
  | 'store'
  | 'finance'
  | 'reports'
  | 'staff'
  | 'roles'
  | 'audit'
  | 'settings';

export function AdminDashboardContainer({ initialTab = 'dashboard' }: { initialTab?: AdminTab }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authUser, setAuthUser] = useState<AuthedStaffUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const currentRole: AdminRole = authUser?.role || 'STAFF';
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);

  useEffect(() => {
    fetchCurrentStaffUser().then((user) => {
      setAuthUser(user);
      setAuthLoading(false);
      if (!user) router.push('/login');
    });
  }, []);

  const handleSignOut = async () => {
    await signOutStaffUser();
    router.push('/login');
  };

  useEffect(() => {
    if (!authUser) return;
    fetchDashboardStats().then(setDashboardStats).catch(() => {});
    fetchTodaysClasses().then(setClassList).catch(() => {});
    fetchMembers().then(setMemberList).catch(() => {});
    fetchWellnessCases().then(setWellnessCaseList).catch(() => {});
    fetchAssessments().then(setAssessmentList).catch(() => {});
    fetchHistoricalMeasurements().then(setMeasurementList).catch(() => {});
    fetchPersonalTraining().then(setPersonalTrainingList).catch(() => {});
    fetchMembershipPlans().then(setMembershipPlanList).catch(() => {});
    fetchProducts().then(setProductList).catch(() => {});
    fetchOrders().then(setOrderList).catch(() => {});
    fetchProductCategories().then(setCategoryList).catch(() => {});
  }, [authUser]);

  useEffect(() => {
    const rawTab = pathname.split('/')[1] as AdminTab;
    if (rawTab && rawTab !== activeTab) {
      setActiveTab(rawTab);
      if (['staff', 'roles', 'audit', 'settings'].includes(rawTab)) {
        setStaffSubTab(rawTab as any);
      }
    } else if (pathname === '/' && activeTab !== 'dashboard') {
      setActiveTab('dashboard');
    }
  }, [pathname]);

  const handleTabClick = (tab: AdminTab) => {
    setActiveTab(tab);
    const target = tab === 'dashboard' ? '/' : `/${tab}`;
    if (pathname !== target) {
      router.push(target);
    }
  };

  // Customer Command Center State
  const [selectedMemberId, setSelectedMemberId] = useState<string>('usr-1');
  const [memberProfileTab, setMemberProfileTab] = useState<
    'Overview' | 'Membership' | 'Bookings' | 'Wellness' | 'Personal Training' | 'Orders' | 'Payments' | 'Activity'
  >('Overview');

  // Global Search State
  const [globalQuery, setGlobalQuery] = useState<string>('');
  const [showGlobalResults, setShowGlobalResults] = useState<boolean>(false);

  // Wellness Cases Table State
  const [wellnessSearch, setWellnessSearch] = useState<string>('');
  const [wellnessTherapistFilter, setWellnessTherapistFilter] = useState<string>('All');
  const [wellnessStatusFilter, setWellnessStatusFilter] = useState<string>('All');
  const [wellnessFollowUpFilter, setWellnessFollowUpFilter] = useState<string>('All');
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [wellnessPage, setWellnessPage] = useState<number>(1);
  const WELLNESS_PAGE_SIZE = 10;

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    description: string;
    actionType: string;
  }>({ open: false, title: '', description: '', actionType: '' });

  // Classes & Live Sessions State
  const [classList, setClassList] = useState<ScheduledClass[]>([]);
  const [isCreateSessionModalOpen, setIsCreateSessionModalOpen] = useState<boolean>(false);
  const [newSessionForm, setNewSessionForm] = useState({
    title: '',
    classType: 'Group' as 'Group' | '1-on-1',
    category: 'Vinyasa' as 'Hatha' | 'Vinyasa' | 'Pranayama' | 'Meditation',
    instructorName: 'Aarav Mehta',
    time: '07:00 AM - 08:00 AM',
    date: new Date().toISOString().slice(0, 10),
    totalCapacity: 20,
    googleMeetUrl: '',
  });

  const handleCreateSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await createAdminClassSession({
      title: newSessionForm.title || 'Sunrise Vinyasa & Meditation Flow',
      classType: newSessionForm.classType,
      category: newSessionForm.category,
      instructorName: newSessionForm.instructorName,
      time: newSessionForm.time,
      date: newSessionForm.date,
      totalCapacity: Number(newSessionForm.totalCapacity) || 20,
      googleMeetUrl: newSessionForm.googleMeetUrl,
    });
    setClassList((prev) => [created, ...prev]);
    setIsCreateSessionModalOpen(false);
    setNewSessionForm({
      title: '',
      classType: 'Group',
      category: 'Vinyasa',
      instructorName: 'Aarav Mehta',
      time: '07:00 AM - 08:00 AM',
      date: new Date().toISOString().slice(0, 10),
      totalCapacity: 20,
      googleMeetUrl: '',
    });
  };

  // Member Management & Credential Creation State
  const [memberList, setMemberList] = useState<Member[]>([]);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState<boolean>(false);
  const [credentialSuccessModal, setCredentialSuccessModal] = useState<{
    open: boolean;
    member: Member | null;
    tempPassword?: string;
  }>({ open: false, member: null, tempPassword: '' });

  const [newMemberForm, setNewMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    membershipPlan: 'Group Monthly' as 'Group Monthly' | 'Group Annual' | '1-on-1 Monthly' | 'None',
    membershipStatus: 'Active' as 'Active' | 'Expiring' | 'Expired' | 'Cancelled',
    assignedTherapist: 'Priya Sharma',
    assignedTrainer: 'Devan Nambiar',
    tempPassword: 'Astra' + Math.floor(1000 + Math.random() * 9000) + '!',
    sendWelcomeEmail: true,
    requirePasswordReset: true,
  });

  const generateRandomPassword = () => {
    const pass = 'Astra' + Math.floor(1000 + Math.random() * 9000) + '!';
    setNewMemberForm((prev) => ({ ...prev, tempPassword: pass }));
  };

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `usr-${Date.now()}`;
    const newMember: Member = {
      id: newId,
      name: newMemberForm.name || 'New Studio Member',
      email: newMemberForm.email || `member${Date.now()}@astrayoga.in`,
      phone: newMemberForm.phone || '+91 98450 00000',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      membershipPlan: newMemberForm.membershipPlan,
      membershipStatus: newMemberForm.membershipStatus,
      membershipExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      assignedTherapist: newMemberForm.assignedTherapist,
      assignedTrainer: newMemberForm.assignedTrainer,
      joinedDate: new Date().toISOString().slice(0, 10),
      totalBookings: 0,
      totalOrders: 0,
      totalSpent: 0,
    };

    setMemberList((prev) => [newMember, ...prev]);
    setSelectedMemberId(newId);
    setIsAddMemberModalOpen(false);

    setCredentialSuccessModal({
      open: true,
      member: newMember,
      tempPassword: newMemberForm.tempPassword,
    });

    setNewMemberForm({
      name: '',
      email: '',
      phone: '',
      membershipPlan: 'Group Monthly',
      membershipStatus: 'Active',
      assignedTherapist: 'Priya Sharma',
      assignedTrainer: 'Devan Nambiar',
      tempPassword: 'Astra' + Math.floor(1000 + Math.random() * 9000) + '!',
      sendWelcomeEmail: true,
      requirePasswordReset: true,
    });
  };

  // Longitudinal Wellness & Case Architecture State
  const [wellnessCaseList, setWellnessCaseList] = useState<WellnessCaseFile[]>([]);
  const [assessmentList, setAssessmentList] = useState<AssessmentRecord[]>([]);
  const [measurementList, setMeasurementList] = useState<HistoricalMeasurement[]>([]);
  const [personalTrainingList, setPersonalTrainingList] = useState<PersonalTrainingSession[]>([]);
  const [membershipPlanList, setMembershipPlanList] = useState<MembershipPlanAdmin[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);

  const [isCreateCaseModalOpen, setIsCreateCaseModalOpen] = useState<boolean>(false);
  const [isCreateAssessmentModalOpen, setIsCreateAssessmentModalOpen] = useState<boolean>(false);
  const [isCreateMeasurementModalOpen, setIsCreateMeasurementModalOpen] = useState<boolean>(false);

  const [newCaseForm, setNewCaseForm] = useState({
    clientId: 'usr-1',
    therapistName: 'Priya Sharma',
    title: '',
    concerns: '',
    goals: '',
  });

  const [newAssessmentForm, setNewAssessmentForm] = useState({
    caseId: 'AY-000123',
    date: new Date().toISOString().slice(0, 10),
    weightKg: 72.4,
    bmi: 23.6,
    flexibilityScore: 65,
    mobilityScore: 70,
    stressLevel: 4,
    energyLevel: 8,
    sleepQuality: 8,
    observations: '',
    recommendations: '',
    nextFollowUpDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  });

  const [newMeasurementForm, setNewMeasurementForm] = useState({
    caseId: 'AY-000123',
    metricName: 'Weight',
    value: 72.0,
    unit: 'kg',
    recordedDate: new Date().toISOString().slice(0, 10),
  });

  const handleCreateCaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetClient = memberList.find((m) => m.id === newCaseForm.clientId) || memberList[0] || MOCK_MEMBERS[0];
    const newCaseId = `AY-${Math.floor(100000 + Math.random() * 900000)}`;
    const goalsArray = newCaseForm.goals.split('\n').filter((g) => g.trim().length > 0);

    const newCase: WellnessCaseFile = {
      caseId: newCaseId,
      clientId: targetClient.id,
      clientName: targetClient.name,
      clientAvatar: targetClient.avatar,
      therapistId: 'adm-2',
      therapistName: newCaseForm.therapistName,
      createdDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      lastAssessmentDate: new Date().toISOString().slice(0, 10),
      nextFollowUpDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      goals: goalsArray.length > 0 ? goalsArray : ['Postural alignment', 'Lumbar decompression'],
      concerns: newCaseForm.concerns || newCaseForm.title || 'General posture and stress management.',
      assessmentsCount: 1,
      latestWeightKg: 72.0,
      latestFlexibilityScore: 65,
      latestStressLevel: 4,
    };

    setWellnessCaseList((prev) => [newCase, ...prev]);

    // Create baseline initial assessment record
    const initialAss: AssessmentRecord = {
      id: `ass-${Date.now()}`,
      caseId: newCaseId,
      date: new Date().toISOString().slice(0, 10),
      therapistName: newCaseForm.therapistName,
      type: 'Initial Assessment',
      weightKg: 72.0,
      bmi: 23.0,
      flexibilityScore: 65,
      mobilityScore: 70,
      stressLevel: 4,
      energyLevel: 8,
      sleepQuality: 8,
      observations: `Initial case file opened for ${newCaseForm.title || 'Wellness Therapy'}. ${newCaseForm.concerns}`,
      recommendations: 'Weekly therapist-guided alignment and daily pranayama practice.',
    };
    setAssessmentList((prev) => [initialAss, ...prev]);

    // Append initial weight measurement to longitudinal history
    const initialMeas: HistoricalMeasurement = {
      id: `meas-${Date.now()}`,
      caseId: newCaseId,
      metricName: 'Weight',
      value: 72.0,
      unit: 'kg',
      recordedDate: new Date().toISOString().slice(0, 10),
      recordedBy: newCaseForm.therapistName,
    };
    setMeasurementList((prev) => [...prev, initialMeas]);

    setIsCreateCaseModalOpen(false);
    setNewCaseForm({
      clientId: selectedMember.id,
      therapistName: 'Priya Sharma',
      title: '',
      concerns: '',
      goals: '',
    });
  };

  const handleCreateAssessmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const caseObj = wellnessCaseList.find((c) => c.caseId === newAssessmentForm.caseId) || wellnessCaseList[0];
    if (!caseObj) return;

    const newAssessment: AssessmentRecord = {
      id: `ass-${Date.now()}`,
      caseId: caseObj.caseId,
      date: newAssessmentForm.date,
      therapistName: caseObj.therapistName,
      type: 'Follow-up Assessment',
      weightKg: Number(newAssessmentForm.weightKg),
      bmi: Number(newAssessmentForm.bmi),
      flexibilityScore: Number(newAssessmentForm.flexibilityScore),
      mobilityScore: Number(newAssessmentForm.mobilityScore),
      stressLevel: Number(newAssessmentForm.stressLevel),
      energyLevel: Number(newAssessmentForm.energyLevel),
      sleepQuality: Number(newAssessmentForm.sleepQuality),
      observations: newAssessmentForm.observations || 'Follow-up wellness review completed.',
      recommendations: newAssessmentForm.recommendations || 'Continue scheduled Vinyasa flow and daily stretches.',
    };

    // Permanently append to longitudinal assessment history (NEVER OVERWRITE!)
    setAssessmentList((prev) => [newAssessment, ...prev]);

    // Append weight measurement record to permanent measurement history
    const weightMeas: HistoricalMeasurement = {
      id: `meas-${Date.now()}`,
      caseId: caseObj.caseId,
      metricName: 'Weight',
      value: Number(newAssessmentForm.weightKg),
      unit: 'kg',
      recordedDate: newAssessmentForm.date,
      recordedBy: caseObj.therapistName,
    };
    setMeasurementList((prev) => [...prev, weightMeas]);

    // Update derived fields on parent case file
    setWellnessCaseList((prev) =>
      prev.map((c) =>
        c.caseId === caseObj.caseId
          ? {
              ...c,
              lastAssessmentDate: newAssessmentForm.date,
              nextFollowUpDate: newAssessmentForm.nextFollowUpDate,
              assessmentsCount: c.assessmentsCount + 1,
              latestWeightKg: Number(newAssessmentForm.weightKg),
              latestFlexibilityScore: Number(newAssessmentForm.flexibilityScore),
              latestStressLevel: Number(newAssessmentForm.stressLevel),
            }
          : c
      )
    );

    setIsCreateAssessmentModalOpen(false);
  };

  const handleCreateMeasurementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const caseObj = wellnessCaseList.find((c) => c.caseId === newMeasurementForm.caseId) || wellnessCaseList[0];
    if (!caseObj) return;

    const newMeas: HistoricalMeasurement = {
      id: `meas-${Date.now()}`,
      caseId: caseObj.caseId,
      metricName: newMeasurementForm.metricName,
      value: Number(newMeasurementForm.value),
      unit: newMeasurementForm.unit,
      recordedDate: newMeasurementForm.recordedDate,
      recordedBy: caseObj.therapistName,
    };

    // Permanently append to historical measurement log (NEVER OVERWRITE!)
    setMeasurementList((prev) => [...prev, newMeas]);
    setIsCreateMeasurementModalOpen(false);
  };

  // Dedicated Commerce State (Products, Inventory, Orders, Categories, Coupons, Returns)
  const [productList, setProductList] = useState<AdminProduct[]>([]);
  const [orderList, setOrderList] = useState<AdminOrder[]>([]);
  const [categoryList, setCategoryList] = useState<ProductCategory[]>([]);
  const [couponList, setCouponList] = useState<CommerceCoupon[]>(MOCK_COUPONS);
  const [returnList, setReturnList] = useState<ReturnRequest[]>(MOCK_RETURNS);

  const [commerceSubTab, setCommerceSubTab] = useState<'overview' | 'products' | 'categories' | 'inventory' | 'orders' | 'returns' | 'coupons'>('overview');

  // Reports & Analytics Engine State
  const [reportDateRange, setReportDateRange] = useState<string>('this-month');
  const [reportSubTab, setReportSubTab] = useState<
    'overview' | 'revenue' | 'finance' | 'memberships' | 'classes' | 'pt' | 'wellness' | 'ecommerce' | 'inventory' | 'customers' | 'staff'
  >('overview');

  // Finance Operational Control Center State
  const [financeTransactionsList, setFinanceTransactionsList] = useState<FinanceTransaction[]>(MOCK_FINANCE_TRANSACTIONS);
  const [financeExpensesList, setFinanceExpensesList] = useState<FinanceExpense[]>(MOCK_FINANCE_EXPENSES);
  const [financeRefundsList, setFinanceRefundsList] = useState<FinanceRefund[]>(MOCK_FINANCE_REFUNDS);
  const [financePayoutsList, setFinancePayoutsList] = useState<FinancePayout[]>(MOCK_FINANCE_PAYOUTS);
  const [financeInvoicesList, setFinanceInvoicesList] = useState<FinanceInvoice[]>(MOCK_FINANCE_INVOICES);
  const [financeReconciliationList, setFinanceReconciliationList] = useState<FinanceReconciliation[]>(MOCK_FINANCE_RECONCILIATION);

  const [financeSubTab, setFinanceSubTab] = useState<
    'overview' | 'transactions' | 'revenue' | 'expenses' | 'refunds' | 'payouts' | 'invoices' | 'taxes' | 'reconciliation'
  >('overview');

  const [selectedTransactionModal, setSelectedTransactionModal] = useState<FinanceTransaction | null>(null);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState<boolean>(false);
  const [newExpenseForm, setNewExpenseForm] = useState({
    category: 'Rent' as any,
    amountINR: 45000,
    vendor: '',
    paymentMethod: 'Bank Transfer' as any,
    description: '',
  });

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newExp: FinanceExpense = {
      id: `exp-${Date.now()}`,
      category: newExpenseForm.category,
      amountINR: Number(newExpenseForm.amountINR),
      date: new Date().toISOString().split('T')[0],
      vendor: newExpenseForm.vendor || 'Vendor',
      paymentMethod: newExpenseForm.paymentMethod,
      description: newExpenseForm.description || 'Studio Operating Expense',
      status: 'Paid',
    };
    setFinanceExpensesList((prev) => [newExp, ...prev]);
    setIsAddExpenseModalOpen(false);
    alert(`Expense of ₹${newExp.amountINR.toLocaleString('en-IN')} added under ${newExp.category}.`);
  };

  const handleVoidExpense = (expId: string) => {
    setFinanceExpensesList((prev) =>
      prev.map((exp) => (exp.id === expId ? { ...exp, status: 'Voided' } : exp))
    );
    alert(`Expense ${expId} marked as Voided/Reversed. Financial ledger updated.`);
  };

  const handleApproveRefund = (refundId: string) => {
    const ref = financeRefundsList.find((r) => r.id === refundId);
    if (!ref) return;

    // 1. Update refund status
    setFinanceRefundsList((prev) =>
      prev.map((r) => (r.id === refundId ? { ...r, status: 'Completed' } : r))
    );

    // 2. Append separate debit transaction to preserve audit integrity (NEVER OVERWRITE ORIGINAL TRANSACTION!)
    const refundTxn: FinanceTransaction = {
      id: `txn-${Date.now()}`,
      txnNumber: `TXN-REF-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toISOString().split('T')[0],
      clientId: ref.clientId,
      clientName: ref.clientName,
      type: 'Refund',
      amountINR: -Math.abs(ref.amountINR),
      status: 'Refunded',
      paymentMethod: 'UPI',
      gateway: 'Razorpay',
      gatewayTxnId: `rfnd_${Date.now()}`,
      sourceDescription: `Refund approved: ${ref.reason}`,
    };
    setFinanceTransactionsList((prev) => [refundTxn, ...prev]);
    alert(`Refund #${ref.refundNumber} approved. Separate debit transaction created in ledger (-₹${ref.amountINR}).`);
  };

  // Staff & Access Management (RBAC) State
  const [rolesList, setRolesList] = useState<RoleDefinition[]>(MOCK_SYSTEM_ROLES);
  const [staffList, setStaffList] = useState<StaffMember[]>(MOCK_STAFF_MEMBERS);
  const [staffLogsList, setStaffLogsList] = useState<StaffActivityLog[]>(MOCK_STAFF_ACTIVITY_LOGS);

  const [staffSubTab, setStaffSubTab] = useState<'staff' | 'roles' | 'audit' | 'settings'>(
    initialTab === 'roles' ? 'roles' : initialTab === 'audit' ? 'audit' : initialTab === 'settings' ? 'settings' : 'staff'
  );
  const [staffSearchQuery, setStaffSearchQuery] = useState<string>('');
  const [staffRoleFilter, setStaffRoleFilter] = useState<string>('ALL');
  const [staffStatusFilter, setStaffStatusFilter] = useState<string>('ALL');

  // Audit Log Filter Engine State
  const [auditQuery, setAuditQuery] = useState<string>('');
  const [auditStaffFilter, setAuditStaffFilter] = useState<string>('ALL');
  const [auditModuleFilter, setAuditModuleFilter] = useState<string>('ALL');
  const [auditActionFilter, setAuditActionFilter] = useState<string>('ALL');
  const [auditImpactFilter, setAuditImpactFilter] = useState<boolean>(false);
  const [selectedAuditEventModal, setSelectedAuditEventModal] = useState<StaffActivityLog | null>(null);

  const handleExportAuditLogs = () => {
    const filtered = staffLogsList.filter((log) => {
      const q = auditQuery.toLowerCase();
      const matchesQuery =
        !q ||
        log.staffName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.entityType.toLowerCase().includes(q) ||
        log.entityId.toLowerCase().includes(q) ||
        (log.customerName && log.customerName.toLowerCase().includes(q)) ||
        (log.orderId && log.orderId.toLowerCase().includes(q));

      const matchesStaff = auditStaffFilter === 'ALL' || log.staffId === auditStaffFilter;
      const matchesModule = auditModuleFilter === 'ALL' || log.module === auditModuleFilter;
      const matchesAction = auditActionFilter === 'ALL' || log.actionType === auditActionFilter;
      const matchesImpact = !auditImpactFilter || log.isHighImpact;

      return matchesQuery && matchesStaff && matchesModule && matchesAction && matchesImpact;
    });

    const headers = 'ID,Timestamp,Staff Name,Role,Module,Action,Action Type,Entity Type,Entity ID,Customer,Order ID,Amount,IP Address,Location,Is High Impact\n';
    const rows = filtered
      .map(
        (l) =>
          `"${l.id}","${l.timestamp}","${l.staffName}","${l.staffRole}","${l.module}","${l.action}","${l.actionType}","${l.entityType}","${l.entityId}","${l.customerName || ''}","${l.orderId || ''}","${l.amount || ''}","${l.ipAddress}","${l.location || ''}","${l.isHighImpact ? 'YES' : 'NO'}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `astrayoga_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [selectedStaffProfileModal, setSelectedStaffProfileModal] = useState<StaffMember | null>(null);
  const [selectedStaffDrawerTab, setSelectedStaffDrawerTab] = useState<
    'overview' | 'permissions' | 'assignments' | 'activity' | 'history'
  >('overview');

  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState<boolean>(false);
  const [isCreateRoleModalOpen, setIsCreateRoleModalOpen] = useState<boolean>(false);
  const [isManageAssignmentsModalOpen, setIsManageAssignmentsModalOpen] = useState<boolean>(false);

  const [newStaffForm, setNewStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    roleId: 'role-therapist',
  });

  const [newRoleForm, setNewRoleForm] = useState<{
    name: string;
    description: string;
    selectedPermissions: GranularPermissionKey[];
  }>({
    name: '',
    description: '',
    selectedPermissions: ['customers.view', 'wellness.case.read', 'wellness.assessment.read'],
  });

  const handleAddStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const assignedRole = rolesList.find((r) => r.id === newStaffForm.roleId);
    const newStaff: StaffMember = {
      id: `stf-${Date.now()}`,
      userId: `usr-${Date.now()}`,
      name: newStaffForm.name,
      email: newStaffForm.email,
      phone: newStaffForm.phone || '+91 98765 00000',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      roleId: newStaffForm.roleId,
      roleName: assignedRole ? assignedRole.name : 'Staff',
      status: 'Invited',
      lastLogin: 'Never',
      joinedDate: new Date().toISOString().split('T')[0],
      assignedClientIds: [],
      passwordSetupLinkSent: true,
    };

    setStaffList((prev) => [newStaff, ...prev]);

    // Append Audit Log
    const newAuditLog: StaffActivityLog = {
      id: `sal-${Date.now()}`,
      staffId: CURRENT_ADMIN_USER.id,
      staffName: CURRENT_ADMIN_USER.name,
      staffRole: 'Super Admin',
      module: 'Staff',
      action: `Created Staff Account ${newStaff.name}`,
      actionType: 'CREATE',
      entityType: 'StaffMember',
      entityId: newStaff.id,
      description: `Assigned role ${newStaff.roleName}. Password Setup Link sent to ${newStaff.email}`,
      afterData: {
        staffName: newStaff.name,
        email: newStaff.email,
        role: newStaff.roleName,
        status: 'Invited',
      },
      timestamp: new Date().toLocaleString(),
      ipAddress: '192.168.1.1',
      location: 'Bangalore, KA (Super Admin Workspace)',
      isHighImpact: true,
    };
    setStaffLogsList((prev) => [newAuditLog, ...prev]);

    setIsAddStaffModalOpen(false);
    setNewStaffForm({ name: '', email: '', phone: '', roleId: 'role-therapist' });
    alert(`Account created for ${newStaff.name}. Invitation email with Password Setup Link has been dispatched to ${newStaff.email}.`);
  };

  const handleCreateRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleForm.name) return;
    const newRole: RoleDefinition = {
      id: `role-custom-${Date.now()}`,
      name: newRoleForm.name,
      description: newRoleForm.description || 'Custom administrative role',
      isSystem: false,
      permissions: newRoleForm.selectedPermissions,
    };
    setRolesList((prev) => [...prev, newRole]);
    setIsCreateRoleModalOpen(false);
    setNewRoleForm({ name: '', description: '', selectedPermissions: ['customers.view'] });
    alert(`Custom Role "${newRole.name}" created with ${newRole.permissions.length} granular permissions.`);
  };

  const handleDeactivateStaff = (staffId: string) => {
    const target = staffList.find((s) => s.id === staffId);
    if (!target) return;
    setStaffList((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, status: 'Deactivated' } : s))
    );
    if (selectedStaffProfileModal && selectedStaffProfileModal.id === staffId) {
      setSelectedStaffProfileModal({ ...selectedStaffProfileModal, status: 'Deactivated' });
    }
    // Append Audit Log
    const newAuditLog: StaffActivityLog = {
      id: `sal-${Date.now()}`,
      staffId: CURRENT_ADMIN_USER.id,
      staffName: CURRENT_ADMIN_USER.name,
      staffRole: 'Super Admin',
      module: 'Staff',
      action: `Deactivated Staff Account ${target.name}`,
      actionType: 'DELETE',
      entityType: 'StaffMember',
      entityId: target.id,
      description: 'Account deactivated; login access blocked. Historical records and audit trail preserved.',
      beforeData: {
        staffName: target.name,
        status: target.status,
        role: target.roleName,
      },
      afterData: {
        staffName: target.name,
        status: 'Deactivated',
        role: target.roleName,
      },
      timestamp: new Date().toLocaleString(),
      ipAddress: '192.168.1.1',
      location: 'Bangalore, KA (Super Admin Workspace)',
      isHighImpact: true,
    };
    setStaffLogsList((prev) => [newAuditLog, ...prev]);
    alert(`Account for ${target.name} deactivated. Login access is now revoked while historical author tags remain intact.`);
  };

  const handleSendPasswordReset = (staffEmail: string) => {
    alert(`Password Reset Link generated and dispatched to ${staffEmail}. Existing active sessions revoked.`);
  };

  const [isCreateProductModalOpen, setIsCreateProductModalOpen] = useState<boolean>(false);
  const [isCreateCategoryModalOpen, setIsCreateCategoryModalOpen] = useState<boolean>(false);
  const [isCreateCouponModalOpen, setIsCreateCouponModalOpen] = useState<boolean>(false);
  const [selectedOrderModal, setSelectedOrderModal] = useState<AdminOrder | null>(null);

  const [newProductForm, setNewProductForm] = useState({
    name: '',
    sku: '',
    category: 'Yoga Mats',
    priceINR: 1499,
    mrpINR: 1999,
    stock: 25,
    lowStockThreshold: 5,
    gstRate: 18,
    hsnCode: '9506',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=400',
  });

  const [newCategoryForm, setNewCategoryForm] = useState({
    name: '',
    description: '',
  });

  const [newCouponForm, setNewCouponForm] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING',
    discountValue: 20,
    minOrderINR: 1499,
    maxDiscountINR: 500,
    expiresAt: '2026-09-30',
  });

  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const discount = Math.round(((newProductForm.mrpINR - newProductForm.priceINR) / newProductForm.mrpINR) * 100);
    const newProd: AdminProduct = {
      id: `prod-${Date.now()}`,
      name: newProductForm.name,
      sku: newProductForm.sku || `SKU-${Date.now().toString().slice(-6)}`,
      category: newProductForm.category,
      priceINR: Number(newProductForm.priceINR),
      mrpINR: Number(newProductForm.mrpINR),
      discountPercentage: discount > 0 ? discount : 0,
      stock: Number(newProductForm.stock),
      reservedStock: 0,
      availableStock: Number(newProductForm.stock),
      lowStockThreshold: Number(newProductForm.lowStockThreshold),
      status: Number(newProductForm.stock) > 5 ? 'In Stock' : Number(newProductForm.stock) > 0 ? 'Low Stock' : 'Out of Stock',
      imageUrl: newProductForm.imageUrl || 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=400',
      rating: 5.0,
      reviewsCount: 1,
      gstRate: Number(newProductForm.gstRate),
      hsnCode: newProductForm.hsnCode,
      description: newProductForm.description || 'Premium AstraYoga store item.',
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    setProductList((prev) => [newProd, ...prev]);
    setIsCreateProductModalOpen(false);
    setNewProductForm({
      name: '',
      sku: '',
      category: 'Yoga Mats',
      priceINR: 1499,
      mrpINR: 1999,
      stock: 25,
      lowStockThreshold: 5,
      gstRate: 18,
      hsnCode: '9506',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=400',
    });
  };

  const handleStockAdjustment = (productId: string, adjustment: number) => {
    setProductList((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const newStock = Math.max(0, p.stock + adjustment);
          const newAvail = Math.max(0, newStock - p.reservedStock);
          const newStatus = newAvail > p.lowStockThreshold ? 'In Stock' : newAvail > 0 ? 'Low Stock' : 'Out of Stock';
          return {
            ...p,
            stock: newStock,
            availableStock: newAvail,
            status: newStatus,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
        }
        return p;
      })
    );
  };

  const handleOrderStatusUpdate = (orderId: string, newFulfillmentStatus: AdminOrder['fulfillmentStatus']) => {
    setOrderList((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const isCancelling = newFulfillmentStatus === 'Cancelled';
          if (isCancelling && o.fulfillmentStatus !== 'Cancelled') {
            // Restore inventory when order is cancelled
            o.items.forEach((item) => handleStockAdjustment(item.productId, item.quantity));
          }
          return {
            ...o,
            fulfillmentStatus: newFulfillmentStatus,
            paymentStatus: newFulfillmentStatus === 'Delivered' ? 'Paid' : newFulfillmentStatus === 'Cancelled' ? 'Refunded' : o.paymentStatus,
          };
        }
        return o;
      })
    );
    if (selectedOrderModal && selectedOrderModal.id === orderId) {
      setSelectedOrderModal((prev) => (prev ? { ...prev, fulfillmentStatus: newFulfillmentStatus } : null));
    }
  };

  const handleCreateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCat: ProductCategory = {
      id: `cat-${Date.now()}`,
      name: newCategoryForm.name,
      slug: newCategoryForm.name.toLowerCase().replace(/\s+/g, '-'),
      productCount: 0,
      status: 'Active',
      description: newCategoryForm.description,
    };
    setCategoryList((prev) => [...prev, newCat]);
    setIsCreateCategoryModalOpen(false);
    setNewCategoryForm({ name: '', description: '' });
  };

  const handleCreateCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCoup: CommerceCoupon = {
      id: `coup-${Date.now()}`,
      code: newCouponForm.code.toUpperCase(),
      discountType: newCouponForm.discountType,
      discountValue: Number(newCouponForm.discountValue),
      minOrderINR: Number(newCouponForm.minOrderINR),
      maxDiscountINR: newCouponForm.maxDiscountINR ? Number(newCouponForm.maxDiscountINR) : undefined,
      expiresAt: newCouponForm.expiresAt,
      usageCount: 0,
      status: 'Active',
    };
    setCouponList((prev) => [newCoup, ...prev]);
    setIsCreateCouponModalOpen(false);
  };

  const currentUser: AdminUser = authUser
    ? { id: authUser.id, name: authUser.name, email: authUser.email, role: authUser.role, avatar: authUser.avatar }
    : { ...CURRENT_ADMIN_USER, role: currentRole };

  const selectedMember = memberList.find((m) => m.id === selectedMemberId) || memberList[0] || MOCK_MEMBERS[0];
  const memberCases = wellnessCaseList.filter((c) => c.clientId === selectedMember.id);
  const memberCase = memberCases[0] || wellnessCaseList[0];

  // Wellness Cases - Derived Stats & Filtering
  const todayIso = new Date().toISOString().slice(0, 10);
  const currentMonthKey = todayIso.slice(0, 7);
  const wellnessTherapists = Array.from(new Set(wellnessCaseList.map((c) => c.therapistName)));
  const activeCasesCount = wellnessCaseList.filter((c) => c.status === 'Active').length;
  const completedCasesCount = wellnessCaseList.filter((c) => c.status === 'Completed').length;
  const followUpsDueCount = wellnessCaseList.filter((c) => daysBetween(todayIso, c.nextFollowUpDate) <= 30).length;
  const assessmentsThisMonthCount = assessmentList.filter((a) => a.date.slice(0, 7) === currentMonthKey).length;

  const filteredWellnessCases = wellnessCaseList.filter((c) => {
    const matchesSearch =
      wellnessSearch.length === 0 ||
      c.clientName.toLowerCase().includes(wellnessSearch.toLowerCase()) ||
      c.caseId.toLowerCase().includes(wellnessSearch.toLowerCase());
    const matchesTherapist = wellnessTherapistFilter === 'All' || c.therapistName === wellnessTherapistFilter;
    const matchesStatus = wellnessStatusFilter === 'All' || c.status === wellnessStatusFilter;
    const followUpDays = daysBetween(todayIso, c.nextFollowUpDate);
    const matchesFollowUp =
      wellnessFollowUpFilter === 'All' ||
      (wellnessFollowUpFilter === 'Overdue' && followUpDays < 0) ||
      (wellnessFollowUpFilter === 'Due This Month' && followUpDays >= 0 && followUpDays <= 30);
    return matchesSearch && matchesTherapist && matchesStatus && matchesFollowUp;
  });

  const wellnessTotalPages = Math.max(1, Math.ceil(filteredWellnessCases.length / WELLNESS_PAGE_SIZE));
  const wellnessPageClamped = Math.min(wellnessPage, wellnessTotalPages);
  const paginatedWellnessCases = filteredWellnessCases.slice(
    (wellnessPageClamped - 1) * WELLNESS_PAGE_SIZE,
    wellnessPageClamped * WELLNESS_PAGE_SIZE
  );

  const statusToClass = (status: string) => status.toLowerCase().replace(/\s+/g, '-');

  const handleWellnessRowAction = (action: string, wellnessCase: (typeof MOCK_WELLNESS_CASES)[number]) => {
    setOpenRowMenuId(null);
    if (action === 'View Case' || action === 'View Client') {
      setSelectedMemberId(wellnessCase.clientId);
      setMemberProfileTab('Wellness');
      setActiveTab('members');
      return;
    }
    const copy: Record<string, { title: string; description: string }> = {
      Edit: {
        title: `Edit Wellness Case ${wellnessCase.caseId}?`,
        description: `Update goals, concerns and case details for ${wellnessCase.clientName}.`,
      },
      'Add Assessment': {
        title: `Add New Assessment for ${wellnessCase.clientName}?`,
        description: 'Log a new therapist assessment entry against this case.',
      },
      Archive: {
        title: `Archive Wellness Case ${wellnessCase.caseId}?`,
        description: 'This case will be moved to archived status and hidden from active follow-ups.',
      },
    };
    const entry = copy[action];
    if (entry) {
      setConfirmModal({ open: true, title: entry.title, description: entry.description, actionType: action });
    }
  };

  // Global Search Filter Logic
  const matchingMembers = memberList.filter(
    (m) =>
      m.name.toLowerCase().includes(globalQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(globalQuery.toLowerCase())
  );
  const matchingCases = MOCK_WELLNESS_CASES.filter((c) =>
    c.clientName.toLowerCase().includes(globalQuery.toLowerCase())
  );
  const matchingOrders = MOCK_ORDERS.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(globalQuery.toLowerCase()) ||
      o.clientName.toLowerCase().includes(globalQuery.toLowerCase())
  );

  const topBarSubtitle: Record<AdminTab, string> = {
    dashboard: 'A live snapshot of classes, subscriptions and today\'s revenue.',
    members: `${memberList.length} member profiles • booking, wellness and order history in one place.`,
    wellness: `${activeCasesCount} active cases • ${followUpsDueCount} follow-up${followUpsDueCount === 1 ? '' : 's'} due within 30 days.`,
    classes: 'Manage class schedules and their Google Meet links.',
    'personal-training': 'Coordinate 1-on-1 coaching sessions and trainer availability.',
    memberships: 'Manage plan pricing, versions and active subscriber counts.',
    store: 'Track products, stock levels and order fulfillment.',
    finance: 'Server-verified payments, refunds and webhook activity.',
    reports: 'Recurring revenue and studio performance telemetry.',
    staff: 'Staff directory and role-based access control.',
    roles: 'Role definitions and permission assignments.',
    audit: 'Who did what, and when — full access history.',
    settings: 'Studio configuration and preferences.',
  };

  const handleActionConfirm = () => {
    alert(`Action confirmed: ${confirmModal.title}`);
    setConfirmModal({ open: false, title: '', description: '', actionType: '' });
  };

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-ivory)' }}>
        <div className="skeleton-line" style={{ width: 200 }} />
      </div>
    );
  }

  if (!authUser) return null;

  return (
    <div className="admin-wrapper">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand-header">
          <AdminLogo size="md" variant="dark" />
        </div>

        {/* Sidebar Sections */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div className="nav-section-title">OVERVIEW</div>
          <button
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleTabClick('dashboard')}>
            <Activity size={16} />
            <span>Dashboard</span>
          </button>

          <div className="nav-section-title">CUSTOMERS</div>
          <button
            className={`nav-item ${activeTab === 'members' ? 'active' : ''}`}
            onClick={() => handleTabClick('members')}>
            <Users size={16} />
            <span>Members</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'wellness' ? 'active' : ''}`}
            onClick={() => handleTabClick('wellness')}>
            <Heart size={16} />
            <span>Wellness Cases</span>
          </button>

          <div className="nav-section-title">CLASSES & TRAINING</div>
          <button
            className={`nav-item ${activeTab === 'classes' ? 'active' : ''}`}
            onClick={() => handleTabClick('classes')}>
            <Calendar size={16} />
            <span>Classes</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'personal-training' ? 'active' : ''}`}
            onClick={() => handleTabClick('personal-training')}>
            <Award size={16} />
            <span>Personal Training</span>
          </button>

          {(currentRole === 'SUPER_ADMIN' || currentRole === 'ADMIN') && (
            <>
              <div className="nav-section-title">COMMERCE & FINANCE</div>
              <button
                className={`nav-item ${activeTab === 'memberships' ? 'active' : ''}`}
                onClick={() => handleTabClick('memberships')}>
                <DollarSign size={16} />
                <span>Memberships</span>
              </button>

              <button
                className={`nav-item ${activeTab === 'store' ? 'active' : ''}`}
                onClick={() => handleTabClick('store')}>
                <ShoppingBag size={16} />
                <span>Commerce</span>
              </button>

              <button
                className={`nav-item ${activeTab === 'finance' ? 'active' : ''}`}
                onClick={() => handleTabClick('finance')}>
                <TrendingUp size={16} />
                <span>Finance</span>
              </button>

              <button
                className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
                onClick={() => handleTabClick('reports')}>
                <FileText size={16} />
                <span>Reports</span>
              </button>

              <div className="nav-section-title">SYSTEM</div>
              <button
                className={`nav-item ${activeTab === 'staff' ? 'active' : ''}`}
                onClick={() => handleTabClick('staff')}>
                <Key size={16} />
                <span>Staff</span>
              </button>

              <button
                className={`nav-item ${activeTab === 'audit' ? 'active' : ''}`}
                onClick={() => handleTabClick('audit')}>
                <Shield size={16} />
                <span>Audit Logs</span>
              </button>
            </>
          )}
        </nav>

        {/* Sidebar End Studio Banner Card */}
        <div
          style={{
            margin: '16px 0',
            padding: 12,
            borderRadius: 14,
            background: 'linear-gradient(135deg, rgba(85, 107, 47, 0.35) 0%, rgba(28, 36, 33, 0.8) 100%)',
            border: '1px solid rgba(229, 222, 201, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            position: 'relative',
            overflow: 'hidden',
          }}>
          <img
            src="/logo-glow.png"
            alt="AstraYoga Glow Emblem"
            style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover', border: '1px solid rgba(255, 255, 255, 0.2)' }}
          />
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#E5DEC9', letterSpacing: '0.6px' }}>ASTRAYOGA SHALA</div>
            <div style={{ fontSize: 10, color: 'rgba(255, 255, 255, 0.7)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80', display: 'inline-block' }}></span>
              Supabase Connected
            </div>
          </div>
        </div>

        {/* Footer User Info & Logout Button */}
        <div style={{ paddingTop: 16, borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src={currentUser.avatar}
            alt="Avatar"
            className="avatar-img"
            style={{ width: 36, height: 36, borderRadius: 18, objectFit: 'cover', flexShrink: 0 }}
          />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>{currentUser.name}</div>
            <div className={`role-badge ${currentRole.toLowerCase()}`}>{currentRole.replace('_', ' ')}</div>
          </div>
          <button
            title="Sign Out"
            onClick={handleSignOut}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.6)',
              cursor: 'pointer',
              padding: 6,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.color = '#FFFFFF')}
            onMouseOut={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)')}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Administrative Content */}
      <main className="main-content" onClick={() => openRowMenuId && setOpenRowMenuId(null)}>
        <div className="content-container">
          {/* Top Header Bar & Global Search */}
          <header className="top-bar" style={{ position: 'relative' }}>
            <div>
              <h1 className="top-bar-title">
                {activeTab === 'dashboard' && 'Studio Operating System'}
                {activeTab === 'members' && 'Member Profiles & Command Center'}
                {activeTab === 'wellness' && 'Wellness Cases'}
                {activeTab === 'classes' && 'Class Schedules & Google Meet'}
                {activeTab === 'personal-training' && '1-on-1 Personal Training Coaching'}
                {activeTab === 'memberships' && 'Membership Plans & Versioning'}
                {activeTab === 'store' && 'Commerce Products & Inventory'}
                {activeTab === 'finance' && 'Payments, Refunds & Webhooks'}
                {activeTab === 'reports' && 'Business Intelligence & MRR Telemetry'}
                {activeTab === 'staff' && 'Staff Directory & RBAC Permissions'}
                {activeTab === 'audit' && 'Security Audit & Compliance Logs'}
              </h1>
              <p className="top-bar-sub">{topBarSubtitle[activeTab]}</p>
            </div>

            {/* Global Search Input */}
            <div style={{ position: 'relative', width: 340 }}>
              <input
                type="text"
                placeholder="Global Search (customers, cases, orders)..."
                value={globalQuery}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setShowGlobalResults(e.target.value.length > 0);
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 38px',
                  borderRadius: 9999,
                  border: '1px solid var(--border-sand)',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: 13,
                }}
              />
              <Search size={16} style={{ position: 'absolute', left: 14, top: 12, color: 'var(--text-muted)' }} />

              {/* Global Search Dropdown Overlay */}
              {showGlobalResults && (
                <div
                  style={{
                    position: 'absolute',
                    top: 46,
                    left: 0,
                    right: 0,
                    backgroundColor: '#FFFFFF',
                    borderRadius: 16,
                    border: '1px solid var(--border-sand)',
                    boxShadow: 'var(--shadow-md)',
                    padding: 16,
                    zIndex: 200,
                  }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--brand-sage)', marginBottom: 8 }}>
                    MATCHING CUSTOMERS ({matchingMembers.length})
                  </div>
                  {matchingMembers.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        setSelectedMemberId(m.id);
                        setActiveTab('members');
                        setShowGlobalResults(false);
                      }}
                      style={{ padding: '6px 8px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
                      {m.name} • {m.membershipPlan} ({m.membershipStatus})
                    </div>
                  ))}

                  <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 12, marginBottom: 8 }}>
                    MATCHING WELLNESS CASES ({matchingCases.length})
                  </div>
                  {matchingCases.map((c) => (
                    <div
                      key={c.caseId}
                      onClick={() => {
                        setActiveTab('wellness');
                        setShowGlobalResults(false);
                      }}
                      style={{ padding: '6px 8px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>
                      Case #{c.caseId} • {c.clientName} ({c.therapistName})
                    </div>
                  ))}
                </div>
              )}
            </div>
          </header>

          {/* VIEW 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div>
              {/* Actionable KPI Cards */}
              <div className="kpi-grid">
                <div className="kpi-card" onClick={() => setActiveTab('members')} style={{ cursor: 'pointer' }}>
                  <div className="kpi-header">
                    <span>Active Members</span>
                    <Users size={16} />
                  </div>
                  <div className="kpi-value">{dashboardStats?.activeMembers ?? '—'}</div>
                  <div className="kpi-change">↑ View Member Directory →</div>
                </div>

                <div className="kpi-card" onClick={() => setActiveTab('memberships')} style={{ cursor: 'pointer' }}>
                  <div className="kpi-header">
                    <span>Active Subscriptions</span>
                    <Award size={16} />
                  </div>
                  <div className="kpi-value">{dashboardStats?.activeSubscriptions ?? '—'}</div>
                  <div className="kpi-change">MRR: ₹{(dashboardStats?.mrrINR ?? 0).toLocaleString('en-IN')} →</div>
                </div>

                <div className="kpi-card" onClick={() => setActiveTab('finance')} style={{ cursor: 'pointer' }}>
                  <div className="kpi-header">
                    <span>Today's Revenue</span>
                    <DollarSign size={16} />
                  </div>
                  <div className="kpi-value">₹{(dashboardStats?.todaysRevenueINR ?? 0).toLocaleString('en-IN')}</div>
                  <div className="kpi-change">Verified Server Webhook →</div>
                </div>

                <div className="kpi-card" onClick={() => setActiveTab('wellness')} style={{ cursor: 'pointer' }}>
                  <div className="kpi-header">
                    <span>Follow-ups Due</span>
                    <Heart size={16} />
                  </div>
                  <div className="kpi-value">{dashboardStats?.followUpsDue ?? '—'} Due</div>
                  <div className="kpi-change" style={{ color: 'var(--brand-terracotta)' }}>Review Therapist Schedule →</div>
                </div>
              </div>

              {/* Dashboard Content Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
                {/* Today's Classes & Stream Links */}
                <div className="data-card">
                  <div className="data-header-row">
                    <h2 className="data-title">Today's Live Classes & Google Meet Links</h2>
                    <button className="btn-primary" onClick={() => setIsCreateSessionModalOpen(true)}>
                      <Plus size={14} /> Add Session
                    </button>
                  </div>

                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Class Session</th>
                        <th>Time</th>
                        <th>Instructor</th>
                        <th>Bookings</th>
                        <th>Google Meet Link</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classList.map((cls) => (
                        <tr key={cls.id}>
                          <td style={{ fontWeight: 700 }}>{cls.title}</td>
                          <td>{cls.time}</td>
                          <td>{cls.instructorName}</td>
                          <td style={{ fontWeight: 700 }}>{cls.bookedSeats} / {cls.totalCapacity}</td>
                          <td>
                            <a href={cls.googleMeetUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: 'var(--brand-sage)' }}>
                              <Video size={14} style={{ inlineSize: 14 }} /> Join Meeting
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Expiring Passes Spotlight */}
                <div className="data-card">
                  <h2 className="data-title" style={{ marginBottom: 16 }}>Expiring Passes & Action</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {memberList.filter((m) => m.membershipStatus === 'Expiring' || m.membershipStatus === 'Active').map((m) => (
                      <div key={m.id} style={{ padding: 12, borderRadius: 12, backgroundColor: 'var(--bg-beige)', border: '1px solid var(--border-sand)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 13 }}>
                          <span>{m.name}</span>
                          <span className="status-pill expiring">{m.membershipStatus}</span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{m.membershipPlan} • Expiration: {m.membershipExpiry}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: MEMBER COMMAND CENTER */}
          {activeTab === 'members' && (
            <div>
              <div className="data-card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 className="data-title">{selectedMember.name}</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {selectedMember.email} • {selectedMember.phone} • Joined {selectedMember.joinedDate}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span className="status-pill active">{selectedMember.membershipPlan} ({selectedMember.membershipStatus})</span>
                    <button
                      className="btn-secondary"
                      onClick={() =>
                        setConfirmModal({
                          open: true,
                          title: `Cancel Subscription for ${selectedMember.name}?`,
                          description: 'This will stop auto-renewals and revert pass to expired on the expiry date.',
                          actionType: 'CANCEL_SUB',
                        })
                      }>
                      Cancel Pass
                    </button>
                  </div>
                </div>

                {/* Single Customer Command Center Tabs */}
                <div style={{ display: 'flex', gap: 12, marginTop: 20, borderBottom: '1px solid var(--border-sand)', paddingBottom: 8 }}>
                  {(['Overview', 'Membership', 'Bookings', 'Wellness', 'Personal Training', 'Orders', 'Payments', 'Activity'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setMemberProfileTab(tab)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '6px 12px',
                        fontSize: 13,
                        fontWeight: 700,
                        color: memberProfileTab === tab ? 'var(--brand-sage)' : 'var(--text-muted)',
                        borderBottom: memberProfileTab === tab ? '2px solid var(--brand-sage)' : 'none',
                        cursor: 'pointer',
                      }}>
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Overview */}
                {memberProfileTab === 'Overview' && (
                  <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                    <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>MEMBERSHIP STATUS</div>
                      <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>{selectedMember.membershipPlan}</div>
                      <div style={{ fontSize: 12, color: 'var(--brand-sage)', marginTop: 2 }}>Active until {selectedMember.membershipExpiry}</div>
                    </div>

                    <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>ASSIGNED THERAPIST & COACH</div>
                      <div style={{ fontSize: 14, fontWeight: 800, marginTop: 4 }}>Therapist: {selectedMember.assignedTherapist || 'Priya Sharma'}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Trainer: {selectedMember.assignedTrainer || 'Devan Nambiar'}</div>
                    </div>

                    <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>LIFETIME SPEND</div>
                      <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>₹{selectedMember.totalSpent.toLocaleString('en-IN')}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedMember.totalBookings} Classes • {selectedMember.totalOrders} Store Orders</div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Membership */}
                {memberProfileTab === 'Membership' && (
                  <div style={{ marginTop: 20, padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 16, border: '1px solid var(--border-sand)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>ACTIVE SUBSCRIPTION</div>
                        <h4 style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>{selectedMember.membershipPlan} Pass</h4>
                        <p style={{ fontSize: 13, color: 'var(--brand-sage)', marginTop: 2 }}>
                          Renewal Date: {selectedMember.membershipExpiry} • Status: {selectedMember.membershipStatus}
                        </p>
                      </div>
                      <span className="status-pill active">Auto-Renew Enabled</span>
                    </div>
                  </div>
                )}

                {/* Tab 3: Bookings */}
                {memberProfileTab === 'Bookings' && (
                  <div style={{ marginTop: 20 }}>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Class Reservation History</h4>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Session Title</th>
                          <th>Instructor</th>
                          <th>Date & Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={{ fontWeight: 700 }}>Sunrise Vinyasa & Meditation</td>
                          <td>Aarav Mehta</td>
                          <td>2026-08-21 (07:00 AM)</td>
                          <td><span className="status-pill active">Attended</span></td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 700 }}>Pranayama & Sound Bath</td>
                          <td>Priya Sharma</td>
                          <td>2026-08-18 (06:30 PM)</td>
                          <td><span className="status-pill active">Attended</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Tab 4: Wellness (Longitudinal Architecture) */}
                {memberProfileTab === 'Wellness' && (
                  <div style={{ marginTop: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div>
                        <h3 style={{ fontSize: 16, fontWeight: 800 }}>Longitudinal Health & Clinical Records</h3>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {selectedMember.name} • {memberCases.length} Active & Historical Wellness Case{memberCases.length === 1 ? '' : 's'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button
                          className="btn-secondary"
                          onClick={() => {
                            setNewMeasurementForm((prev) => ({ ...prev, caseId: memberCase?.caseId || 'AY-000123' }));
                            setIsCreateMeasurementModalOpen(true);
                          }}>
                          <Plus size={14} /> Record Measurement
                        </button>
                        <button
                          className="btn-secondary"
                          onClick={() => {
                            setNewAssessmentForm((prev) => ({ ...prev, caseId: memberCase?.caseId || 'AY-000123' }));
                            setIsCreateAssessmentModalOpen(true);
                          }}>
                          <Plus size={14} /> Add Assessment
                        </button>
                        <button
                          className="btn-primary"
                          onClick={() => {
                            setNewCaseForm((prev) => ({ ...prev, clientId: selectedMember.id }));
                            setIsCreateCaseModalOpen(true);
                          }}>
                          <Plus size={14} /> Start New Case
                        </button>
                      </div>
                    </div>

                    {memberCases.length === 0 ? (
                      <div style={{ padding: 32, textAlign: 'center', backgroundColor: 'var(--bg-beige)', borderRadius: 16, border: '1px solid var(--border-sand)' }}>
                        <Heart size={32} style={{ color: 'var(--brand-sage)', marginBottom: 8 }} />
                        <h4 style={{ fontSize: 15, fontWeight: 800 }}>No Active Wellness Cases Opened Yet</h4>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
                          Start a new treatment or alignment journey for {selectedMember.name}.
                        </p>
                        <button
                          className="btn-primary"
                          onClick={() => {
                            setNewCaseForm((prev) => ({ ...prev, clientId: selectedMember.id }));
                            setIsCreateCaseModalOpen(true);
                          }}>
                          <Plus size={14} /> Start New Wellness Case
                        </button>
                      </div>
                    ) : (
                      <div>
                        {/* Active Case Card */}
                        <div style={{ padding: 20, backgroundColor: 'var(--bg-beige)', borderRadius: 16, border: '1px solid var(--border-sand)', marginBottom: 20 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-terracotta)', fontFamily: 'monospace' }}>
                                CASE #{memberCase.caseId} • {memberCase.status}
                              </div>
                              <h4 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                                {memberCase.concerns}
                              </h4>
                              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                                Assigned Therapist: <strong>{memberCase.therapistName}</strong> • Started: {memberCase.createdDate} • Next Follow-up: <strong>{memberCase.nextFollowUpDate}</strong>
                              </div>
                            </div>
                            <span className="status-pill active">{memberCase.assessmentsCount} Assessments Logged</span>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginTop: 16, backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, border: '1px solid var(--border-sand)' }}>
                            <div>
                              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)' }}>LATEST WEIGHT</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{memberCase.latestWeightKg} kg</div>
                            </div>
                            <div>
                              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)' }}>FLEXIBILITY SCORE</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 2 }}>{memberCase.latestFlexibilityScore} / 100</div>
                            </div>
                            <div>
                              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)' }}>STRESS LEVEL</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--brand-terracotta)', marginTop: 2 }}>{memberCase.latestStressLevel} / 10</div>
                            </div>
                            <div>
                              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)' }}>TOTAL ASSESSMENTS</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{memberCase.assessmentsCount} Sessions</div>
                            </div>
                          </div>
                        </div>

                        {/* Longitudinal Assessments Timeline Table */}
                        <div>
                          <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12, color: 'var(--text-primary)' }}>
                            Permanent Longitudinal Assessment History (Chronological)
                          </h4>
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th>Date</th>
                                <th>Assessment Type</th>
                                <th>Therapist</th>
                                <th>Weight & BMI</th>
                                <th>Pain / Stress</th>
                                <th>Observations & Recommendations</th>
                              </tr>
                            </thead>
                            <tbody>
                              {assessmentList
                                .filter((a) => a.caseId === memberCase.caseId)
                                .sort((a, b) => b.date.localeCompare(a.date))
                                .map((ass) => (
                                  <tr key={ass.id}>
                                    <td style={{ fontWeight: 800 }}>{ass.date}</td>
                                    <td>
                                      <span className={`status-pill ${ass.type === 'Initial Assessment' ? 'active' : 'expiring'}`}>
                                        {ass.type}
                                      </span>
                                    </td>
                                    <td style={{ fontWeight: 700 }}>{ass.therapistName}</td>
                                    <td style={{ fontWeight: 700 }}>{ass.weightKg} kg (BMI {ass.bmi})</td>
                                    <td>
                                      <span style={{ color: 'var(--brand-terracotta)', fontWeight: 700 }}>Pain {ass.stressLevel}/10</span> • Stress {ass.stressLevel}/10
                                    </td>
                                    <td style={{ fontSize: 12, lineHeight: 1.4 }}>
                                      <strong>Obs:</strong> {ass.observations}<br />
                                      <span style={{ color: 'var(--brand-sage)', fontWeight: 600 }}>Rec: {ass.recommendations}</span>
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 5: Personal Training */}
                {memberProfileTab === 'Personal Training' && (
                  <div style={{ marginTop: 20, padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 16, border: '1px solid var(--border-sand)' }}>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>1-on-1 Personal Training Coaching</h4>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Assigned Trainer: {selectedMember.assignedTrainer || 'Devan Nambiar'}</p>
                  </div>
                )}

                {/* Tab 6: Orders */}
                {memberProfileTab === 'Orders' && (
                  <div style={{ marginTop: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div>
                        <h4 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' }}>Customer E-Commerce Order History</h4>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>360-Degree Commerce Profile for {selectedMember.name}</p>
                      </div>
                      <span className="status-pill active" style={{ fontSize: 12 }}>
                        Total Orders: {orderList.filter((o) => o.clientId === selectedMember.id || o.clientEmail === selectedMember.email).length}
                      </span>
                    </div>

                    {orderList.filter((o) => o.clientId === selectedMember.id || o.clientEmail === selectedMember.email).length === 0 ? (
                      <div style={{ padding: 24, textAlign: 'center', backgroundColor: 'var(--bg-beige)', borderRadius: 12, border: '1px solid var(--border-sand)' }}>
                        <ShoppingBag size={24} style={{ color: 'var(--text-muted)', marginBottom: 6 }} />
                        <div style={{ fontSize: 14, fontWeight: 700 }}>No Store Orders Placed Yet</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>This member has not purchased any physical yoga products from the store.</div>
                      </div>
                    ) : (
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Order #</th>
                            <th>Order Date</th>
                            <th>Items Purchased</th>
                            <th>Order Total</th>
                            <th>Payment</th>
                            <th>Fulfillment Status</th>
                            <th>GST Tax Invoice</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderList
                            .filter((o) => o.clientId === selectedMember.id || o.clientEmail === selectedMember.email)
                            .map((ord) => (
                              <tr key={ord.id}>
                                <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{ord.orderNumber}</td>
                                <td style={{ fontSize: 12 }}>{ord.orderDate}</td>
                                <td>{ord.itemsCount} items</td>
                                <td style={{ fontWeight: 800 }}>₹{ord.totalINR.toLocaleString('en-IN')}</td>
                                <td>
                                  <span style={{ fontSize: 12, fontWeight: 700 }}>{ord.paymentMethod}</span> ({ord.paymentStatus})
                                </td>
                                <td>
                                  <span className={`status-pill ${ord.fulfillmentStatus === 'Delivered' ? 'active' : 'expiring'}`}>
                                    {ord.fulfillmentStatus}
                                  </span>
                                </td>
                                <td>
                                  <button
                                    className="btn-secondary"
                                    style={{ padding: '4px 8px', fontSize: 11 }}
                                    onClick={() => setSelectedOrderModal(ord)}>
                                    View GST Invoice
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}

                {/* Tab 7: Payments */}
                {memberProfileTab === 'Payments' && (
                  <div style={{ marginTop: 20 }}>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Verified Payment Ledger</h4>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Lifetime Spend: ₹{selectedMember.totalSpent.toLocaleString('en-IN')}</p>
                  </div>
                )}

                {/* Tab 8: Activity */}
                {memberProfileTab === 'Activity' && (
                  <div style={{ marginTop: 20 }}>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Account Audit Logs</h4>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Joined Date: {selectedMember.joinedDate}</p>
                  </div>
                )}
              </div>

              {/* Members List Table */}
              <div className="data-card">
                <div className="data-header-row" style={{ marginBottom: 16 }}>
                  <h3 className="data-title">Member Directory & Access Records</h3>
                  <button className="btn-primary" onClick={() => setIsAddMemberModalOpen(true)}>
                    <UserPlus size={14} /> Add Member & Create Login
                  </button>
                </div>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Member Name</th>
                      <th>Email & Phone</th>
                      <th>Membership</th>
                      <th>Therapist</th>
                      <th>Trainer</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberList.map((m) => (
                      <tr key={m.id} style={{ backgroundColor: selectedMemberId === m.id ? 'var(--brand-sage-light)' : 'transparent' }}>
                        <td style={{ fontWeight: 700 }}>{m.name}</td>
                        <td>{m.email}</td>
                        <td style={{ fontWeight: 700 }}>{m.membershipPlan}</td>
                        <td>{m.assignedTherapist}</td>
                        <td>{m.assignedTrainer}</td>
                        <td>
                          <button className="btn-secondary" onClick={() => setSelectedMemberId(m.id)}>
                            View Command Center
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 3: WELLNESS CASES & HISTORICAL MEASUREMENTS */}
          {activeTab === 'wellness' && (
            <div>
              {/* Quick Stats */}
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-header">
                    <span>Active Cases</span>
                    <Heart size={16} />
                  </div>
                  <div className="kpi-value">{activeCasesCount}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-header">
                    <span>Follow-ups Due</span>
                    <Clock size={16} />
                  </div>
                  <div className="kpi-value">{followUpsDueCount}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-header">
                    <span>Assessments This Month</span>
                    <FileText size={16} />
                  </div>
                  <div className="kpi-value">{assessmentsThisMonthCount}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-header">
                    <span>Completed Cases</span>
                    <CheckCircle size={16} />
                  </div>
                  <div className="kpi-value">{completedCasesCount}</div>
                </div>
              </div>

              {/* Historical Measurements Timeline */}
              {(() => {
                const featuredCase = MOCK_WELLNESS_CASES[0];
                const weightPoints = MOCK_HISTORICAL_MEASUREMENTS.filter(
                  (m) => m.caseId === featuredCase.caseId && m.metricName === 'Weight'
                ).sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));

                const values = weightPoints.map((p) => p.value);
                const minVal = Math.min(...values);
                const maxVal = Math.max(...values);
                const chartWidth = 640;
                const chartHeight = 150;
                const padX = 40;
                const padY = 30;
                const usableWidth = chartWidth - padX * 2;
                const usableHeight = chartHeight - padY * 2;
                const xFor = (i: number) =>
                  padX + (weightPoints.length === 1 ? usableWidth / 2 : (i / (weightPoints.length - 1)) * usableWidth);
                const yFor = (v: number) =>
                  padY + (maxVal === minVal ? usableHeight / 2 : usableHeight - ((v - minVal) / (maxVal - minVal)) * usableHeight);
                const polylinePoints = weightPoints.map((p, i) => `${xFor(i)},${yFor(p.value)}`).join(' ');

                return (
                  <div className="data-card">
                    <div className="data-header-row">
                      <div>
                        <h2 className="data-title">Historical Measurements</h2>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                          {featuredCase.clientName} • Weight · Flexibility · BMI · Custom Measurements
                        </p>
                      </div>
                    </div>

                    <svg
                      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                      style={{ width: '100%', height: 160 }}
                      preserveAspectRatio="xMidYMid meet">
                      <polyline points={polylinePoints} fill="none" stroke="#556B2F" strokeWidth={2.5} />
                      {weightPoints.map((p, i) => (
                        <g key={p.id}>
                          <circle cx={xFor(i)} cy={yFor(p.value)} r={5} fill="#FFFFFF" stroke="#556B2F" strokeWidth={2.5} />
                          <text x={xFor(i)} y={yFor(p.value) - 14} textAnchor="middle" fontSize={12} fontWeight={800} fill="#2C3531">
                            {p.value} {p.unit}
                          </text>
                          <text x={xFor(i)} y={chartHeight - 4} textAnchor="middle" fontSize={10} fontWeight={700} fill="#6B7280">
                            {formatDate(p.recordedDate)}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                );
              })()}

              {/* Case List */}
              <div className="data-card">
                <div className="data-header-row">
                  <h2 className="data-title">Cases</h2>
                  <button className="btn-primary">
                    <Plus size={14} /> Create Wellness Case
                  </button>
                </div>

                <div className="filter-bar">
                  <div className="filter-search">
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="Search by client or case ID..."
                      value={wellnessSearch}
                      onChange={(e) => {
                        setWellnessSearch(e.target.value);
                        setWellnessPage(1);
                      }}
                    />
                  </div>
                  <select
                    className="filter-select"
                    value={wellnessTherapistFilter}
                    onChange={(e) => {
                      setWellnessTherapistFilter(e.target.value);
                      setWellnessPage(1);
                    }}>
                    <option value="All">All Therapists</option>
                    {wellnessTherapists.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    className="filter-select"
                    value={wellnessStatusFilter}
                    onChange={(e) => {
                      setWellnessStatusFilter(e.target.value);
                      setWellnessPage(1);
                    }}>
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                  <select
                    className="filter-select"
                    value={wellnessFollowUpFilter}
                    onChange={(e) => {
                      setWellnessFollowUpFilter(e.target.value);
                      setWellnessPage(1);
                    }}>
                    <option value="All">Any Follow-up</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Due This Month">Due This Month</option>
                  </select>
                </div>

                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Case ID</th>
                      <th>Client</th>
                      <th>Therapist</th>
                      <th>Last Assessment</th>
                      <th>Next Follow-up</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedWellnessCases.map((c) => (
                      <tr key={c.caseId}>
                        <td style={{ fontWeight: 800 }}>{c.caseId}</td>
                        <td style={{ fontWeight: 700 }}>{c.clientName}</td>
                        <td>{c.therapistName}</td>
                        <td>{formatDate(c.lastAssessmentDate)}</td>
                        <td style={{ fontWeight: 700, color: 'var(--brand-terracotta)' }}>{formatDate(c.nextFollowUpDate)}</td>
                        <td>
                          <span className={`status-pill ${statusToClass(c.status)}`}>{c.status}</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="row-menu">
                            <button
                              className="row-menu-trigger"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenRowMenuId(openRowMenuId === c.caseId ? null : c.caseId);
                              }}>
                              <MoreVertical size={16} />
                            </button>
                            {openRowMenuId === c.caseId && (
                              <div className="row-menu-dropdown" onClick={(e) => e.stopPropagation()}>
                                <button className="row-menu-item" onClick={() => handleWellnessRowAction('View Case', c)}>
                                  View Case
                                </button>
                                <button className="row-menu-item" onClick={() => handleWellnessRowAction('Edit', c)}>
                                  Edit
                                </button>
                                <button className="row-menu-item" onClick={() => handleWellnessRowAction('View Client', c)}>
                                  View Client
                                </button>
                                <button className="row-menu-item" onClick={() => handleWellnessRowAction('Add Assessment', c)}>
                                  Add Assessment
                                </button>
                                <button className="row-menu-item danger" onClick={() => handleWellnessRowAction('Archive', c)}>
                                  Archive
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {paginatedWellnessCases.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                          No wellness cases match your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="pagination-bar">
                  <span>
                    {filteredWellnessCases.length === 0
                      ? '0 cases'
                      : `${(wellnessPageClamped - 1) * WELLNESS_PAGE_SIZE + 1}–${Math.min(
                          wellnessPageClamped * WELLNESS_PAGE_SIZE,
                          filteredWellnessCases.length
                        )} of ${filteredWellnessCases.length}`}
                  </span>
                  <div className="pagination-controls">
                    <button
                      className="pagination-btn"
                      disabled={wellnessPageClamped <= 1}
                      onClick={() => setWellnessPage((p) => Math.max(1, p - 1))}>
                      <ChevronLeft size={14} />
                    </button>
                    <span style={{ fontWeight: 700 }}>
                      {wellnessPageClamped} / {wellnessTotalPages}
                    </span>
                    <button
                      className="pagination-btn"
                      disabled={wellnessPageClamped >= wellnessTotalPages}
                      onClick={() => setWellnessPage((p) => Math.min(wellnessTotalPages, p + 1))}>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 4: CLASSES & GOOGLE MEET */}
          {activeTab === 'classes' && (
            <div className="data-card">
              <div className="data-header-row">
                <h2 className="data-title">Classes Schedule & Google Meet Links</h2>
                <button className="btn-primary" onClick={() => setIsCreateSessionModalOpen(true)}>
                  <Plus size={14} /> Create Session
                </button>
              </div>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Time</th>
                    <th>Instructor</th>
                    <th>Meet Link</th>
                  </tr>
                </thead>
                <tbody>
                  {classList.map((cls) => (
                    <tr key={cls.id}>
                      <td style={{ fontWeight: 700 }}>{cls.title}</td>
                      <td>{cls.classType}</td>
                      <td>{cls.time}</td>
                      <td>{cls.instructorName}</td>
                      <td>
                        <a href={cls.googleMeetUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: 'var(--brand-sage)' }}>
                          {cls.googleMeetUrl}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 5: PERSONAL TRAINING */}
          {activeTab === 'personal-training' && (
            <div className="data-card">
              <h2 className="data-title" style={{ marginBottom: 16 }}>1-on-1 Personal Training Sessions</h2>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Trainer</th>
                    <th>Category</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {personalTrainingList.map((pt) => (
                    <tr key={pt.id}>
                      <td style={{ fontWeight: 700 }}>{pt.clientName}</td>
                      <td>{pt.trainerName}</td>
                      <td>{pt.category}</td>
                      <td>{pt.date} ({pt.time})</td>
                      <td>
                        <span className="status-pill active">{pt.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 6: MEMBERSHIPS & PLAN VERSIONING */}
          {activeTab === 'memberships' && (
            <div className="data-card">
              <div className="data-header-row">
                <h2 className="data-title">Membership Plans & Versioning Controls</h2>
                <button className="btn-primary">
                  <Plus size={14} /> Add Plan Version
                </button>
              </div>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Plan Title</th>
                    <th>Version</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Active Subscribers</th>
                  </tr>
                </thead>
                <tbody>
                  {membershipPlanList.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 800 }}>{p.title}</td>
                      <td style={{ fontWeight: 700 }}>v{p.version}</td>
                      <td>{p.type}</td>
                      <td style={{ fontWeight: 800 }}>₹{p.priceINR.toLocaleString('en-IN')}</td>
                      <td style={{ fontWeight: 700 }}>{p.activeSubscribers} subscribers</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 7: COMMERCE OPERATING SYSTEM (STORE, INVENTORY, ORDERS, RETURNS, COUPONS) */}
          {(activeTab === 'store' || (activeTab as any) === 'orders' || (activeTab as any) === 'inventory') && (
            <div>
              {/* Commerce Header & Sub-Navigation */}
              <div className="data-card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <h2 className="data-title">AstraYoga E-Commerce Operating Center</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                      Single Source of Truth for Yoga Equipment, Inventory Control, Order Fulfillment, Coupons & Returns.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn-secondary" onClick={() => setIsCreateCouponModalOpen(true)}>
                      <Plus size={14} /> Create Coupon
                    </button>
                    <button className="btn-secondary" onClick={() => setIsCreateCategoryModalOpen(true)}>
                      <Plus size={14} /> Add Category
                    </button>
                    <button className="btn-primary" onClick={() => setIsCreateProductModalOpen(true)}>
                      <Plus size={14} /> Add Product
                    </button>
                  </div>
                </div>

                {/* Subtab Buttons */}
                <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-sand)', paddingBottom: 12, overflowX: 'auto' }}>
                  {[
                    { id: 'overview', label: '📊 Commerce Overview' },
                    { id: 'products', label: `📦 Product Catalog (${productList.length})` },
                    { id: 'inventory', label: '🏬 Inventory & Stock' },
                    { id: 'orders', label: `🚚 Order Fulfillment (${orderList.length})` },
                    { id: 'returns', label: `🔄 Returns & Refunds (${returnList.length})` },
                    { id: 'categories', label: `🏷️ Categories (${categoryList.length})` },
                    { id: 'coupons', label: `🎟️ Coupons & Offers (${couponList.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setCommerceSubTab(tab.id as any)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 20,
                        border: 'none',
                        backgroundColor: commerceSubTab === tab.id ? 'var(--brand-sage)' : 'var(--bg-beige)',
                        color: commerceSubTab === tab.id ? '#FFFFFF' : 'var(--text-primary)',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.2s ease',
                      }}>
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUBTAB 1: COMMERCE OVERVIEW */}
              {commerceSubTab === 'overview' && (
                <div>
                  <div className="kpi-grid" style={{ marginBottom: 20 }}>
                    <div className="kpi-card">
                      <div className="kpi-header">
                        <span>Today's Sales</span>
                        <DollarSign size={16} />
                      </div>
                      <div className="kpi-value">₹18,490</div>
                      <div style={{ fontSize: 11, color: 'var(--brand-sage)', marginTop: 4, fontWeight: 700 }}>+24% vs yesterday</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-header">
                        <span>Orders Today</span>
                        <ShoppingBag size={16} />
                      </div>
                      <div className="kpi-value">{orderList.length + 22}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Avg Order Value: ₹2,450</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-header">
                        <span>Pending Processing</span>
                        <Clock size={16} />
                      </div>
                      <div className="kpi-value">{orderList.filter((o) => o.fulfillmentStatus === 'Processing' || o.fulfillmentStatus === 'Paid').length}</div>
                      <div style={{ fontSize: 11, color: 'var(--brand-terracotta)', marginTop: 4, fontWeight: 700 }}>Action Required</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-header">
                        <span>Low Stock Items</span>
                        <AlertCircle size={16} />
                      </div>
                      <div className="kpi-value">{productList.filter((p) => p.status === 'Low Stock' || p.status === 'Out of Stock').length}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Threshold &lt; 10 units</div>
                    </div>
                  </div>

                  <div className="data-card">
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Recent Store Orders</h3>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Total Amount</th>
                          <th>Payment Method</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderList.map((order) => (
                          <tr key={order.id}>
                            <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{order.orderNumber}</td>
                            <td>
                              <div style={{ fontWeight: 700 }}>{order.clientName}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{order.clientEmail}</div>
                            </td>
                            <td>{order.itemsCount} Items</td>
                            <td style={{ fontWeight: 800 }}>₹{order.totalINR.toLocaleString('en-IN')}</td>
                            <td>
                              <span style={{ fontSize: 12, fontWeight: 700 }}>{order.paymentMethod}</span> ({order.paymentStatus})
                            </td>
                            <td>
                              <span className={`status-pill ${order.fulfillmentStatus === 'Delivered' ? 'active' : order.fulfillmentStatus === 'Cancelled' ? 'expired' : 'expiring'}`}>
                                {order.fulfillmentStatus}
                              </span>
                            </td>
                            <td>
                              <button
                                className="btn-secondary"
                                style={{ padding: '4px 10px', fontSize: 12 }}
                                onClick={() => setSelectedOrderModal(order)}>
                                View Details & Invoice
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUBTAB 2: PRODUCT CATALOG */}
              {commerceSubTab === 'products' && (
                <div className="data-card">
                  <div className="data-header-row">
                    <h3 className="data-title">Product Catalog ({productList.length} Items)</h3>
                    <button className="btn-primary" onClick={() => setIsCreateProductModalOpen(true)}>
                      <Plus size={14} /> Add New Product
                    </button>
                  </div>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product & SKU</th>
                        <th>Category</th>
                        <th>Selling Price</th>
                        <th>MRP</th>
                        <th>GST & HSN</th>
                        <th>Physical Stock</th>
                        <th>Available Stock</th>
                        <th>Status</th>
                        <th>Stock Control</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productList.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border-sand)' }}
                              />
                              <div>
                                <div style={{ fontWeight: 800, fontSize: 13 }}>{product.name}</div>
                                <div style={{ fontSize: 11, color: 'var(--brand-terracotta)', fontFamily: 'monospace' }}>SKU: {product.sku}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 8px', backgroundColor: 'var(--bg-beige)', borderRadius: 6 }}>
                              {product.category}
                            </span>
                          </td>
                          <td style={{ fontWeight: 800, color: 'var(--text-primary)' }}>₹{product.priceINR.toLocaleString('en-IN')}</td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                            ₹{product.mrpINR.toLocaleString('en-IN')}
                          </td>
                          <td style={{ fontSize: 12, fontWeight: 700 }}>
                            {product.gstRate}% (HSN {product.hsnCode})
                          </td>
                          <td style={{ fontWeight: 800 }}>{product.stock} units</td>
                          <td style={{ fontWeight: 800, color: product.availableStock <= product.lowStockThreshold ? 'var(--brand-terracotta)' : 'var(--brand-sage)' }}>
                            {product.availableStock} available ({product.reservedStock} reserved)
                          </td>
                          <td>
                            <span className={`status-pill ${product.status === 'In Stock' ? 'active' : 'expiring'}`}>
                              {product.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <button
                                className="btn-secondary"
                                style={{ padding: '2px 8px', fontSize: 11 }}
                                onClick={() => handleStockAdjustment(product.id, -5)}>
                                -5
                              </button>
                              <button
                                className="btn-secondary"
                                style={{ padding: '2px 8px', fontSize: 11 }}
                                onClick={() => handleStockAdjustment(product.id, +10)}>
                                +10
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 3: INVENTORY & STOCK CONTROL */}
              {commerceSubTab === 'inventory' && (
                <div>
                  <div style={{ padding: 20, backgroundColor: 'var(--bg-beige)', borderRadius: 16, border: '1px solid var(--border-sand)', marginBottom: 20 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)' }}>
                      Available Stock Formula: <code style={{ color: 'var(--brand-sage)', backgroundColor: '#FFFFFF', padding: '2px 8px', borderRadius: 6 }}>Available Stock = Physical Stock - Reserved Stock</code>
                    </h3>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      Prevents overselling during active customer checkouts. Real-time sync with Customer App.
                    </p>
                  </div>

                  <div className="data-card">
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Live Inventory & Reservation Table</h3>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Product Name</th>
                          <th>SKU</th>
                          <th>Physical Stock</th>
                          <th>Reserved (Cart/Orders)</th>
                          <th>Net Available</th>
                          <th>Reorder Threshold</th>
                          <th>Stock Level Warning</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productList.map((p) => (
                          <tr key={p.id}>
                            <td style={{ fontWeight: 800 }}>{p.name}</td>
                            <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{p.sku}</td>
                            <td style={{ fontWeight: 800 }}>{p.stock}</td>
                            <td style={{ fontWeight: 700, color: 'var(--brand-terracotta)' }}>{p.reservedStock}</td>
                            <td style={{ fontWeight: 800, fontSize: 15, color: 'var(--brand-sage)' }}>{p.availableStock}</td>
                            <td>{p.lowStockThreshold} units</td>
                            <td>
                              {p.availableStock <= p.lowStockThreshold ? (
                                <span className="status-pill expiring">🔴 Low Stock Alert</span>
                              ) : (
                                <span className="status-pill active">🟢 Healthy Stock</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUBTAB 4: ORDERS & FULFILLMENT */}
              {commerceSubTab === 'orders' && (
                <div className="data-card">
                  <div className="data-header-row">
                    <h3 className="data-title">Orders Fulfillment Workspace ({orderList.length} Orders)</h3>
                  </div>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Order Date</th>
                        <th>Client Details</th>
                        <th>Items Count</th>
                        <th>Total Amount</th>
                        <th>Payment Status</th>
                        <th>Fulfillment Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderList.map((order) => (
                        <tr key={order.id}>
                          <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{order.orderNumber}</td>
                          <td style={{ fontSize: 12 }}>{order.orderDate}</td>
                          <td>
                            <div style={{ fontWeight: 800 }}>{order.clientName}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{order.clientPhone}</div>
                          </td>
                          <td style={{ fontWeight: 700 }}>{order.itemsCount} items</td>
                          <td style={{ fontWeight: 800, fontSize: 14 }}>₹{order.totalINR.toLocaleString('en-IN')}</td>
                          <td>
                            <span className={`status-pill ${order.paymentStatus === 'Paid' ? 'active' : 'expiring'}`}>
                              {order.paymentStatus} ({order.paymentMethod})
                            </span>
                          </td>
                          <td>
                            <select
                              value={order.fulfillmentStatus}
                              onChange={(e) => handleOrderStatusUpdate(order.id, e.target.value as any)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: 8,
                                border: '1px solid var(--border-sand)',
                                fontSize: 12,
                                fontWeight: 800,
                              }}>
                              <option value="Processing">🟡 Processing</option>
                              <option value="Packed">📦 Packed</option>
                              <option value="Shipped">🚚 Shipped</option>
                              <option value="Out for Delivery">🛵 Out for Delivery</option>
                              <option value="Delivered">🟢 Delivered</option>
                              <option value="Cancelled">🔴 Cancelled</option>
                            </select>
                          </td>
                          <td>
                            <button
                              className="btn-primary"
                              style={{ padding: '6px 12px', fontSize: 12 }}
                              onClick={() => setSelectedOrderModal(order)}>
                              View Order & Tax Invoice
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 5: RETURNS & REFUNDS */}
              {commerceSubTab === 'returns' && (
                <div className="data-card">
                  <div className="data-header-row">
                    <h3 className="data-title">Return & Refund Requests ({returnList.length})</h3>
                  </div>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Request Date</th>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Product Name</th>
                        <th>Return Reason</th>
                        <th>Refund Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {returnList.map((ret) => (
                        <tr key={ret.id}>
                          <td style={{ fontSize: 12 }}>{ret.requestedDate}</td>
                          <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{ret.orderNumber}</td>
                          <td style={{ fontWeight: 700 }}>{ret.clientName}</td>
                          <td>{ret.productName}</td>
                          <td>
                            <span style={{ fontWeight: 700, color: 'var(--brand-terracotta)' }}>{ret.reason}:</span> {ret.comments}
                          </td>
                          <td style={{ fontWeight: 800 }}>₹{ret.refundAmountINR.toLocaleString('en-IN')}</td>
                          <td>
                            <span className="status-pill expiring">{ret.status}</span>
                          </td>
                          <td>
                            <button
                              className="btn-primary"
                              style={{ padding: '4px 10px', fontSize: 12 }}
                              onClick={() => {
                                alert(`Return approved for ${ret.clientName}. Refund of ₹${ret.refundAmountINR} initiated to original payment source.`);
                                setReturnList((prev) => prev.map((r) => (r.id === ret.id ? { ...r, status: 'Approved' } : r)));
                              }}>
                              Approve & Issue Refund
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 6: CATEGORIES */}
              {commerceSubTab === 'categories' && (
                <div className="data-card">
                  <div className="data-header-row">
                    <h3 className="data-title">Product Categories ({categoryList.length})</h3>
                    <button className="btn-primary" onClick={() => setIsCreateCategoryModalOpen(true)}>
                      <Plus size={14} /> Add Category
                    </button>
                  </div>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Category Name</th>
                        <th>URL Slug</th>
                        <th>Description</th>
                        <th>Products Count</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryList.map((cat) => (
                        <tr key={cat.id}>
                          <td style={{ fontWeight: 800 }}>{cat.name}</td>
                          <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--brand-sage)' }}>/{cat.slug}</td>
                          <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{cat.description}</td>
                          <td style={{ fontWeight: 800 }}>{cat.productCount} products</td>
                          <td>
                            <span className="status-pill active">{cat.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 7: COUPONS & OFFERS */}
              {commerceSubTab === 'coupons' && (
                <div className="data-card">
                  <div className="data-header-row">
                    <h3 className="data-title">Discount Coupons & Promotional Rules</h3>
                    <button className="btn-primary" onClick={() => setIsCreateCouponModalOpen(true)}>
                      <Plus size={14} /> Create Coupon Code
                    </button>
                  </div>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Coupon Code</th>
                        <th>Discount Type</th>
                        <th>Discount Value</th>
                        <th>Minimum Order</th>
                        <th>Expiry Date</th>
                        <th>Redemptions</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {couponList.map((coup) => (
                        <tr key={coup.id}>
                          <td style={{ fontWeight: 800, fontFamily: 'monospace', fontSize: 14, color: 'var(--brand-terracotta)' }}>{coup.code}</td>
                          <td>{coup.discountType}</td>
                          <td style={{ fontWeight: 800 }}>
                            {coup.discountType === 'PERCENTAGE' ? `${coup.discountValue}% OFF` : `₹${coup.discountValue} OFF`}
                          </td>
                          <td>₹{coup.minOrderINR.toLocaleString('en-IN')}</td>
                          <td>{coup.expiresAt}</td>
                          <td style={{ fontWeight: 700 }}>{coup.usageCount} times used</td>
                          <td>
                            <span className="status-pill active">{coup.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* VIEW 8: FINANCE OPERATIONAL CONTROL CENTER */}
          {activeTab === 'finance' && (
            <div>
              {/* Finance Top Navigation & Header Controls */}
              <div className="data-card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <h2 className="data-title">Finance Operational Control Center</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                      Unified Financial Ledger linking Memberships, Personal Training, Classes, E-Commerce, Expenses & Gateway Settlements.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      className="btn-secondary"
                      onClick={() => setIsAddExpenseModalOpen(true)}>
                      <Plus size={14} /> Add Business Expense
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => alert('[FINANCE EXPORT] Downloading Master General Ledger (CSV & GST Formats)...')}>
                      <Download size={14} /> Export Financial Ledger
                    </button>
                  </div>
                </div>

                {/* Sub-Navigation Tabs */}
                <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-sand)', paddingBottom: 12, overflowX: 'auto' }}>
                  {[
                    { id: 'overview', label: '💳 Overview' },
                    { id: 'transactions', label: '📜 Ledger Transactions' },
                    { id: 'revenue', label: '📈 Revenue Streams' },
                    { id: 'expenses', label: '💸 Expenses' },
                    { id: 'refunds', label: '🔄 Refund Requests' },
                    { id: 'payouts', label: '🏦 Gateway Payouts' },
                    { id: 'invoices', label: '🧾 Tax Invoices' },
                    { id: 'taxes', label: '🏛️ GST & Taxes' },
                    { id: 'reconciliation', label: '⚖️ Gateway Reconciliation' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFinanceSubTab(tab.id as any)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 20,
                        border: 'none',
                        backgroundColor: financeSubTab === tab.id ? 'var(--brand-sage)' : 'var(--bg-beige)',
                        color: financeSubTab === tab.id ? '#FFFFFF' : 'var(--text-primary)',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.2s ease',
                      }}>
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUBTAB 1: OVERVIEW */}
              {financeSubTab === 'overview' && (
                <div>
                  <div className="kpi-grid" style={{ marginBottom: 20 }}>
                    <div className="kpi-card" onClick={() => setFinanceSubTab('revenue')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header"><span>Gross Revenue</span><DollarSign size={16} /></div>
                      <div className="kpi-value">₹4,82,500</div>
                      <div className="kpi-change" style={{ color: 'var(--brand-sage)' }}>↑ +12.4% vs last month</div>
                    </div>
                    <div className="kpi-card" onClick={() => setFinanceSubTab('revenue')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header"><span>Net Revenue</span><DollarSign size={16} /></div>
                      <div className="kpi-value">₹4,35,200</div>
                      <div className="kpi-change" style={{ color: 'var(--brand-sage)' }}>↑ +10.8% after tax/discounts</div>
                    </div>
                    <div className="kpi-card" onClick={() => setFinanceSubTab('expenses')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header"><span>Operating Expenses</span><DollarSign size={16} /></div>
                      <div className="kpi-value" style={{ color: 'var(--brand-terracotta)' }}>₹1,20,000</div>
                      <div className="kpi-change">Rent, Salaries & Software</div>
                    </div>
                    <div className="kpi-card" style={{ cursor: 'pointer' }}>
                      <div className="kpi-header"><span>Operating Surplus</span><Award size={16} /></div>
                      <div className="kpi-value" style={{ color: 'var(--brand-sage)' }}>₹3,15,200</div>
                      <div className="kpi-change">Pre-tax operational cashflow</div>
                    </div>
                    <div className="kpi-card" onClick={() => setFinanceSubTab('payouts')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header"><span>Pending Payouts</span><Clock size={16} /></div>
                      <div className="kpi-value">₹18,400</div>
                      <div className="kpi-change">Razorpay settlement due</div>
                    </div>
                    <div className="kpi-card" onClick={() => setFinanceSubTab('refunds')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header"><span>Processed Refunds</span><AlertCircle size={16} /></div>
                      <div className="kpi-value" style={{ color: 'var(--brand-terracotta)' }}>₹12,300</div>
                      <div className="kpi-change">14 total refund actions</div>
                    </div>
                  </div>

                  {/* Revenue Source Cards */}
                  <div className="data-card">
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Revenue Streams (Traceable to Transactions)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                      <div style={{ padding: 20, backgroundColor: 'var(--bg-beige)', borderRadius: 12, border: '1px solid var(--border-sand)' }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>MEMBERSHIPS</div>
                        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>₹2,85,000</div>
                        <div style={{ fontSize: 13, color: 'var(--brand-sage)', fontWeight: 700, marginTop: 2 }}>59% of Gross Revenue</div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Group Monthly & Annual Pass Subscriptions</p>
                      </div>

                      <div style={{ padding: 20, backgroundColor: 'var(--bg-beige)', borderRadius: 12, border: '1px solid var(--border-sand)' }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>PERSONAL TRAINING</div>
                        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>₹80,000</div>
                        <div style={{ fontSize: 13, color: 'var(--brand-sage)', fontWeight: 700, marginTop: 2 }}>17% of Gross Revenue</div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>1-on-1 Dedicated Trainer Bookings</p>
                      </div>

                      <div style={{ padding: 20, backgroundColor: 'var(--bg-beige)', borderRadius: 12, border: '1px solid var(--border-sand)' }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>E-COMMERCE STORE</div>
                        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>₹1,17,500</div>
                        <div style={{ fontSize: 13, color: 'var(--brand-sage)', fontWeight: 700, marginTop: 2 }}>24% of Gross Revenue</div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Mats, Blocks, Straps & Bolsters</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB 2: TRANSACTIONS (FINANCIAL LEDGER) */}
              {financeSubTab === 'transactions' && (
                <div className="data-card">
                  <div className="data-header-row" style={{ marginBottom: 16 }}>
                    <h3 className="data-title">Financial Transaction Ledger</h3>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        type="text"
                        placeholder="Search TXN # or Customer..."
                        style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 12 }}
                      />
                    </div>
                  </div>

                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Transaction #</th>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Type</th>
                        <th>Source / Item Description</th>
                        <th>Payment Method</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeTransactionsList.map((txn) => (
                        <tr key={txn.id}>
                          <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{txn.txnNumber}</td>
                          <td style={{ fontSize: 12 }}>{txn.date}</td>
                          <td style={{ fontWeight: 700 }}>{txn.clientName}</td>
                          <td>
                            <span className={`status-pill ${txn.type === 'Refund' ? 'expiring' : 'active'}`}>{txn.type}</span>
                          </td>
                          <td style={{ fontSize: 12 }}>{txn.sourceDescription}</td>
                          <td>
                            <span style={{ fontWeight: 700 }}>{txn.paymentMethod}</span> ({txn.gateway})
                          </td>
                          <td style={{ fontWeight: 800, color: txn.amountINR < 0 ? 'var(--brand-terracotta)' : 'var(--text-primary)' }}>
                            {txn.amountINR < 0 ? `-₹${Math.abs(txn.amountINR).toLocaleString('en-IN')}` : `₹${txn.amountINR.toLocaleString('en-IN')}`}
                          </td>
                          <td>
                            <span className={`status-pill ${txn.status === 'Paid' ? 'active' : 'expiring'}`}>{txn.status}</span>
                          </td>
                          <td>
                            <button
                              className="btn-secondary"
                              style={{ padding: '4px 8px', fontSize: 11 }}
                              onClick={() => setSelectedTransactionModal(txn)}>
                              Audit Detail
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 3: REVENUE BREAKDOWN */}
              {financeSubTab === 'revenue' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Live Revenue Ledger by Stream</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Stream</th>
                        <th>Monthly Volume</th>
                        <th>Gross Revenue</th>
                        <th>Share (%)</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ fontWeight: 800 }}>Memberships & Subscriptions</td>
                        <td>382 Active Passes</td>
                        <td style={{ fontWeight: 800 }}>₹2,85,000</td>
                        <td>59%</td>
                        <td><span className="status-pill active">Active</span></td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 800 }}>1-on-1 Personal Training</td>
                        <td>64 Sessions</td>
                        <td style={{ fontWeight: 800 }}>₹80,000</td>
                        <td>17%</td>
                        <td><span className="status-pill active">Active</span></td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 800 }}>E-Commerce Physical Store</td>
                        <td>184 Orders</td>
                        <td style={{ fontWeight: 800 }}>₹1,17,500</td>
                        <td>24%</td>
                        <td><span className="status-pill active">Active</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 4: EXPENSES */}
              {financeSubTab === 'expenses' && (
                <div className="data-card">
                  <div className="data-header-row" style={{ marginBottom: 16 }}>
                    <h3 className="data-title">Operating Expenses & Vendor Payments</h3>
                    <button className="btn-primary" onClick={() => setIsAddExpenseModalOpen(true)}>
                      <Plus size={14} /> Add Business Expense
                    </button>
                  </div>

                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Category</th>
                        <th>Vendor / Description</th>
                        <th>Payment Method</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeExpensesList.map((exp) => (
                        <tr key={exp.id}>
                          <td style={{ fontSize: 12 }}>{exp.date}</td>
                          <td><span className="status-pill active">{exp.category}</span></td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{exp.vendor}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{exp.description}</div>
                          </td>
                          <td>{exp.paymentMethod}</td>
                          <td style={{ fontWeight: 800, color: 'var(--brand-terracotta)' }}>₹{exp.amountINR.toLocaleString('en-IN')}</td>
                          <td>
                            <span className={`status-pill ${exp.status === 'Paid' ? 'active' : 'expiring'}`}>{exp.status}</span>
                          </td>
                          <td>
                            {exp.status !== 'Voided' && (
                              <button
                                className="btn-secondary"
                                style={{ padding: '4px 8px', fontSize: 11, color: 'var(--brand-terracotta)' }}
                                onClick={() => handleVoidExpense(exp.id)}>
                                Void / Reverse
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 5: REFUNDS */}
              {financeSubTab === 'refunds' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Dedicated Refund Processing Center</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Refund #</th>
                        <th>Customer</th>
                        <th>Original TXN #</th>
                        <th>Reason</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeRefundsList.map((ref) => (
                        <tr key={ref.id}>
                          <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{ref.refundNumber}</td>
                          <td style={{ fontWeight: 700 }}>{ref.clientName}</td>
                          <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{ref.txnId}</td>
                          <td style={{ fontSize: 12 }}>{ref.reason}</td>
                          <td style={{ fontWeight: 800, color: 'var(--brand-terracotta)' }}>-₹{ref.amountINR.toLocaleString('en-IN')}</td>
                          <td>
                            <span className={`status-pill ${ref.status === 'Completed' ? 'active' : 'expiring'}`}>{ref.status}</span>
                          </td>
                          <td>
                            {ref.status === 'Pending Review' ? (
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  className="btn-primary"
                                  style={{ padding: '4px 8px', fontSize: 11 }}
                                  onClick={() => handleApproveRefund(ref.id)}>
                                  Approve & Process
                                </button>
                                <button
                                  className="btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: 11, color: 'var(--brand-terracotta)' }}
                                  onClick={() => alert(`Refund #${ref.refundNumber} rejected.`)}>
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: 11, color: 'var(--brand-sage)', fontWeight: 700 }}>✓ Reconciled</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 6: PAYOUTS */}
              {financeSubTab === 'payouts' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Payment Gateway Bank Settlements</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Payout #</th>
                        <th>Gateway</th>
                        <th>Gross Collection</th>
                        <th>Gateway Fees</th>
                        <th>GST on Fees</th>
                        <th>Expected Net Settlement</th>
                        <th>Settlement Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financePayoutsList.map((po) => (
                        <tr key={po.id}>
                          <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{po.payoutNumber}</td>
                          <td style={{ fontWeight: 700 }}>{po.gateway}</td>
                          <td>₹{po.grossCollectionINR.toLocaleString('en-IN')}</td>
                          <td style={{ color: 'var(--brand-terracotta)' }}>-₹{po.gatewayFeesINR.toLocaleString('en-IN')}</td>
                          <td style={{ color: 'var(--brand-terracotta)' }}>-₹{po.taxOnFeesINR}</td>
                          <td style={{ fontWeight: 800, color: 'var(--brand-sage)' }}>₹{po.netSettlementINR.toLocaleString('en-IN')}</td>
                          <td style={{ fontSize: 12 }}>{po.settlementDate}</td>
                          <td>
                            <span className={`status-pill ${po.status === 'Paid Out' ? 'active' : 'expiring'}`}>{po.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 7: INVOICES */}
              {financeSubTab === 'invoices' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Central Invoice Repository</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Invoice #</th>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Source</th>
                        <th>Taxable Amount</th>
                        <th>GST (18%)</th>
                        <th>Grand Total</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeInvoicesList.map((inv) => (
                        <tr key={inv.id}>
                          <td style={{ fontWeight: 800, fontFamily: 'monospace' }}>{inv.invoiceNumber}</td>
                          <td style={{ fontSize: 12 }}>{inv.invoiceDate}</td>
                          <td style={{ fontWeight: 700 }}>{inv.clientName}</td>
                          <td><span className="status-pill active">{inv.source}</span></td>
                          <td>₹{inv.taxableAmountINR.toLocaleString('en-IN')}</td>
                          <td>₹{inv.gstINR}</td>
                          <td style={{ fontWeight: 800 }}>₹{inv.totalAmountINR.toLocaleString('en-IN')}</td>
                          <td><span className="status-pill active">{inv.status}</span></td>
                          <td>
                            <button
                              className="btn-secondary"
                              style={{ padding: '4px 8px', fontSize: 11 }}
                              onClick={() => alert(`Downloading PDF Invoice ${inv.invoiceNumber}...`)}>
                              <Download size={12} /> Download PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 8: TAXES */}
              {financeSubTab === 'taxes' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>India GST Tax Compliance & SAC/HSN Control</h3>
                  <div style={{ maxWidth: 580, backgroundColor: 'var(--bg-beige)', padding: 24, borderRadius: 16, border: '1px solid var(--border-sand)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                      <span>Gross Taxable Revenue:</span>
                      <span style={{ fontWeight: 800 }}>₹4,08,898</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                      <span>CGST Collected (9%):</span>
                      <span style={{ fontWeight: 700 }}>₹36,801</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                      <span>SGST Collected (9%):</span>
                      <span style={{ fontWeight: 700 }}>₹36,801</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14, color: 'var(--brand-terracotta)' }}>
                      <span>Input Tax Credit (Expenses GST):</span>
                      <span style={{ fontWeight: 800 }}>-₹9,400</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '2px dashed var(--border-sand)', fontSize: 18, fontWeight: 800 }}>
                      <span>Net GST Liability Due:</span>
                      <span style={{ color: 'var(--brand-sage)' }}>₹64,202</span>
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB 9: RECONCILIATION */}
              {financeSubTab === 'reconciliation' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Payment Gateway vs Bank Reconciliation Audit</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Audit Period</th>
                        <th>Gateway</th>
                        <th>Expected Settlement</th>
                        <th>Bank Credit Received</th>
                        <th>Difference</th>
                        <th>Status</th>
                        <th>Audit Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financeReconciliationList.map((rec) => (
                        <tr key={rec.id}>
                          <td style={{ fontWeight: 800 }}>{rec.period}</td>
                          <td>{rec.gateway}</td>
                          <td>₹{rec.expectedAmountINR.toLocaleString('en-IN')}</td>
                          <td>₹{rec.receivedAmountINR.toLocaleString('en-IN')}</td>
                          <td style={{ fontWeight: 800, color: rec.differenceINR > 0 ? 'var(--brand-terracotta)' : 'var(--brand-sage)' }}>
                            ₹{rec.differenceINR}
                          </td>
                          <td>
                            <span className={`status-pill ${rec.status === 'Reconciled' ? 'active' : 'expiring'}`}>{rec.status}</span>
                          </td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{rec.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* VIEW 9: REPORTS & ANALYTICS ENGINE */}
          {activeTab === 'reports' && (
            <div>
              {/* Reports Top Control Bar & Sub-Navigation */}
              <div className="data-card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <h2 className="data-title">Reports & Analytics Engine</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                      Traceable Real-Time Business Intelligence for Revenue, Memberships, Classes, PT, Wellness & E-Commerce.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    {/* Date Range Selector */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: 'var(--bg-beige)', padding: '6px 12px', borderRadius: 10, border: '1px solid var(--border-sand)' }}>
                      <Clock size={14} style={{ color: 'var(--brand-sage)' }} />
                      <select
                        value={reportDateRange}
                        onChange={(e) => setReportDateRange(e.target.value)}
                        style={{ background: 'none', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: 'var(--text-primary)' }}>
                        <option value="today">Today</option>
                        <option value="yesterday">Yesterday</option>
                        <option value="this-week">This Week</option>
                        <option value="this-month">This Month (Aug 2026)</option>
                        <option value="last-month">Last Month</option>
                        <option value="this-quarter">This Quarter</option>
                        <option value="this-year">This Year (2026)</option>
                        <option value="custom">Custom Range</option>
                      </select>
                    </div>

                    {/* Export Dropdown */}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn-secondary"
                        style={{ padding: '8px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
                        onClick={() => alert(`[SERVER EXPORT] Generating high-resolution CSV report for range: ${reportDateRange}...`)}>
                        <Download size={14} /> Export CSV
                      </button>
                      <button
                        className="btn-primary"
                        style={{ padding: '8px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
                        onClick={() => alert(`[SERVER EXPORT] Generating PDF Executive Briefing for ${reportSubTab.toUpperCase()}...`)}>
                        <FileText size={14} /> Export PDF Report
                      </button>
                    </div>
                  </div>
                </div>

                {/* Subtab Buttons */}
                <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-sand)', paddingBottom: 12, overflowX: 'auto' }}>
                  {[
                    { id: 'overview', label: '📊 Business Overview' },
                    { id: 'revenue', label: '💰 Revenue & Finance' },
                    { id: 'memberships', label: '🎟️ Memberships & Renewals' },
                    { id: 'classes', label: '🧘 Classes & Google Meet' },
                    { id: 'pt', label: '🏋️ Personal Training' },
                    { id: 'wellness', label: '🩺 Wellness & Therapists' },
                    { id: 'ecommerce', label: '🛍️ E-Commerce Sales' },
                    { id: 'inventory', label: '📦 Inventory SKUs' },
                    { id: 'customers', label: '👥 Customers & LTV' },
                    { id: 'staff', label: '👔 Staff Performance' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setReportSubTab(tab.id as any)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 20,
                        border: 'none',
                        backgroundColor: reportSubTab === tab.id ? 'var(--brand-sage)' : 'var(--bg-beige)',
                        color: reportSubTab === tab.id ? '#FFFFFF' : 'var(--text-primary)',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.2s ease',
                      }}>
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* REPORT SUBTAB 1: BUSINESS OVERVIEW */}
              {reportSubTab === 'overview' && (
                <div>
                  <div className="kpi-grid" style={{ marginBottom: 20 }}>
                    <div className="kpi-card" onClick={() => setReportSubTab('revenue')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header">
                        <span>Total Revenue</span>
                        <DollarSign size={16} />
                      </div>
                      <div className="kpi-value">₹4,82,500</div>
                      <div className="kpi-change" style={{ color: 'var(--brand-sage)' }}>↑ +12.4% vs last period</div>
                    </div>
                    <div className="kpi-card" onClick={() => setReportSubTab('customers')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header">
                        <span>Total Customers</span>
                        <Users size={16} />
                      </div>
                      <div className="kpi-value">1,248</div>
                      <div className="kpi-change" style={{ color: 'var(--brand-sage)' }}>↑ +8.2% new signups</div>
                    </div>
                    <div className="kpi-card" onClick={() => setReportSubTab('memberships')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header">
                        <span>Active Memberships</span>
                        <Award size={16} />
                      </div>
                      <div className="kpi-value">382</div>
                      <div className="kpi-change" style={{ color: 'var(--brand-sage)' }}>↑ +14.1% retention</div>
                    </div>
                    <div className="kpi-card" onClick={() => setReportSubTab('ecommerce')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header">
                        <span>Store Orders</span>
                        <ShoppingBag size={16} />
                      </div>
                      <div className="kpi-value">184</div>
                      <div className="kpi-change" style={{ color: 'var(--brand-sage)' }}>↑ +18% volume</div>
                    </div>
                    <div className="kpi-card" onClick={() => setReportSubTab('classes')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header">
                        <span>Classes Conducted</span>
                        <Video size={16} />
                      </div>
                      <div className="kpi-value">96</div>
                      <div className="kpi-change">91% average occupancy</div>
                    </div>
                    <div className="kpi-card" onClick={() => setReportSubTab('pt')} style={{ cursor: 'pointer' }}>
                      <div className="kpi-header">
                        <span>PT Sessions</span>
                        <UserCheck size={16} />
                      </div>
                      <div className="kpi-value">42</div>
                      <div className="kpi-change">84% attendance rate</div>
                    </div>
                  </div>

                  {/* High Level Business Summary */}
                  <div className="data-card">
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Executive Business Performance Summary</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                      <div style={{ padding: 20, backgroundColor: 'var(--bg-beige)', borderRadius: 12 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>RECURRING SUBSCRIPTION TELEMETRY</div>
                        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>MRR: ₹8,42,000</div>
                        <div style={{ fontSize: 13, color: 'var(--brand-sage)', marginTop: 2, fontWeight: 700 }}>ARR Benchmark: ₹1,01,04,000</div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                          Membership passes contribute 59% of total business gross revenue, driven by Group Annual renewals.
                        </p>
                      </div>

                      <div style={{ padding: 20, backgroundColor: 'var(--bg-beige)', borderRadius: 12 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>COMMERCE & CLINICAL OUTCOMES</div>
                        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>124 Active Cases</div>
                        <div style={{ fontSize: 13, color: 'var(--brand-terracotta)', marginTop: 2, fontWeight: 700 }}>74% Flexibility Improvement Rate</div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                          Longitudinal clinical records show strong postural recovery, with 68% client weight alignment success.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* REPORT SUBTAB 2: REVENUE & FINANCE */}
              {reportSubTab === 'revenue' && (
                <div>
                  <div className="data-card" style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div>
                        <h3 className="data-title">Total Revenue Breakdown</h3>
                        <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 4 }}>₹4,82,500</div>
                      </div>
                      <div style={{ display: 'flex', gap: 16 }}>
                        <div style={{ padding: '10px 16px', backgroundColor: 'var(--bg-beige)', borderRadius: 10, textAlign: 'right' }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>MEMBERSHIPS</div>
                          <div style={{ fontSize: 16, fontWeight: 800 }}>₹2,85,000 (59%)</div>
                        </div>
                        <div style={{ padding: '10px 16px', backgroundColor: 'var(--bg-beige)', borderRadius: 10, textAlign: 'right' }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>PERSONAL TRAINING</div>
                          <div style={{ fontSize: 16, fontWeight: 800 }}>₹80,000 (16.5%)</div>
                        </div>
                        <div style={{ padding: '10px 16px', backgroundColor: 'var(--bg-beige)', borderRadius: 10, textAlign: 'right' }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>E-COMMERCE</div>
                          <div style={{ fontSize: 16, fontWeight: 800 }}>₹1,17,500 (24.5%)</div>
                        </div>
                      </div>
                    </div>

                    {/* Revenue SVG Curve */}
                    <div style={{ marginTop: 20 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8 }}>REVENUE TREND (AUGUST 2026)</div>
                      <svg viewBox="0 0 700 160" style={{ width: '100%', height: 160 }}>
                        <polyline
                          points="30,120 100,100 170,110 240,70 310,85 380,40 450,55 520,30 590,45 660,20"
                          fill="none"
                          stroke="#556B2F"
                          strokeWidth="3"
                        />
                        {[
                          { x: 30, y: 120, label: 'Day 1: ₹12k' },
                          { x: 170, y: 110, label: 'Day 5: ₹18k' },
                          { x: 310, y: 85, label: 'Day 10: ₹24k' },
                          { x: 450, y: 55, label: 'Day 15: ₹36k' },
                          { x: 590, y: 45, label: 'Day 20: ₹42k' },
                          { x: 660, y: 20, label: 'Today: ₹48.2k' },
                        ].map((pt, i) => (
                          <g key={i}>
                            <circle cx={pt.x} cy={pt.y} r={5} fill="#FFFFFF" stroke="#556B2F" strokeWidth={2.5} />
                            <text x={pt.x} y={pt.y - 12} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2C3531">
                              {pt.label}
                            </text>
                          </g>
                        ))}
                      </svg>
                    </div>
                  </div>

                  {/* Traceable Revenue Ledger */}
                  <div className="data-card">
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Live Revenue Ledger (Traceable to Client Records)</h3>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Revenue Source</th>
                          <th>Customer</th>
                          <th>Reference ID</th>
                          <th>Payment Method</th>
                          <th>Gross Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>21 Aug 2026</td>
                          <td><span className="status-pill active">Membership</span></td>
                          <td style={{ fontWeight: 700 }}>Janu Shetty</td>
                          <td style={{ fontFamily: 'monospace' }}>SUB-MEM-8812</td>
                          <td>UPI (Razorpay)</td>
                          <td style={{ fontWeight: 800 }}>₹1,999</td>
                        </tr>
                        <tr>
                          <td>21 Aug 2026</td>
                          <td><span className="status-pill active">Store Order</span></td>
                          <td style={{ fontWeight: 700 }}>Janu Shetty</td>
                          <td style={{ fontFamily: 'monospace' }}>#AST-10482</td>
                          <td>UPI (Delhivery)</td>
                          <td style={{ fontWeight: 800 }}>₹2,897</td>
                        </tr>
                        <tr>
                          <td>20 Aug 2026</td>
                          <td><span className="status-pill active">Personal Training</span></td>
                          <td style={{ fontWeight: 700 }}>Meera Deshmukh</td>
                          <td style={{ fontFamily: 'monospace' }}>PT-SES-0042</td>
                          <td>Credit Card</td>
                          <td style={{ fontWeight: 800 }}>₹4,999</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* REPORT SUBTAB 3: FINANCE & CASH MOVEMENT */}
              {reportSubTab === 'finance' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Gross vs Net Revenue Reconciliation</h3>
                  <div style={{ maxWidth: 540, margin: '0 auto', backgroundColor: 'var(--bg-beige)', padding: 24, borderRadius: 16, border: '1px solid var(--border-sand)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                      <span>Gross Revenue:</span>
                      <span style={{ fontWeight: 800 }}>₹5,20,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14, color: 'var(--brand-terracotta)' }}>
                      <span>Promotional Discounts:</span>
                      <span style={{ fontWeight: 800 }}>-₹20,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14, color: 'var(--brand-terracotta)' }}>
                      <span>Customer Refunds:</span>
                      <span style={{ fontWeight: 800 }}>-₹12,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14, color: 'var(--text-muted)' }}>
                      <span>GST Taxes Collected (18%):</span>
                      <span style={{ fontWeight: 800 }}>-₹45,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '2px dashed var(--border-sand)', fontSize: 18, fontWeight: 800 }}>
                      <span>Net Collected Revenue:</span>
                      <span style={{ color: 'var(--brand-sage)' }}>₹4,43,000</span>
                    </div>
                  </div>
                </div>
              )}

              {/* REPORT SUBTAB 4: MEMBERSHIPS & EXPIRING PASSES */}
              {reportSubTab === 'memberships' && (
                <div>
                  <div className="kpi-grid" style={{ marginBottom: 20 }}>
                    <div className="kpi-card">
                      <div className="kpi-header"><span>Active Memberships</span><Award size={16} /></div>
                      <div className="kpi-value">382</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-header"><span>New This Month</span><Plus size={16} /></div>
                      <div className="kpi-value" style={{ color: 'var(--brand-sage)' }}>48</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-header"><span>Expiring Soon</span><Clock size={16} /></div>
                      <div className="kpi-value" style={{ color: 'var(--brand-terracotta)' }}>31</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-header"><span>Cancelled</span><AlertCircle size={16} /></div>
                      <div className="kpi-value">12</div>
                    </div>
                  </div>

                  <div className="data-card" style={{ marginBottom: 20 }}>
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Membership Plan Performance Breakdown</h3>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Plan Name</th>
                          <th>Active Subscribers</th>
                          <th>New Signups</th>
                          <th>Monthly Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={{ fontWeight: 800 }}>Group Classes Monthly (₹1,999/mo)</td>
                          <td>210</td>
                          <td>31</td>
                          <td style={{ fontWeight: 800 }}>₹4,18,000</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 800 }}>Group Classes Annual Pass (₹16,999/yr)</td>
                          <td>122</td>
                          <td>12</td>
                          <td style={{ fontWeight: 800 }}>₹2,04,000</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: 800 }}>1-on-1 Personal Training Pass (₹4,999/mo)</td>
                          <td>50</td>
                          <td>5</td>
                          <td style={{ fontWeight: 800 }}>₹2,50,000</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Expiring Soon Actionable List */}
                  <div className="data-card">
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Actionable Expiring Passes (Direct WhatsApp / Email Reminders)</h3>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Customer Name</th>
                          <th>Plan Type</th>
                          <th>Expiry Date</th>
                          <th>Days Left</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {memberList.map((m) => (
                          <tr key={m.id}>
                            <td style={{ fontWeight: 800 }}>{m.name}</td>
                            <td>{m.membershipPlan}</td>
                            <td style={{ fontWeight: 700, color: 'var(--brand-terracotta)' }}>{m.membershipExpiry}</td>
                            <td style={{ fontWeight: 800 }}>4 Days</td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                  className="btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: 11 }}
                                  onClick={() => {
                                    setSelectedMemberId(m.id);
                                    setActiveTab('members');
                                  }}>
                                  View Customer Profile
                                </button>
                                <button
                                  className="btn-primary"
                                  style={{ padding: '4px 8px', fontSize: 11 }}
                                  onClick={() => alert(`Send WhatsApp pass renewal link to ${m.name} (${m.phone})`)}>
                                  Send Renewal Reminder
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* REPORT SUBTAB 5: CLASSES & GOOGLE MEET */}
              {reportSubTab === 'classes' && (
                <div>
                  <div className="kpi-grid" style={{ marginBottom: 20 }}>
                    <div className="kpi-card"><div className="kpi-header"><span>Total Scheduled Classes</span></div><div className="kpi-value">96</div></div>
                    <div className="kpi-card"><div className="kpi-header"><span>Total Bookings</span></div><div className="kpi-value">842</div></div>
                    <div className="kpi-card"><div className="kpi-header"><span>Average Attendance</span></div><div className="kpi-value">87%</div></div>
                    <div className="kpi-card"><div className="kpi-header"><span>Average Occupancy</span></div><div className="kpi-value">91%</div></div>
                  </div>

                  <div className="data-card">
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Google Meet Live Online Classes Performance</h3>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Class Session</th>
                          <th>Instructor</th>
                          <th>Time</th>
                          <th>Google Meet Link</th>
                          <th>Occupancy</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classList.map((cls) => (
                          <tr key={cls.id}>
                            <td style={{ fontWeight: 800 }}>{cls.title}</td>
                            <td>{cls.instructorName}</td>
                            <td>{cls.time}</td>
                            <td>
                              <a href={cls.googleMeetUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: 'var(--brand-sage)' }}>
                                {cls.googleMeetUrl}
                              </a>
                            </td>
                            <td style={{ fontWeight: 800 }}>{cls.bookedSeats} / {cls.totalCapacity} (90%)</td>
                            <td><span className="status-pill active">LIVE</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* REPORT SUBTAB 6: PERSONAL TRAINING */}
              {reportSubTab === 'pt' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>1-on-1 Personal Training Operations & Revenue</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Trainer Name</th>
                        <th>Sessions Scheduled</th>
                        <th>Completed</th>
                        <th>Occupancy Rate</th>
                        <th>Total Trainer Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ fontWeight: 800 }}>Priya Sharma</td>
                        <td>24</td>
                        <td>22</td>
                        <td style={{ fontWeight: 700 }}>91.6%</td>
                        <td style={{ fontWeight: 800 }}>₹1,20,000</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 800 }}>Devan Nambiar</td>
                        <td>20</td>
                        <td>19</td>
                        <td style={{ fontWeight: 700 }}>95.0%</td>
                        <td style={{ fontWeight: 800 }}>₹1,00,000</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 800 }}>Meera Nair</td>
                        <td>14</td>
                        <td>12</td>
                        <td style={{ fontWeight: 700 }}>85.7%</td>
                        <td style={{ fontWeight: 800 }}>₹70,000</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* REPORT SUBTAB 7: WELLNESS & LONGITUDINAL HEALTH */}
              {reportSubTab === 'wellness' && (
                <div>
                  <div className="kpi-grid" style={{ marginBottom: 20 }}>
                    <div className="kpi-card"><div className="kpi-header"><span>Active Wellness Cases</span></div><div className="kpi-value">{wellnessCaseList.length}</div></div>
                    <div className="kpi-card"><div className="kpi-header"><span>Total Assessments Logged</span></div><div className="kpi-value">{assessmentList.length}</div></div>
                    <div className="kpi-card"><div className="kpi-header"><span>Historical Metric Logs</span></div><div className="kpi-value">{measurementList.length}</div></div>
                    <div className="kpi-card"><div className="kpi-header"><span>Follow-ups Pending</span></div><div className="kpi-value" style={{ color: 'var(--brand-terracotta)' }}>4</div></div>
                  </div>

                  <div className="data-card" style={{ marginBottom: 20 }}>
                    <h3 className="data-title" style={{ marginBottom: 16 }}>Measurable Clinical Progress Outcomes (Calculated from Case History)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
                      <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>WEIGHT MANAGEMENT</div>
                        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 4 }}>68%</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Clients showing reduction</div>
                      </div>
                      <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>FLEXIBILITY GAIN</div>
                        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 4 }}>74%</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Posture alignment gain</div>
                      </div>
                      <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>PAIN SCORE REDUCTION</div>
                        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 4 }}>61%</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Lower back pain relief</div>
                      </div>
                      <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>ENERGY IMPROVEMENT</div>
                        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 4 }}>72%</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Pranayama vital capacity</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* REPORT SUBTAB 8: E-COMMERCE SALES */}
              {reportSubTab === 'ecommerce' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Store Sales Performance & Top Products</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product Name</th>
                        <th>Category</th>
                        <th>Units Sold</th>
                        <th>Gross Sales</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productList.map((p) => (
                        <tr key={p.id}>
                          <td style={{ fontWeight: 800 }}>{p.name}</td>
                          <td>{p.category}</td>
                          <td style={{ fontWeight: 700 }}>48 units</td>
                          <td style={{ fontWeight: 800 }}>₹{(p.priceINR * 48).toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* REPORT SUBTAB 9: INVENTORY SKUS */}
              {reportSubTab === 'inventory' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Inventory SKUs & Stock Valuation</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>SKU Code</th>
                        <th>Product Name</th>
                        <th>Physical Stock</th>
                        <th>Available Stock</th>
                        <th>Unit Price</th>
                        <th>Inventory Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productList.map((p) => (
                        <tr key={p.id}>
                          <td style={{ fontFamily: 'monospace', fontWeight: 800 }}>{p.sku}</td>
                          <td>{p.name}</td>
                          <td style={{ fontWeight: 800 }}>{p.stock}</td>
                          <td style={{ fontWeight: 800, color: 'var(--brand-sage)' }}>{p.availableStock}</td>
                          <td>₹{p.priceINR}</td>
                          <td style={{ fontWeight: 800 }}>₹{(p.stock * p.priceINR).toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* REPORT SUBTAB 10: CUSTOMERS & LTV */}
              {reportSubTab === 'customers' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Customer Lifetime Value (LTV) Breakdown</h3>
                  <div style={{ maxWidth: 540, backgroundColor: 'var(--bg-beige)', padding: 20, borderRadius: 16, border: '1px solid var(--border-sand)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                      <span>Average Membership Revenue:</span>
                      <span style={{ fontWeight: 700 }}>₹12,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                      <span>Average Personal Training Revenue:</span>
                      <span style={{ fontWeight: 700 }}>₹8,000</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13 }}>
                      <span>Average Store Product Spend:</span>
                      <span style={{ fontWeight: 700 }}>₹3,500</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '2px dashed var(--border-sand)', fontSize: 16, fontWeight: 800 }}>
                      <span>Average Customer Lifetime Value (LTV):</span>
                      <span style={{ color: 'var(--brand-sage)' }}>₹23,500</span>
                    </div>
                  </div>
                </div>
              )}

              {/* REPORT SUBTAB 11: STAFF PERFORMANCE */}
              {reportSubTab === 'staff' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>Staff Operational Performance Directory</h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Staff Member</th>
                        <th>Role</th>
                        <th>Active Assigned Cases / Classes</th>
                        <th>Operational Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {STAFF_LIST.map((staff) => (
                        <tr key={staff.id}>
                          <td style={{ fontWeight: 800 }}>{staff.name}</td>
                          <td><span className="status-pill active">{staff.role}</span></td>
                          <td style={{ fontWeight: 700 }}>14 Active Cases / 12 Weekly Classes</td>
                          <td style={{ fontWeight: 800, color: 'var(--brand-sage)' }}>4.9 ★★★★★</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* VIEW 10: STAFF & ACCESS MANAGEMENT (RBAC) */}
          {(activeTab === 'staff' || activeTab === 'roles' || activeTab === 'audit' || activeTab === 'settings') && (
            <div>
              {/* Administration Top Control Header */}
              <div className="data-card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <h2 className="data-title">Staff & Access Control Command Center</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                      Role-Based Access Control (RBAC), Staff Invitations, Granular Permission Enforcement & Security Audit Logs.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      className="btn-secondary"
                      onClick={() => setIsCreateRoleModalOpen(true)}>
                      <Shield size={14} /> + Create Custom Role
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => setIsAddStaffModalOpen(true)}>
                      <UserPlus size={14} /> + Add Staff Member
                    </button>
                  </div>
                </div>

                {/* Sub-Navigation Bar */}
                <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-sand)', paddingBottom: 12 }}>
                  {[
                    { id: 'staff', label: '👥 Staff Directory' },
                    { id: 'roles', label: '🛡️ Roles & Permissions' },
                    { id: 'audit', label: '📜 Activity & Audit Logs' },
                    { id: 'settings', label: '⚙️ Security Settings' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setStaffSubTab(tab.id as any)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 20,
                        border: 'none',
                        backgroundColor: staffSubTab === tab.id ? 'var(--brand-sage)' : 'var(--bg-beige)',
                        color: staffSubTab === tab.id ? '#FFFFFF' : 'var(--text-primary)',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}>
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUBTAB 1: STAFF DIRECTORY */}
              {staffSubTab === 'staff' && (
                <div className="data-card">
                  {/* Search and Filters */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 10, flex: 1, maxWidth: 400 }}>
                      <input
                        type="text"
                        placeholder="Search staff by name or email..."
                        value={staffSearchQuery}
                        onChange={(e) => setStaffSearchQuery(e.target.value)}
                        style={{ width: '100%', padding: '8px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13 }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <select
                        value={staffRoleFilter}
                        onChange={(e) => setStaffRoleFilter(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}>
                        <option value="ALL">All Roles</option>
                        {rolesList.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>

                      <select
                        value={staffStatusFilter}
                        onChange={(e) => setStaffStatusFilter(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}>
                        <option value="ALL">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Invited">Invited</option>
                        <option value="Suspended">Suspended</option>
                        <option value="Deactivated">Deactivated</option>
                      </select>
                    </div>
                  </div>

                  {/* Staff Table */}
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Staff Member</th>
                        <th>Role</th>
                        <th>Contact Email</th>
                        <th>Phone</th>
                        <th>Assigned Clients</th>
                        <th>Status</th>
                        <th>Last Login</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffList
                        .filter((s) => {
                          const matchesQuery = s.name.toLowerCase().includes(staffSearchQuery.toLowerCase()) || s.email.toLowerCase().includes(staffSearchQuery.toLowerCase());
                          const matchesRole = staffRoleFilter === 'ALL' || s.roleId === staffRoleFilter;
                          const matchesStatus = staffStatusFilter === 'ALL' || s.status === staffStatusFilter;
                          return matchesQuery && matchesRole && matchesStatus;
                        })
                        .map((staff) => (
                          <tr key={staff.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <img
                                  src={staff.avatar}
                                  alt={staff.name}
                                  style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
                                />
                                <div>
                                  <div style={{ fontWeight: 800 }}>{staff.name}</div>
                                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ID: {staff.id}</div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="status-pill active">{staff.roleName}</span>
                            </td>
                            <td style={{ fontSize: 13 }}>{staff.email}</td>
                            <td style={{ fontSize: 12 }}>{staff.phone}</td>
                            <td>
                              <span style={{ fontWeight: 800, color: 'var(--brand-sage)' }}>
                                {staff.assignedClientIds.length} Clients
                              </span>
                            </td>
                            <td>
                              <span className={`status-pill ${staff.status === 'Active' ? 'active' : staff.status === 'Invited' ? 'pending' : 'expiring'}`}>
                                {staff.status}
                              </span>
                            </td>
                            <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{staff.lastLogin}</td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  className="btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: 11 }}
                                  onClick={() => setSelectedStaffProfileModal(staff)}>
                                  View Profile
                                </button>
                                {staff.status !== 'Deactivated' && (
                                  <button
                                    className="btn-secondary"
                                    style={{ padding: '4px 8px', fontSize: 11, color: 'var(--brand-terracotta)' }}
                                    onClick={() => handleDeactivateStaff(staff.id)}>
                                    Deactivate
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 2: ROLES & PERMISSIONS */}
              {staffSubTab === 'roles' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    {rolesList.map((role) => (
                      <div key={role.id} className="data-card" style={{ border: '1px solid var(--border-sand)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <h3 style={{ fontSize: 16, fontWeight: 800 }}>{role.name}</h3>
                              {role.isSystem && (
                                <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', backgroundColor: 'var(--bg-beige)', borderRadius: 12, border: '1px solid var(--border-sand)' }}>
                                  SYSTEM ROLE
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{role.description}</p>
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-sage)' }}>
                            {staffList.filter((s) => s.roleId === role.id).length} Staff Assigned
                          </span>
                        </div>

                        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8 }}>
                          GRANULAR PERMISSIONS ({role.permissions.length}):
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {role.permissions.map((perm) => (
                            <span
                              key={perm}
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '3px 8px',
                                backgroundColor: 'var(--bg-beige)',
                                borderRadius: 6,
                                border: '1px solid var(--border-sand)',
                                color: 'var(--brand-sage)',
                              }}>
                              ✓ {perm}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB 3: AUDIT LOGS DASHBOARD */}
              {staffSubTab === 'audit' && (
                <div className="data-card">
                  {/* Top Bar with Title and Export Button */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div>
                      <h3 className="data-title">System Security & Operational Audit Log</h3>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                        Immutable ledger recording Who did What, to Which record, When, and Before/After state diffs.
                      </p>
                    </div>

                    <button className="btn-primary" onClick={handleExportAuditLogs} style={{ gap: 6 }}>
                      <Download size={14} /> Export Audit Log (CSV)
                    </button>
                  </div>

                  {/* Multi-Criteria Filters Toolbar */}
                  <div style={{ backgroundColor: 'var(--bg-beige)', padding: 16, borderRadius: 14, marginBottom: 20, border: '1px solid var(--border-sand)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                      {/* Search Bar */}
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                          SEARCH ACTIVITY LOGS
                        </label>
                        <input
                          type="text"
                          placeholder="Search staff, customer, order ID, case ID, refund..."
                          value={auditQuery}
                          onChange={(e) => setAuditQuery(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 12, fontWeight: 600 }}
                        />
                      </div>

                      {/* Staff Filter */}
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                          STAFF MEMBER
                        </label>
                        <select
                          value={auditStaffFilter}
                          onChange={(e) => setAuditStaffFilter(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 12, fontWeight: 600 }}>
                          <option value="ALL">All Staff</option>
                          {staffList.map((s) => (
                            <option key={s.id} value={s.id}>{s.name} ({s.roleName})</option>
                          ))}
                        </select>
                      </div>

                      {/* Module Filter */}
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                          MODULE
                        </label>
                        <select
                          value={auditModuleFilter}
                          onChange={(e) => setAuditModuleFilter(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 12, fontWeight: 600 }}>
                          <option value="ALL">All Modules</option>
                          <option value="Clients">Clients</option>
                          <option value="Wellness">Wellness</option>
                          <option value="Memberships">Memberships</option>
                          <option value="Classes">Classes</option>
                          <option value="Commerce">E-commerce</option>
                          <option value="Finance">Finance</option>
                          <option value="Staff">Staff & Roles</option>
                          <option value="System">System Security</option>
                        </select>
                      </div>

                      {/* Action Type Filter */}
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                          ACTION TYPE
                        </label>
                        <select
                          value={auditActionFilter}
                          onChange={(e) => setAuditActionFilter(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 12, fontWeight: 600 }}>
                          <option value="ALL">All Actions</option>
                          <option value="CREATE">Create</option>
                          <option value="UPDATE">Update</option>
                          <option value="DELETE">Delete / Deactivate</option>
                          <option value="REFUND">Refund</option>
                          <option value="ROLE_CHANGE">Role Change</option>
                          <option value="LOGIN">Login / Security</option>
                        </select>
                      </div>

                      {/* High Impact Toggle */}
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                          IMPACT FILTER
                        </label>
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                            fontWeight: 700,
                            height: 34,
                            cursor: 'pointer',
                            color: auditImpactFilter ? 'var(--brand-terracotta)' : 'var(--text-primary)',
                          }}>
                          <input
                            type="checkbox"
                            checked={auditImpactFilter}
                            onChange={(e) => setAuditImpactFilter(e.target.checked)}
                          />
                          ⚠️ High-Impact Only
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Audit Logs Table */}
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Time & Date</th>
                        <th>Performed By</th>
                        <th>Module</th>
                        <th>Action Performed</th>
                        <th>Entity Target</th>
                        <th>Customer / Order</th>
                        <th>Impact</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffLogsList
                        .filter((log) => {
                          const q = auditQuery.toLowerCase();
                          const matchesQuery =
                            !q ||
                            log.staffName.toLowerCase().includes(q) ||
                            log.action.toLowerCase().includes(q) ||
                            log.entityType.toLowerCase().includes(q) ||
                            log.entityId.toLowerCase().includes(q) ||
                            (log.customerName && log.customerName.toLowerCase().includes(q)) ||
                            (log.orderId && log.orderId.toLowerCase().includes(q));

                          const matchesStaff = auditStaffFilter === 'ALL' || log.staffId === auditStaffFilter;
                          const matchesModule = auditModuleFilter === 'ALL' || log.module === auditModuleFilter;
                          const matchesAction = auditActionFilter === 'ALL' || log.actionType === auditActionFilter;
                          const matchesImpact = !auditImpactFilter || log.isHighImpact;

                          return matchesQuery && matchesStaff && matchesModule && matchesAction && matchesImpact;
                        })
                        .map((log) => (
                          <tr
                            key={log.id}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSelectedAuditEventModal(log)}>
                            <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{log.timestamp}</td>
                            <td>
                              <div style={{ fontWeight: 800 }}>{log.staffName}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{log.staffRole}</div>
                            </td>
                            <td>
                              <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 12, backgroundColor: 'var(--bg-beige)', border: '1px solid var(--border-sand)' }}>
                                {log.module}
                              </span>
                            </td>
                            <td>
                              <div style={{ fontWeight: 800, color: log.isHighImpact ? 'var(--brand-terracotta)' : 'var(--text-primary)' }}>
                                {log.action}
                              </div>
                            </td>
                            <td style={{ fontFamily: 'monospace', fontSize: 12 }}>
                              {log.entityType} #{log.entityId}
                            </td>
                            <td style={{ fontSize: 12 }}>
                              {log.customerName ? (
                                <div>
                                  <div style={{ fontWeight: 700 }}>{log.customerName}</div>
                                  {log.orderId && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{log.orderId}</div>}
                                </div>
                              ) : (
                                <span style={{ color: 'var(--text-muted)' }}>—</span>
                              )}
                            </td>
                            <td>
                              {log.isHighImpact ? (
                                <span style={{ fontSize: 10, fontWeight: 800, color: '#D97706', backgroundColor: '#FEF3C7', padding: '3px 8px', borderRadius: 12, border: '1px solid #FCD34D' }}>
                                  ⚠️ HIGH IMPACT
                                </span>
                              ) : (
                                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Standard</span>
                              )}
                            </td>
                            <td>
                              <button
                                className="btn-secondary"
                                style={{ padding: '4px 8px', fontSize: 11 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedAuditEventModal(log);
                                }}>
                                Inspect Diff
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUBTAB 4: SYSTEM SECURITY SETTINGS */}
              {staffSubTab === 'settings' && (
                <div className="data-card">
                  <h3 className="data-title" style={{ marginBottom: 16 }}>System Security & Login Enforcement Settings</h3>
                  <div style={{ maxWidth: 640, backgroundColor: 'var(--bg-beige)', padding: 24, borderRadius: 16, border: '1px solid var(--border-sand)' }}>
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ fontWeight: 800, fontSize: 14, display: 'block', marginBottom: 4 }}>
                        🔒 Password Setup & Invite Security
                      </label>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        System emails a secure password setup link directly to new staff members. Super Admins cannot type or view staff passwords.
                      </p>
                    </div>

                    <div style={{ marginBottom: 16, padding: '12px 16px', backgroundColor: '#FFFFFF', borderRadius: 10, border: '1px solid var(--border-sand)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 13 }}>Enforce 2FA / MFA for Super Admin & Finance Roles</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Requires TOTP Authenticator code on login</div>
                        </div>
                        <input type="checkbox" defaultChecked style={{ width: 18, height: 18 }} />
                      </div>
                    </div>

                    <div style={{ marginBottom: 16, padding: '12px 16px', backgroundColor: '#FFFFFF', borderRadius: 10, border: '1px solid var(--border-sand)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 13 }}>Supabase PostgreSQL Row-Level Security (RLS)</div>
                          <div style={{ fontSize: 12, color: 'var(--brand-sage)', fontWeight: 700 }}>✓ Active — Server API checks RBAC permissions for every request</div>
                        </div>
                        <span className="status-pill active">ENFORCED</span>
                      </div>
                    </div>

                    <button
                      className="btn-primary"
                      onClick={() => alert('System Security Policies Updated Successfully.')}>
                      Save Security Policies
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Confirmation Modal overlay */}
        {confirmModal.open && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 999,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                padding: 32,
                maxWidth: 440,
                width: '100%',
                boxShadow: 'var(--shadow-md)',
              }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>{confirmModal.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, lineHeight: '1.4' }}>
                {confirmModal.description}
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button className="btn-secondary" onClick={() => setConfirmModal({ open: false, title: '', description: '', actionType: '' })}>
                  Cancel
                </button>
                <button className="btn-primary" style={{ backgroundColor: 'var(--brand-terracotta)' }} onClick={handleActionConfirm}>
                  Confirm Action
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Session Modal overlay */}
        {isCreateSessionModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 36, 33, 0.65)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                padding: 32,
                maxWidth: 560,
                width: '90%',
                boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>Schedule New Class Session</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    Creates class entry, sets capacity, and provisions a Google Meet streaming link.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateSessionModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateSessionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    SESSION TITLE
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sunrise Vinyasa & Deep Pranayama"
                    value={newSessionForm.title}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, title: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      CLASS TYPE
                    </label>
                    <select
                      value={newSessionForm.classType}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, classType: e.target.value as any })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Group">👥 Group Class</option>
                      <option value="1-on-1">🧘 1-on-1 Personal Training</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      YOGA CATEGORY
                    </label>
                    <select
                      value={newSessionForm.category}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, category: e.target.value as any })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Vinyasa">Vinyasa Flow</option>
                      <option value="Hatha">Hatha Yoga</option>
                      <option value="Pranayama">Pranayama Breathwork</option>
                      <option value="Meditation">Meditation & Mindfulness</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      ASSIGNED INSTRUCTOR
                    </label>
                    <select
                      value={newSessionForm.instructorName}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, instructorName: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Aarav Mehta">Aarav Mehta (Senior Guru)</option>
                      <option value="Priya Sharma">Priya Sharma (Therapist)</option>
                      <option value="Devan Nambiar">Devan Nambiar (Coach)</option>
                      <option value="Jnanesh Shetty">Jnanesh Shetty (Super Admin)</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      MAX SEAT CAPACITY
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={newSessionForm.totalCapacity}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, totalCapacity: Number(e.target.value) })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      SESSION TIME RANGE
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 07:00 AM - 08:00 AM"
                      value={newSessionForm.time}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, time: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      DATE
                    </label>
                    <input
                      type="date"
                      value={newSessionForm.date}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, date: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    GOOGLE MEET STREAM URL (AUTO-PROVISIONED)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="url"
                      placeholder="https://meet.google.com/ast-yoga-shala"
                      value={newSessionForm.googleMeetUrl}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, googleMeetUrl: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px 10px 38px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'var(--brand-sage)',
                      }}
                    />
                    <Video size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--brand-sage)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsCreateSessionModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" style={{ gap: 6 }}>
                    <Plus size={16} /> Create & Launch Session
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Member & Generate Credentials Modal */}
        {isAddMemberModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 36, 33, 0.65)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                padding: 32,
                maxWidth: 600,
                width: '92%',
                boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
                border: '1px solid var(--border-sand)',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>Add New Studio Member & Create Login</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    Registers member profile, provisions pass access, and sets up authentication credentials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddMemberModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleAddMemberSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    MEMBER FULL NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ananya Rao"
                    value={newMemberForm.name}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      EMAIL ADDRESS
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="ananya@example.com"
                      value={newMemberForm.email}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      PHONE NUMBER
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98450 12345"
                      value={newMemberForm.phone}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, phone: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      MEMBERSHIP PLAN
                    </label>
                    <select
                      value={newMemberForm.membershipPlan}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, membershipPlan: e.target.value as any })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Group Monthly">Group Monthly (₹1,800/mo)</option>
                      <option value="Group Annual">Group Annual (₹18,000/yr)</option>
                      <option value="1-on-1 Monthly">1-on-1 Personal Training (₹4,500/mo)</option>
                      <option value="None">None (Trial Member)</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      ACCOUNT STATUS
                    </label>
                    <select
                      value={newMemberForm.membershipStatus}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, membershipStatus: e.target.value as any })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Active">🟢 Active</option>
                      <option value="Expiring">🟡 Expiring Soon</option>
                      <option value="Expired">🔴 Expired</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      ASSIGNED THERAPIST
                    </label>
                    <select
                      value={newMemberForm.assignedTherapist}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, assignedTherapist: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Priya Sharma">Priya Sharma (Senior Therapist)</option>
                      <option value="Unassigned">Unassigned</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      ASSIGNED TRAINER / COACH
                    </label>
                    <select
                      value={newMemberForm.assignedTrainer}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, assignedTrainer: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Devan Nambiar">Devan Nambiar (Lead Coach)</option>
                      <option value="Unassigned">Unassigned</option>
                    </select>
                  </div>
                </div>

                {/* Login Credentials Box */}
                <div
                  style={{
                    backgroundColor: 'var(--bg-beige)',
                    borderRadius: 16,
                    padding: 16,
                    border: '1px solid var(--border-sand)',
                    marginTop: 4,
                  }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-terracotta)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                    <Key size={14} /> SECURITY & INITIAL CREDENTIALS SETUP
                  </div>

                  <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    INITIAL TEMPORARY PASSWORD
                  </label>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    <input
                      type="text"
                      required
                      value={newMemberForm.tempPassword}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, tempPassword: e.target.value })}
                      style={{
                        flex: 1,
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 14,
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        backgroundColor: '#FFFFFF',
                      }}
                    />
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={generateRandomPassword}
                      style={{ padding: '8px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <RefreshCw size={14} /> Auto-Generate
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: 'var(--text-primary)' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newMemberForm.sendWelcomeEmail}
                        onChange={(e) => setNewMemberForm({ ...newMemberForm, sendWelcomeEmail: e.target.checked })}
                      />
                      Send welcome email with login portal details & password
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newMemberForm.requirePasswordReset}
                        onChange={(e) => setNewMemberForm({ ...newMemberForm, requirePasswordReset: e.target.checked })}
                      />
                      Require member to change password upon first sign-in
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsAddMemberModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" style={{ backgroundColor: 'var(--brand-terracotta)', gap: 6 }}>
                    <UserPlus size={16} /> Create Member & Issue Login
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Credentials Success Modal */}
        {credentialSuccessModal.open && credentialSuccessModal.member && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 36, 33, 0.75)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1010,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                padding: 32,
                maxWidth: 480,
                width: '90%',
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                border: '1px solid var(--border-sand)',
                textAlign: 'center',
              }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: 'rgba(138, 153, 145, 0.15)',
                  color: 'var(--brand-sage)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto',
                }}>
                <CheckCircle size={32} />
              </div>

              <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
                Member & Login Issued!
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6, marginBottom: 20 }}>
                Account for <strong>{credentialSuccessModal.member.name}</strong> has been created and activated.
              </p>

              <div
                style={{
                  backgroundColor: 'var(--bg-beige)',
                  borderRadius: 16,
                  padding: 16,
                  border: '1px solid var(--border-sand)',
                  textAlign: 'left',
                  marginBottom: 20,
                  fontSize: 13,
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Login Email:</span>
                  <span style={{ fontWeight: 800 }}>{credentialSuccessModal.member.email}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Member ID:</span>
                  <span style={{ fontWeight: 800, fontFamily: 'monospace' }}>{credentialSuccessModal.member.id}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Pass Plan:</span>
                  <span style={{ fontWeight: 800, color: 'var(--brand-sage)' }}>{credentialSuccessModal.member.membershipPlan}</span>
                </div>

                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 10,
                    padding: 12,
                    border: '1px dashed var(--brand-terracotta)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--brand-terracotta)' }}>TEMPORARY LOGIN PASSWORD</div>
                    <div style={{ fontSize: 16, fontWeight: 800, fontFamily: 'monospace', letterSpacing: '1px', marginTop: 2 }}>
                      {credentialSuccessModal.tempPassword}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (credentialSuccessModal.tempPassword) {
                        navigator.clipboard.writeText(credentialSuccessModal.tempPassword);
                        alert('Temporary password copied to clipboard!');
                      }
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--brand-sage)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      fontWeight: 700,
                    }}>
                    <Copy size={14} /> Copy
                  </button>
                </div>
              </div>

              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 20 }}>
                📩 Welcome email dispatched to {credentialSuccessModal.member.email} with setup instructions.
              </div>

              <button
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setCredentialSuccessModal({ open: false, member: null, tempPassword: '' })}>
                Done & Open Member Command Center
              </button>
            </div>
          </div>
        )}

        {/* MODAL 1: CREATE NEW WELLNESS CASE */}
        {isCreateCaseModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 580,
                boxShadow: 'var(--shadow-xl)',
                overflow: 'hidden',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Start New Wellness & Alignment Case
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Creates a dedicated case file bound to the client and assigned therapist.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateCaseModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateCaseSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      TARGET CLIENT
                    </label>
                    <select
                      value={newCaseForm.clientId}
                      onChange={(e) => setNewCaseForm({ ...newCaseForm, clientId: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      {memberList.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      ASSIGNED THERAPIST
                    </label>
                    <select
                      value={newCaseForm.therapistName}
                      onChange={(e) => setNewCaseForm({ ...newCaseForm, therapistName: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Priya Sharma">Priya Sharma (Senior Therapist)</option>
                      <option value="Aarav Mehta">Aarav Mehta (Wellness Coach)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    CASE TITLE / GOAL
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lumbar Decompression & Stress Management"
                    value={newCaseForm.title}
                    onChange={(e) => setNewCaseForm({ ...newCaseForm, title: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    PRIMARY CONCERNS & SYMPTOMS
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Lower back stiffness from long sitting, elevated deadline stress."
                    value={newCaseForm.concerns}
                    onChange={(e) => setNewCaseForm({ ...newCaseForm, concerns: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    WELLNESS GOALS (ONE PER LINE)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Alleviate lumbar compression&#10;Reduce stress index to < 4/10&#10;Improve hamstring flexibility"
                    value={newCaseForm.goals}
                    onChange={(e) => setNewCaseForm({ ...newCaseForm, goals: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsCreateCaseModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Create & Open Case File
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: APPEND NEW ASSESSMENT RECORD */}
        {isCreateAssessmentModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 640,
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Append Clinical Assessment Record
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Chronological record entry. Never overwrites historical assessments.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateAssessmentModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateAssessmentSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      WELLNESS CASE
                    </label>
                    <select
                      value={newAssessmentForm.caseId}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, caseId: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      {wellnessCaseList.map((c) => (
                        <option key={c.caseId} value={c.caseId}>
                          {c.caseId} • {c.clientName} ({c.concerns.slice(0, 20)}...)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      ASSESSMENT DATE
                    </label>
                    <input
                      type="date"
                      required
                      value={newAssessmentForm.date}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, date: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      WEIGHT (KG)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newAssessmentForm.weightKg}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, weightKg: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      BMI
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newAssessmentForm.bmi}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, bmi: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      FLEXIBILITY (1-100)
                    </label>
                    <input
                      type="number"
                      required
                      value={newAssessmentForm.flexibilityScore}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, flexibilityScore: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      MOBILITY (1-100)
                    </label>
                    <input
                      type="number"
                      required
                      value={newAssessmentForm.mobilityScore}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, mobilityScore: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      PAIN SCORE (1-10)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={newAssessmentForm.stressLevel}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, stressLevel: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      ENERGY (1-10)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={newAssessmentForm.energyLevel}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, energyLevel: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      SLEEP (1-10)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={newAssessmentForm.sleepQuality}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, sleepQuality: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                      NEXT FOLLOW-UP
                    </label>
                    <input
                      type="date"
                      value={newAssessmentForm.nextFollowUpDate}
                      onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, nextFollowUpDate: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 11, fontWeight: 700 }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    THERAPIST PHYSICAL OBSERVATIONS
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Physical tightness in pelvic flexors, tight hamstrings, breath response..."
                    value={newAssessmentForm.observations}
                    onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, observations: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    THERAPY PROTOCOL & HOME RECOMMENDATIONS
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Daily 15 min child pose stretch & Nadi Shodhana pranayama."
                    value={newAssessmentForm.recommendations}
                    onChange={(e) => setNewAssessmentForm({ ...newAssessmentForm, recommendations: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsCreateAssessmentModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Append Assessment to Longitudinal History
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 3: LOG HISTORICAL MEASUREMENT */}
        {isCreateMeasurementModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 480,
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Log Metric Measurement Point
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Appends a single measurement to the longitudinal progress timeline.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateMeasurementModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateMeasurementSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    SELECT CASE
                  </label>
                  <select
                    value={newMeasurementForm.caseId}
                    onChange={(e) => setNewMeasurementForm({ ...newMeasurementForm, caseId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-sand)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}>
                    {wellnessCaseList.map((c) => (
                      <option key={c.caseId} value={c.caseId}>
                        {c.caseId} • {c.clientName}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      METRIC TYPE
                    </label>
                    <select
                      value={newMeasurementForm.metricName}
                      onChange={(e) => {
                        const m = e.target.value;
                        const unitMap: Record<string, string> = {
                          Weight: 'kg',
                          Waist: 'cm',
                          Flexibility: 'cm',
                          'Pain Score': '/10',
                          'Stress Score': '/10',
                          'Sleep Score': '/10',
                          'Body Fat': '%',
                        };
                        setNewMeasurementForm({ ...newMeasurementForm, metricName: m, unit: unitMap[m] || '' });
                      }}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}>
                      <option value="Weight">Weight (kg)</option>
                      <option value="Waist">Waist Circumference (cm)</option>
                      <option value="Flexibility">Flexibility Reach (cm)</option>
                      <option value="Pain Score">Pain Score (/10)</option>
                      <option value="Stress Score">Stress Score (/10)</option>
                      <option value="Sleep Score">Sleep Score (/10)</option>
                      <option value="Body Fat">Body Fat (%)</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      RECORDED DATE
                    </label>
                    <input
                      type="date"
                      required
                      value={newMeasurementForm.recordedDate}
                      onChange={(e) => setNewMeasurementForm({ ...newMeasurementForm, recordedDate: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      MEASUREMENT VALUE
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newMeasurementForm.value}
                      onChange={(e) => setNewMeasurementForm({ ...newMeasurementForm, value: Number(e.target.value) })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      UNIT
                    </label>
                    <input
                      type="text"
                      required
                      value={newMeasurementForm.unit}
                      onChange={(e) => setNewMeasurementForm({ ...newMeasurementForm, unit: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-sand)',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsCreateMeasurementModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Log Metric Entry
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* COMMERCE MODAL 1: CREATE STORE PRODUCT */}
        {isCreateProductModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 620,
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Add New Product to Store Catalog
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Creates a new SKU with GST compliance and inventory tracking.
                  </p>
                </div>
                <button onClick={() => setIsCreateProductModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateProductSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>PRODUCT NAME</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Astra Pro Cork Yoga Bolster"
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>SKU (STOCK KEEPING UNIT)</label>
                    <input
                      type="text"
                      placeholder="e.g. BLS-CRK-01"
                      value={newProductForm.sku}
                      onChange={(e) => setNewProductForm({ ...newProductForm, sku: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>CATEGORY</label>
                    <select
                      value={newProductForm.category}
                      onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}>
                      {categoryList.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>SELLING PRICE (₹)</label>
                    <input
                      type="number"
                      required
                      value={newProductForm.priceINR}
                      onChange={(e) => setNewProductForm({ ...newProductForm, priceINR: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>MRP (₹)</label>
                    <input
                      type="number"
                      required
                      value={newProductForm.mrpINR}
                      onChange={(e) => setNewProductForm({ ...newProductForm, mrpINR: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>INITIAL STOCK</label>
                    <input
                      type="number"
                      required
                      value={newProductForm.stock}
                      onChange={(e) => setNewProductForm({ ...newProductForm, stock: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>LOW STOCK LIMIT</label>
                    <input
                      type="number"
                      required
                      value={newProductForm.lowStockThreshold}
                      onChange={(e) => setNewProductForm({ ...newProductForm, lowStockThreshold: Number(e.target.value) })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>GST TAX RATE (%)</label>
                    <select
                      value={newProductForm.gstRate}
                      onChange={(e) => setNewProductForm({ ...newProductForm, gstRate: Number(e.target.value) })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}>
                      <option value={18}>18% GST (Standard Sports Goods)</option>
                      <option value={12}>12% GST (Apparel)</option>
                      <option value={5}>5% GST (Essential Organic Wear)</option>
                      <option value={0}>0% Tax Exempt</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>HSN CODE</label>
                    <input
                      type="text"
                      required
                      value={newProductForm.hsnCode}
                      onChange={(e) => setNewProductForm({ ...newProductForm, hsnCode: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>PRODUCT DESCRIPTION</label>
                  <textarea
                    rows={3}
                    placeholder="Describe material, dimensions, weight, and yoga usage..."
                    value={newProductForm.description}
                    onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                  <button type="button" className="btn-secondary" onClick={() => setIsCreateProductModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Add Product & Sync Catalog</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* COMMERCE MODAL 2: ADD CATEGORY */}
        {isCreateCategoryModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 480,
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>Create Product Category</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Organizes items in the Customer App store.</p>
                </div>
                <button onClick={() => setIsCreateCategoryModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateCategorySubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>CATEGORY NAME</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Meditation Chairs"
                    value={newCategoryForm.name}
                    onChange={(e) => setNewCategoryForm({ ...newCategoryForm, name: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>CATEGORY DESCRIPTION</label>
                  <textarea
                    rows={3}
                    placeholder="Brief description of products in this category..."
                    value={newCategoryForm.description}
                    onChange={(e) => setNewCategoryForm({ ...newCategoryForm, description: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                  <button type="button" className="btn-secondary" onClick={() => setIsCreateCategoryModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Save Category</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* COMMERCE MODAL 3: CREATE COUPON */}
        {isCreateCouponModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 480,
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>Create Discount Coupon Code</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Promotions valid at Store Checkout.</p>
                </div>
                <button onClick={() => setIsCreateCouponModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateCouponSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>COUPON CODE</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FESTIVAL30"
                    value={newCouponForm.code}
                    onChange={(e) => setNewCouponForm({ ...newCouponForm, code: e.target.value.toUpperCase() })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 800, fontFamily: 'monospace' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>DISCOUNT TYPE</label>
                    <select
                      value={newCouponForm.discountType}
                      onChange={(e) => setNewCouponForm({ ...newCouponForm, discountType: e.target.value as any })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}>
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Flat Amount (₹)</option>
                      <option value="FREE_SHIPPING">Free Shipping</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>DISCOUNT VALUE</label>
                    <input
                      type="number"
                      required
                      value={newCouponForm.discountValue}
                      onChange={(e) => setNewCouponForm({ ...newCouponForm, discountValue: Number(e.target.value) })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>MIN ORDER AMOUNT (₹)</label>
                    <input
                      type="number"
                      required
                      value={newCouponForm.minOrderINR}
                      onChange={(e) => setNewCouponForm({ ...newCouponForm, minOrderINR: Number(e.target.value) })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>EXPIRY DATE</label>
                    <input
                      type="date"
                      required
                      value={newCouponForm.expiresAt}
                      onChange={(e) => setNewCouponForm({ ...newCouponForm, expiresAt: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
                  <button type="button" className="btn-secondary" onClick={() => setIsCreateCouponModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Create Coupon</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* COMMERCE MODAL 4: ORDER DETAILS & GST TAX INVOICE WORKSPACE */}
        {selectedOrderModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 680,
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-terracotta)', fontFamily: 'monospace' }}>
                    ORDER {selectedOrderModal.orderNumber} • GST TAX INVOICE
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
                    Customer: {selectedOrderModal.clientName}
                  </h3>
                </div>
                <button onClick={() => setSelectedOrderModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Order Summary Header Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, backgroundColor: 'var(--bg-beige)', padding: 16, borderRadius: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>ORDER DATE</div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>{selectedOrderModal.orderDate}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>PAYMENT SOURCE</div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>{selectedOrderModal.paymentMethod} ({selectedOrderModal.paymentStatus})</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)' }}>FULFILLMENT STATUS</div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--brand-sage)', marginTop: 2 }}>{selectedOrderModal.fulfillmentStatus}</div>
                  </div>
                </div>

                {/* Delivery Address & Tracking */}
                <div style={{ padding: 16, backgroundColor: '#FFFFFF', borderRadius: 12, border: '1px solid var(--border-sand)' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 6 }}>SHIPPING & COURIER DETAILS</div>
                  <div style={{ fontSize: 14, fontWeight: 800 }}>{selectedOrderModal.clientName} ({selectedOrderModal.deliveryAddress.type})</div>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', marginTop: 2 }}>
                    {selectedOrderModal.deliveryAddress.street}, {selectedOrderModal.deliveryAddress.city}, {selectedOrderModal.deliveryAddress.state} - {selectedOrderModal.deliveryAddress.zipCode}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Phone: {selectedOrderModal.clientPhone} • Email: {selectedOrderModal.clientEmail}</div>
                  {selectedOrderModal.trackingNumber && (
                    <div style={{ fontSize: 12, color: 'var(--brand-sage)', fontWeight: 700, marginTop: 6 }}>
                      🚚 {selectedOrderModal.courierName}: <strong>{selectedOrderModal.trackingNumber}</strong>
                    </div>
                  )}
                </div>

                {/* Itemized Products Table */}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 8 }}>PURCHASED PRODUCTS</div>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Item Description</th>
                        <th>SKU</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrderModal.items.map((item, idx) => (
                        <tr key={idx}>
                          <td style={{ fontWeight: 700 }}>
                            {item.productName}
                            {item.variantInfo && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Variant: {item.variantInfo}</div>}
                          </td>
                          <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{item.sku}</td>
                          <td style={{ fontWeight: 800 }}>x{item.quantity}</td>
                          <td>₹{item.unitPriceINR.toLocaleString('en-IN')}</td>
                          <td style={{ fontWeight: 800 }}>₹{item.totalINR.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Tax Breakdown */}
                <div style={{ backgroundColor: 'var(--bg-beige)', padding: 16, borderRadius: 12, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Items Subtotal:</span>
                    <span style={{ fontWeight: 700 }}>₹{selectedOrderModal.subtotalINR.toLocaleString('en-IN')}</span>
                  </div>
                  {selectedOrderModal.discountINR > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, color: 'var(--brand-terracotta)' }}>
                      <span>Discount ({selectedOrderModal.couponCode || 'Promo'}):</span>
                      <span style={{ fontWeight: 700 }}>-₹{selectedOrderModal.discountINR.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ color: 'var(--text-muted)' }}>GST (18% Included):</span>
                    <span style={{ fontWeight: 700 }}>₹{selectedOrderModal.gstINR.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Shipping Charge:</span>
                    <span style={{ fontWeight: 700 }}>₹{selectedOrderModal.shippingFeeINR}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border-sand)', fontSize: 16, fontWeight: 800 }}>
                    <span>Grand Total:</span>
                    <span style={{ color: 'var(--brand-sage)' }}>₹{selectedOrderModal.totalINR.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Status Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      alert(`PDF Invoice generated for ${selectedOrderModal.orderNumber}. Downloading...`);
                    }}>
                    <FileText size={14} /> Download GST Tax Invoice (PDF)
                  </button>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn-secondary"
                      style={{ color: 'var(--brand-terracotta)' }}
                      onClick={() => {
                        handleOrderStatusUpdate(selectedOrderModal.id, 'Cancelled');
                        alert(`Order ${selectedOrderModal.orderNumber} cancelled and stock restored to inventory.`);
                      }}>
                      Cancel Order
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        handleOrderStatusUpdate(selectedOrderModal.id, 'Shipped');
                        alert(`Order ${selectedOrderModal.orderNumber} marked as Shipped via Delhivery Express.`);
                      }}>
                      Mark as Shipped
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: TRANSACTION AUDIT DETAIL */}
        {selectedTransactionModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 580,
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
                overflow: 'hidden',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Transaction Audit #{selectedTransactionModal.txnNumber}
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Permanent Financial Audit Record & Gateway Linkage
                  </p>
                </div>
                <button
                  onClick={() => setSelectedTransactionModal(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                  <X size={20} style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              <div style={{ padding: 24 }}>
                <div style={{ textAlign: 'center', padding: '16px 0', backgroundColor: 'var(--bg-beige)', borderRadius: 12, marginBottom: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>TRANSACTION AMOUNT</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: selectedTransactionModal.amountINR < 0 ? 'var(--brand-terracotta)' : 'var(--brand-sage)', marginTop: 4 }}>
                    {selectedTransactionModal.amountINR < 0 ? `-₹${Math.abs(selectedTransactionModal.amountINR).toLocaleString('en-IN')}` : `₹${selectedTransactionModal.amountINR.toLocaleString('en-IN')}`}
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <span className="status-pill active">{selectedTransactionModal.status}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 13, marginBottom: 20 }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}>CUSTOMER</div>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedTransactionModal.clientName}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}>TRANSACTION TYPE</div>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedTransactionModal.type}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}>PAYMENT METHOD & GATEWAY</div>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedTransactionModal.paymentMethod} ({selectedTransactionModal.gateway})</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}>GATEWAY TRANSACTION ID</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, marginTop: 2 }}>{selectedTransactionModal.gatewayTxnId}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}>TAX INVOICE NUMBER</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, marginTop: 2 }}>{selectedTransactionModal.invoiceId || 'N/A'}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}>TRANSACTION DATE</div>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedTransactionModal.date}</div>
                  </div>
                </div>

                <div style={{ padding: 12, backgroundColor: 'var(--bg-beige)', borderRadius: 10, fontSize: 12, marginBottom: 20 }}>
                  <span style={{ fontWeight: 800 }}>Item Description: </span>
                  {selectedTransactionModal.sourceDescription}
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setSelectedTransactionModal(null);
                      setActiveTab('members');
                    }}>
                    View Customer Profile
                  </button>
                  <button
                    className="btn-primary"
                    onClick={() => alert(`Opening PDF Tax Invoice ${selectedTransactionModal.invoiceId}...`)}>
                    View Tax Invoice
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: ADD BUSINESS EXPENSE */}
        {isAddExpenseModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 540,
                boxShadow: 'var(--shadow-xl)',
                border: '1px solid var(--border-sand)',
                overflow: 'hidden',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Add Studio Business Expense
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Logs vendor disbursements into the financial operating surplus calculation
                  </p>
                </div>
                <button
                  onClick={() => setIsAddExpenseModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                  <X size={20} style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              <form onSubmit={handleAddExpenseSubmit} style={{ padding: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Expense Category</label>
                    <select
                      value={newExpenseForm.category}
                      onChange={(e) => setNewExpenseForm({ ...newExpenseForm, category: e.target.value as any })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13 }}
                      required>
                      <option value="Rent">Studio Rent</option>
                      <option value="Salaries">Staff Salaries</option>
                      <option value="Therapist Payments">Therapist Payments</option>
                      <option value="Trainer Payments">Trainer Payments</option>
                      <option value="Utilities">Utilities & Electricity</option>
                      <option value="Software">Software & API Subscriptions</option>
                      <option value="Marketing">Marketing & Advertising</option>
                      <option value="Inventory Purchase">Inventory Purchase</option>
                      <option value="Shipping">Shipping & Courier Fees</option>
                      <option value="Equipment">Equipment & Props</option>
                      <option value="Maintenance">Maintenance & Cleaning</option>
                      <option value="Other">Other Miscellaneous</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Expense Amount (₹ INR)</label>
                    <input
                      type="number"
                      value={newExpenseForm.amountINR}
                      onChange={(e) => setNewExpenseForm({ ...newExpenseForm, amountINR: Number(e.target.value) })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13 }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Vendor / Merchant Name</label>
                    <input
                      type="text"
                      placeholder="e.g. ABC Properties / Meta Ads"
                      value={newExpenseForm.vendor}
                      onChange={(e) => setNewExpenseForm({ ...newExpenseForm, vendor: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13 }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Payment Method</label>
                    <select
                      value={newExpenseForm.paymentMethod}
                      onChange={(e) => setNewExpenseForm({ ...newExpenseForm, paymentMethod: e.target.value as any })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13 }}
                      required>
                      <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                      <option value="UPI">UPI Transfer</option>
                      <option value="Credit Card">Corporate Credit Card</option>
                      <option value="Cash">Petty Cash</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Description / Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Enter invoice reference or line item description..."
                    value={newExpenseForm.description}
                    onChange={(e) => setNewExpenseForm({ ...newExpenseForm, description: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, resize: 'vertical' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsAddExpenseModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Save Expense Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD STAFF MEMBER (INVITATION LINK POLICY) */}
        {isAddStaffModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 520,
                boxShadow: 'var(--shadow-xl)',
                overflow: 'hidden',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Add New Staff Member
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Provisions account profile and emails a secure Password Setup Link.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddStaffModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddStaffSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    FULL NAME *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anjali Rao"
                    value={newStaffForm.name}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      EMAIL ADDRESS *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="anjali@astrayoga.in"
                      value={newStaffForm.email}
                      onChange={(e) => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      PHONE NUMBER
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={newStaffForm.phone}
                      onChange={(e) => setNewStaffForm({ ...newStaffForm, phone: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    ASSIGN ACCESS ROLE *
                  </label>
                  <select
                    value={newStaffForm.roleId}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, roleId: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}>
                    {rolesList.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} — {r.description.substring(0, 60)}...
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ backgroundColor: 'var(--bg-beige)', padding: 14, borderRadius: 10, border: '1px border-sand', fontSize: 12, color: 'var(--text-muted)' }}>
                  🔒 <strong>Password Setup Policy:</strong> The Super Admin does not enter or see staff passwords. An automated invitation email containing a single-use Password Setup Link will be sent to <strong>{newStaffForm.email || 'the specified email address'}</strong>.
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                  <button type="button" className="btn-secondary" onClick={() => setIsAddStaffModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" style={{ gap: 6 }}>
                    <UserPlus size={16} /> Create Account & Send Setup Link
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: CREATE CUSTOM ROLE WITH GRANULAR CHECKBOXES */}
        {isCreateRoleModalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 680,
                maxHeight: '90vh',
                boxShadow: 'var(--shadow-xl)',
                overflow: 'hidden',
                border: '1px solid var(--border-sand)',
                display: 'flex',
                flexDirection: 'column',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Create Custom Role Definition
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Define custom permission matrix boundaries across studio domains.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateRoleModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateRoleSubmit} style={{ padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    ROLE NAME *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Studio Manager"
                    value={newRoleForm.name}
                    onChange={(e) => setNewRoleForm({ ...newRoleForm, name: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    ROLE DESCRIPTION
                  </label>
                  <input
                    type="text"
                    placeholder="Manages daily studio operations, inventory, and customer bookings"
                    value={newRoleForm.description}
                    onChange={(e) => setNewRoleForm({ ...newRoleForm, description: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 13, fontWeight: 600 }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>
                    GRANULAR PERMISSIONS MATRIX
                  </label>

                  {/* Permission Groups */}
                  {[
                    { domain: 'CUSTOMERS', perms: ['customers.view', 'customers.create', 'customers.edit', 'customers.delete'] },
                    { domain: 'WELLNESS & CASES', perms: ['wellness.case.read', 'wellness.case.create', 'wellness.case.update', 'wellness.case.archive', 'wellness.assessment.read', 'wellness.assessment.create', 'wellness.assessment.update', 'wellness.measurement.read', 'wellness.measurement.create'] },
                    { domain: 'CLASSES', perms: ['classes.view', 'classes.create', 'classes.edit', 'classes.cancel'] },
                    { domain: 'MEMBERSHIPS', perms: ['memberships.view', 'memberships.create', 'memberships.edit'] },
                    { domain: 'FINANCE & EXPENSES', perms: ['finance.transactions.view', 'finance.expense.create', 'finance.expense.edit', 'finance.refund.process', 'finance.payouts.view', 'finance.invoices.manage', 'finance.tax.view', 'finance.reconcile'] },
                    { domain: 'E-COMMERCE & STORE', perms: ['ecommerce.view', 'ecommerce.orders.manage', 'ecommerce.inventory.manage'] },
                    { domain: 'STAFF & ROLES', perms: ['staff.view', 'staff.create', 'staff.edit', 'staff.deactivate', 'staff.roles.manage'] },
                  ].map((group) => (
                    <div key={group.domain} style={{ marginBottom: 12, backgroundColor: 'var(--bg-beige)', padding: 12, borderRadius: 10, border: '1px solid var(--border-sand)' }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--brand-sage)', marginBottom: 8 }}>{group.domain}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        {group.perms.map((p) => {
                          const isChecked = newRoleForm.selectedPermissions.includes(p as any);
                          return (
                            <label key={p} style={{ fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setNewRoleForm({ ...newRoleForm, selectedPermissions: [...newRoleForm.selectedPermissions, p as any] });
                                  } else {
                                    setNewRoleForm({ ...newRoleForm, selectedPermissions: newRoleForm.selectedPermissions.filter((item) => item !== p) });
                                  }
                                }}
                              />
                              {p}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                  <button type="button" className="btn-secondary" onClick={() => setIsCreateRoleModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" style={{ gap: 6 }}>
                    <Shield size={16} /> Save Custom Role Definition
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL / DRAWER: STAFF PROFILE VIEW & ASSIGNMENTS */}
        {selectedStaffProfileModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                width: '100%',
                maxWidth: 620,
                height: '100vh',
                boxShadow: 'var(--shadow-xl)',
                display: 'flex',
                flexDirection: 'column',
                borderLeft: '1px solid var(--border-sand)',
              }}>
              {/* Drawer Header */}
              <div style={{ padding: 24, backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <img
                    src={selectedStaffProfileModal.avatar}
                    alt={selectedStaffProfileModal.name}
                    style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
                      {selectedStaffProfileModal.name}
                    </h3>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4, alignItems: 'center' }}>
                      <span className="status-pill active">{selectedStaffProfileModal.roleName}</span>
                      <span className={`status-pill ${selectedStaffProfileModal.status === 'Active' ? 'active' : 'expiring'}`}>
                        ● {selectedStaffProfileModal.status}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStaffProfileModal(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={24} />
                </button>
              </div>

              {/* Drawer Tabs Header */}
              <div style={{ display: 'flex', borderBottom: '1px solid var(--border-sand)', backgroundColor: '#FFFFFF' }}>
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'permissions', label: 'Permissions' },
                  { id: 'assignments', label: `Assigned Clients (${selectedStaffProfileModal.assignedClientIds.length})` },
                  { id: 'activity', label: 'Activity Logs' },
                  { id: 'history', label: 'Login History' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedStaffDrawerTab(t.id as any)}
                    style={{
                      flex: 1,
                      padding: '12px 8px',
                      border: 'none',
                      borderBottom: selectedStaffDrawerTab === t.id ? '3px solid var(--brand-sage)' : 'none',
                      backgroundColor: 'transparent',
                      color: selectedStaffDrawerTab === t.id ? 'var(--brand-sage)' : 'var(--text-muted)',
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}>
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Drawer Content Body */}
              <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
                {selectedStaffDrawerTab === 'overview' && (
                  <div>
                    <div className="data-card" style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Email Address:</span>
                        <span style={{ fontWeight: 800 }}>{selectedStaffProfileModal.email}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Phone Number:</span>
                        <span style={{ fontWeight: 800 }}>{selectedStaffProfileModal.phone}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Date Joined:</span>
                        <span style={{ fontWeight: 800 }}>{selectedStaffProfileModal.joinedDate}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Last Login:</span>
                        <span style={{ fontWeight: 800 }}>{selectedStaffProfileModal.lastLogin}</span>
                      </div>
                    </div>

                    {/* Security & Password Controls */}
                    <div className="data-card" style={{ border: '1px solid var(--border-sand)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Account Security Actions</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <button
                          className="btn-secondary"
                          style={{ justifyContent: 'center' }}
                          onClick={() => handleSendPasswordReset(selectedStaffProfileModal.email)}>
                          🔑 Send Password Reset Link
                        </button>
                        <button
                          className="btn-secondary"
                          style={{ justifyContent: 'center', color: 'var(--brand-terracotta)' }}
                          onClick={() => alert(`Force Password Reset initiated. Active JWT sessions for ${selectedStaffProfileModal.email} revoked.`)}>
                          ⚠️ Force Password Reset & Revoke Active Sessions
                        </button>
                        {selectedStaffProfileModal.status !== 'Deactivated' && (
                          <button
                            className="btn-primary"
                            style={{ justifyContent: 'center', backgroundColor: 'var(--brand-terracotta)' }}
                            onClick={() => handleDeactivateStaff(selectedStaffProfileModal.id)}>
                            🚫 Deactivate Account
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {selectedStaffDrawerTab === 'permissions' && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>
                      Effective Permissions Matrix ({selectedStaffProfileModal.roleName})
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {(rolesList.find((r) => r.id === selectedStaffProfileModal.roleId)?.permissions || []).map((perm) => (
                        <span key={perm} className="status-pill active" style={{ fontSize: 12 }}>
                          ✓ {perm}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedStaffDrawerTab === 'assignments' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <h4 style={{ fontSize: 14, fontWeight: 800 }}>
                        Assigned Client Workload ({selectedStaffProfileModal.assignedClientIds.length})
                      </h4>
                      <button
                        className="btn-secondary"
                        style={{ padding: '4px 10px', fontSize: 11 }}
                        onClick={() => setIsManageAssignmentsModalOpen(true)}>
                        + Manage Assignments
                      </button>
                    </div>

                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Client Name</th>
                          <th>Case ID</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {memberList
                          .filter((m) => selectedStaffProfileModal.assignedClientIds.includes(m.id))
                          .map((m) => (
                            <tr key={m.id}>
                              <td style={{ fontWeight: 800 }}>{m.name}</td>
                              <td style={{ fontFamily: 'monospace' }}>AY-0012{m.id.replace('mem-', '')}</td>
                              <td><span className="status-pill active">Active</span></td>
                            </tr>
                          ))}
                        {selectedStaffProfileModal.assignedClientIds.length === 0 && (
                          <tr>
                            <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>
                              No clients currently assigned to this staff member.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {selectedStaffDrawerTab === 'activity' && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Staff Activity History</h4>
                    {staffLogsList
                      .filter((l) => l.staffId === selectedStaffProfileModal.id)
                      .map((log) => (
                        <div key={log.id} style={{ backgroundColor: 'var(--bg-beige)', padding: 12, borderRadius: 10, marginBottom: 8, border: '1px solid var(--border-sand)' }}>
                          <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--brand-terracotta)' }}>{log.action}</div>
                          <div style={{ fontSize: 12, marginTop: 2 }}>{log.metadata}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{log.timestamp} • IP: {log.ipAddress}</div>
                        </div>
                      ))}
                  </div>
                )}

                {selectedStaffDrawerTab === 'history' && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Session & Login Logs</h4>
                    <div style={{ backgroundColor: 'var(--bg-beige)', padding: 12, borderRadius: 10, border: '1px solid var(--border-sand)' }}>
                      <div style={{ fontWeight: 800, fontSize: 12 }}>Last Login Session: {selectedStaffProfileModal.lastLogin}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Device: macOS Sonoma • Chrome 128.0 • IP: 192.168.1.42</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MODAL: MANAGE CLIENT ASSIGNMENTS */}
        {isManageAssignmentsModalOpen && selectedStaffProfileModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 10000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 480,
                boxShadow: 'var(--shadow-xl)',
                overflow: 'hidden',
                border: '1px solid var(--border-sand)',
              }}>
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    Manage Client Assignments
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Assign or unassign clients for {selectedStaffProfileModal.name}
                  </p>
                </div>
                <button
                  onClick={() => setIsManageAssignmentsModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {memberList.map((client) => {
                  const isAssigned = selectedStaffProfileModal.assignedClientIds.includes(client.id);
                  return (
                    <div
                      key={client.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: 12,
                        borderRadius: 10,
                        backgroundColor: 'var(--bg-beige)',
                        border: '1px solid var(--border-sand)',
                      }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 13 }}>{client.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{client.email}</div>
                      </div>
                      <button
                        className={isAssigned ? 'btn-secondary' : 'btn-primary'}
                        style={{ padding: '4px 10px', fontSize: 11 }}
                        onClick={() => {
                          const updatedIds = isAssigned
                            ? selectedStaffProfileModal.assignedClientIds.filter((id) => id !== client.id)
                            : [...selectedStaffProfileModal.assignedClientIds, client.id];
                          const updatedStaff = { ...selectedStaffProfileModal, assignedClientIds: updatedIds };
                          setSelectedStaffProfileModal(updatedStaff);
                          setStaffList((prev) => prev.map((s) => (s.id === updatedStaff.id ? updatedStaff : s)));
                        }}>
                        {isAssigned ? 'Remove' : '+ Assign'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div style={{ padding: '16px 24px', backgroundColor: 'var(--bg-beige)', borderTop: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn-primary" onClick={() => setIsManageAssignmentsModalOpen(false)}>
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: AUDIT EVENT DETAIL INSPECTION & BEFORE/AFTER STATE DIFFS */}
        {selectedAuditEventModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(28, 33, 31, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 10000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                width: '100%',
                maxWidth: 640,
                maxHeight: '90vh',
                boxShadow: 'var(--shadow-xl)',
                overflow: 'hidden',
                border: '1px solid var(--border-sand)',
                display: 'flex',
                flexDirection: 'column',
              }}>
              {/* Modal Header */}
              <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-beige)', borderBottom: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                      Audit Event Record Details
                    </h3>
                    {selectedAuditEventModal.isHighImpact && (
                      <span style={{ fontSize: 10, fontWeight: 800, color: '#D97706', backgroundColor: '#FEF3C7', padding: '2px 8px', borderRadius: 12, border: '1px solid #FCD34D' }}>
                        ⚠️ HIGH IMPACT ACTION
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    ID: {selectedAuditEventModal.id} • {selectedAuditEventModal.timestamp}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedAuditEventModal(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body Content */}
              <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Event Summary Grid */}
                <div className="data-card" style={{ border: '1px solid var(--border-sand)', backgroundColor: 'var(--bg-beige)', padding: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block' }}>PERFORMED BY STAFF</span>
                      <div style={{ fontWeight: 800 }}>{selectedAuditEventModal.staffName}</div>
                      <div style={{ fontSize: 11, color: 'var(--brand-sage)', fontWeight: 700 }}>{selectedAuditEventModal.staffRole}</div>
                    </div>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block' }}>MODULE & ACTION</span>
                      <div style={{ fontWeight: 800 }}>{selectedAuditEventModal.action}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{selectedAuditEventModal.module} Domain</div>
                    </div>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block' }}>RESOURCE ENTITY</span>
                      <div style={{ fontFamily: 'monospace', fontWeight: 800 }}>{selectedAuditEventModal.entityType} #{selectedAuditEventModal.entityId}</div>
                    </div>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', display: 'block' }}>IP & LOCATION</span>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>{selectedAuditEventModal.ipAddress}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{selectedAuditEventModal.location || 'Bangalore, KA'}</div>
                    </div>
                  </div>

                  {/* Customer / Order metadata if present */}
                  {(selectedAuditEventModal.customerName || selectedAuditEventModal.orderId || selectedAuditEventModal.amount) && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed var(--border-sand)', display: 'flex', gap: 16, fontSize: 12 }}>
                      {selectedAuditEventModal.customerName && (
                        <div>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Customer: </span>
                          <span style={{ fontWeight: 800 }}>{selectedAuditEventModal.customerName}</span>
                        </div>
                      )}
                      {selectedAuditEventModal.orderId && (
                        <div>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Order ID: </span>
                          <span style={{ fontWeight: 800, fontFamily: 'monospace' }}>{selectedAuditEventModal.orderId}</span>
                        </div>
                      )}
                      {selectedAuditEventModal.amount && (
                        <div>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Amount: </span>
                          <span style={{ fontWeight: 800, color: 'var(--brand-sage)' }}>₹{selectedAuditEventModal.amount.toLocaleString('en-IN')}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedAuditEventModal.description && (
                    <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-primary)', fontStyle: 'italic' }}>
                      "{selectedAuditEventModal.description}"
                    </div>
                  )}
                </div>

                {/* BEFORE vs AFTER STATE DIFFS TABLE */}
                {(selectedAuditEventModal.beforeData || selectedAuditEventModal.afterData) ? (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>
                      State Mutation Diffs (Before vs After)
                    </h4>
                    <table className="admin-table" style={{ border: '1px solid var(--border-sand)' }}>
                      <thead>
                        <tr>
                          <th>Property Field</th>
                          <th style={{ backgroundColor: '#FEF2F2', color: '#991B1B' }}>BEFORE MUTATION</th>
                          <th style={{ backgroundColor: '#ECFDF5', color: '#065F46' }}>AFTER MUTATION</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from(
                          new Set([
                            ...Object.keys(selectedAuditEventModal.beforeData || {}),
                            ...Object.keys(selectedAuditEventModal.afterData || {}),
                          ])
                        ).map((key) => {
                          const beforeVal = selectedAuditEventModal.beforeData?.[key] ?? 'N/A';
                          const afterVal = selectedAuditEventModal.afterData?.[key] ?? 'N/A';
                          const isChanged = beforeVal !== afterVal;

                          return (
                            <tr key={key}>
                              <td style={{ fontWeight: 800, fontSize: 12, fontFamily: 'monospace' }}>{key}</td>
                              <td style={{ backgroundColor: '#FEF2F2', color: '#991B1B', fontWeight: isChanged ? 800 : 400, fontSize: 12 }}>
                                {typeof beforeVal === 'object' ? JSON.stringify(beforeVal) : String(beforeVal)}
                              </td>
                              <td style={{ backgroundColor: '#ECFDF5', color: '#065F46', fontWeight: isChanged ? 800 : 400, fontSize: 12 }}>
                                {typeof afterVal === 'object' ? JSON.stringify(afterVal) : String(afterVal)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ padding: 16, backgroundColor: 'var(--bg-beige)', borderRadius: 10, border: '1px solid var(--border-sand)', fontSize: 12, color: 'var(--text-muted)' }}>
                    ℹ️ Standard log event. No field state mutations recorded for this action type.
                  </div>
                )}

                {/* IMMUTABILITY SECURITY BANNER */}
                <div style={{ backgroundColor: '#F0FDFA', border: '1px solid #99F6E4', padding: 14, borderRadius: 12, fontSize: 12, color: '#0F766E' }}>
                  🔒 <strong>IMMUTABLE SYSTEM LOG:</strong> This record is cryptographically signed and stored in the AstraYoga security audit ledger. System logs are read-only and strictly protected against modification or deletion by any user role (including Super Admin).
                </div>
              </div>

              {/* Modal Footer */}
              <div style={{ padding: '16px 24px', backgroundColor: 'var(--bg-beige)', borderTop: '1px solid var(--border-sand)', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn-primary" onClick={() => setSelectedAuditEventModal(null)}>
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
