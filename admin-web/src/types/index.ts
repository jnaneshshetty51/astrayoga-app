export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'THERAPIST' | 'TRAINER' | 'STAFF';

export type Permission =
  | 'members.view'
  | 'members.edit'
  | 'wellness.view'
  | 'wellness.create'
  | 'wellness.edit'
  | 'assessments.create'
  | 'measurements.create'
  | 'membership.view'
  | 'membership.manage'
  | 'payments.view'
  | 'payments.refund'
  | 'classes.create'
  | 'classes.edit'
  | 'attendance.manage'
  | 'personal_training.manage'
  | 'products.manage'
  | 'orders.manage'
  | 'system.settings'
  | 'audit.view';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar: string;
  assignedClientsCount?: number;
  permissions?: Permission[];
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  membershipPlan: 'Group Monthly' | 'Group Annual' | '1-on-1 Monthly' | 'None';
  membershipStatus: 'Active' | 'Expiring' | 'Expired' | 'Cancelled';
  membershipExpiry: string;
  assignedTherapist?: string;
  assignedTrainer?: string;
  joinedDate: string;
  totalBookings: number;
  totalOrders: number;
  totalSpent: number;
}

export interface WellnessCaseFile {
  caseId: string;
  clientId: string;
  clientName: string;
  clientAvatar: string;
  therapistId: string;
  therapistName: string;
  createdDate: string;
  status: 'Active' | 'Pending Review' | 'Completed' | 'Archived';
  lastAssessmentDate: string;
  nextFollowUpDate: string;
  goals: string[];
  concerns: string;
  assessmentsCount: number;
  latestWeightKg: number;
  latestFlexibilityScore: number;
  latestStressLevel: number;
}

export interface HistoricalMeasurement {
  id: string;
  caseId: string;
  metricName: string; // 'Weight', 'Flexibility', 'Stress', 'BP'
  value: number;
  unit: string;
  recordedDate: string;
  recordedBy: string;
}

export interface AssessmentRecord {
  id: string;
  caseId: string;
  date: string;
  therapistName: string;
  type: 'Initial Assessment' | 'Follow-up Assessment';
  weightKg: number;
  bmi: number;
  flexibilityScore: number;
  mobilityScore: number;
  stressLevel: number; // 1-10
  energyLevel: number; // 1-10
  sleepQuality: number; // 1-10
  observations: string;
  recommendations: string;
  isDraft?: boolean;
}

export interface ScheduledClass {
  id: string;
  title: string;
  classType: 'Group' | '1-on-1';
  category: 'Hatha' | 'Vinyasa' | 'Pranayama' | 'Meditation';
  instructorName: string;
  time: string;
  date: string;
  bookedSeats: number;
  totalCapacity: number;
  googleMeetUrl: string;
  isLive: boolean;
}

export interface PersonalTrainingSession {
  id: string;
  clientName: string;
  trainerName: string;
  category: string;
  date: string;
  time: string;
  location: string;
  meetUrl: string;
  status: 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface MembershipPlanAdmin {
  id: string;
  version: number;
  title: string;
  type: 'Group' | '1-on-1';
  priceINR: number;
  interval: 'Monthly' | 'Annual';
  activeSubscribers: number;
  features: string[];
  isPopular?: boolean;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  status: 'Active' | 'Hidden' | 'Archived';
  description?: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  color?: string;
  size?: string;
  thickness?: string;
  priceINR: number;
  mrpINR: number;
  stock: number;
  reservedStock: number;
}

export interface AdminProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  priceINR: number;
  mrpINR: number;
  discountPercentage: number;
  stock: number;
  reservedStock: number;
  availableStock: number;
  lowStockThreshold: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Archived';
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  gstRate: number; // 18% GST
  hsnCode: string; // 9506
  description: string;
  variants?: ProductVariant[];
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPriceINR: number;
  totalINR: number;
  variantInfo?: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  items: OrderItem[];
  itemsCount: number;
  subtotalINR: number;
  discountINR: number;
  shippingFeeINR: number;
  gstINR: number;
  totalINR: number;
  couponCode?: string;
  paymentMethod: 'UPI' | 'Credit Card' | 'Netbanking' | 'Wallet';
  paymentStatus: 'Paid' | 'Pending' | 'Refunded' | 'Failed';
  fulfillmentStatus: 'Pending Payment' | 'Paid' | 'Processing' | 'Packed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Returned';
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    type: 'Home' | 'Work' | 'Other';
  };
  trackingNumber?: string;
  courierName?: string;
  orderDate: string;
  invoiceUrl?: string;
}

export interface CommerceCoupon {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
  discountValue: number;
  minOrderINR: number;
  maxDiscountINR?: number;
  expiresAt: string;
  usageCount: number;
  status: 'Active' | 'Expired' | 'Disabled';
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  clientId: string;
  clientName: string;
  productName: string;
  reason: 'Damaged' | 'Wrong Product' | 'Missing Item' | 'Defective' | 'Other';
  comments: string;
  status: 'Pending Review' | 'Approved' | 'Pickup Scheduled' | 'Refund Processed' | 'Rejected';
  refundAmountINR: number;
  requestedDate: string;
}

export interface SystemSettings {
  studioId: string;
  studioName: string;
  contactPhone: string;
  contactEmail: string;
  maxClassCapacity: number;
  cancellationCutoffHours: number;
  enableWaitlist: boolean;
  mrrINR: number;
  arrINR: number;
}

export interface AuditLogItem {
  id: string;
  user: string;
  role: AdminRole;
  action: string;
  timestamp: string;
  targetResource: string;
  ipAddress?: string;
}

export type FinanceExpenseCategory =
  | 'Rent'
  | 'Salaries'
  | 'Therapist Payments'
  | 'Trainer Payments'
  | 'Utilities'
  | 'Software'
  | 'Marketing'
  | 'Inventory Purchase'
  | 'Shipping'
  | 'Equipment'
  | 'Maintenance'
  | 'Other';

export interface FinanceExpense {
  id: string;
  category: FinanceExpenseCategory;
  amountINR: number;
  date: string;
  vendor: string;
  paymentMethod: 'Bank Transfer' | 'UPI' | 'Credit Card' | 'Corporate Card' | 'Cash';
  description: string;
  attachmentUrl?: string;
  status: 'Paid' | 'Pending' | 'Voided';
}

export interface FinanceTransaction {
  id: string;
  txnNumber: string;
  date: string;
  clientId: string;
  clientName: string;
  type: 'Membership' | 'Personal Training' | 'Class' | 'Product' | 'Refund' | 'Expense' | 'Adjustment';
  amountINR: number;
  status: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  paymentMethod: 'UPI' | 'Credit Card' | 'Net Banking' | 'Corporate Card' | 'Cash';
  gateway: 'Razorpay' | 'Cashfree' | 'Stripe' | 'Manual';
  gatewayTxnId: string;
  invoiceId?: string;
  sourceDescription: string;
}

export interface FinanceRefund {
  id: string;
  refundNumber: string;
  txnId: string;
  orderId?: string;
  clientId: string;
  clientName: string;
  amountINR: number;
  reason: string;
  status: 'Pending Review' | 'Processing' | 'Completed' | 'Rejected';
  requestedDate: string;
}

export interface FinancePayout {
  id: string;
  payoutNumber: string;
  gateway: string;
  grossCollectionINR: number;
  gatewayFeesINR: number;
  taxOnFeesINR: number;
  netSettlementINR: number;
  settlementDate: string;
  status: 'Pending' | 'Processing' | 'Paid Out';
  bankReference: string;
}

export interface FinanceInvoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  source: 'Membership' | 'Personal Training' | 'E-commerce';
  taxableAmountINR: number;
  gstINR: number;
  totalAmountINR: number;
  status: 'Paid' | 'Unpaid' | 'Voided';
  invoiceDate: string;
}

export interface FinanceReconciliation {
  id: string;
  period: string;
  gateway: string;
  expectedAmountINR: number;
  receivedAmountINR: number;
  differenceINR: number;
  status: 'Reconciled' | 'Mismatch Warning';
  notes?: string;
}

export type GranularPermissionKey =
  | 'customers.view'
  | 'customers.create'
  | 'customers.edit'
  | 'customers.delete'
  | 'wellness.case.read'
  | 'wellness.case.create'
  | 'wellness.case.update'
  | 'wellness.case.archive'
  | 'wellness.assessment.read'
  | 'wellness.assessment.create'
  | 'wellness.assessment.update'
  | 'wellness.measurement.read'
  | 'wellness.measurement.create'
  | 'classes.view'
  | 'classes.create'
  | 'classes.edit'
  | 'classes.cancel'
  | 'memberships.view'
  | 'memberships.create'
  | 'memberships.edit'
  | 'finance.transactions.view'
  | 'finance.expense.create'
  | 'finance.expense.edit'
  | 'finance.refund.process'
  | 'finance.payouts.view'
  | 'finance.invoices.manage'
  | 'finance.tax.view'
  | 'finance.reconcile'
  | 'ecommerce.view'
  | 'ecommerce.orders.manage'
  | 'ecommerce.inventory.manage'
  | 'staff.view'
  | 'staff.create'
  | 'staff.edit'
  | 'staff.deactivate'
  | 'staff.roles.manage';

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissions: GranularPermissionKey[];
}

export interface StaffMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  roleId: string;
  roleName: string;
  status: 'Active' | 'Invited' | 'Suspended' | 'Deactivated';
  lastLogin: string;
  joinedDate: string;
  assignedClientIds: string[];
  passwordSetupLinkSent?: boolean;
}

export type AuditLogModule =
  | 'Clients'
  | 'Wellness'
  | 'Memberships'
  | 'Classes'
  | 'Commerce'
  | 'Finance'
  | 'Staff'
  | 'System';

export type AuditLogActionType =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'ARCHIVE'
  | 'APPROVE'
  | 'REJECT'
  | 'LOGIN'
  | 'LOGOUT'
  | 'ROLE_CHANGE'
  | 'PERMISSION_CHANGE'
  | 'REFUND'
  | 'PAYMENT';

export interface StaffActivityLog {
  id: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  module: AuditLogModule;
  action: string;
  actionType: AuditLogActionType;
  entityType: string;
  entityId: string;
  description?: string;
  metadata?: string;
  customerName?: string;
  orderId?: string;
  amount?: number;
  beforeData?: Record<string, any>;
  afterData?: Record<string, any>;
  timestamp: string;
  ipAddress: string;
  location?: string;
  isHighImpact?: boolean;
}
