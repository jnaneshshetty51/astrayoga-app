export type YogaCategory = 'Hatha' | 'Vinyasa' | 'Meditation' | 'Pranayama';
export type ClassType = 'Group' | '1-on-1';

export type AccountStatus = 'Active' | 'Suspended' | 'Deleted';
export type MembershipStatus = 'None' | 'Active' | 'Expiring' | 'Expired' | 'Cancelled';
export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';
export type OrderStatus =
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export interface Instructor {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  experienceYears: number;
  rating: number;
  totalStudents: number;
}

export interface YogaClass {
  id: string;
  title: string;
  classType: ClassType;
  category: YogaCategory;
  instructorId: string;
  instructorName: string;
  instructorAvatar: string;
  date: string;
  displayDate: string;
  time: string;
  durationMinutes: number;
  level: string;
  availableSeats: number;
  totalSeats: number;
  location: string;
  description: string;
  imageUrl: string;
  priceDisplay: string;
  googleMeetUrl?: string;
  isLiveOnline?: boolean;
  isToday?: boolean;
}

export interface MembershipPlan {
  id: string;
  title: string;
  type: ClassType;
  billingCycle: 'Monthly' | 'Annual';
  price: number;
  priceDisplay: string;
  savingsBadge?: string;
  description: string;
  features: string[];
  popular?: boolean;
}

export interface UserMembership {
  planId: string;
  planTitle: string;
  type: ClassType;
  status: MembershipStatus;
  startDate: string;
  expiryDate: string;
  amountPaid: number;
  razorpayPaymentId: string;
  daysRemaining?: number;
  verifiedServerSide?: boolean;
}

export interface UserAddress {
  id: string;
  label: 'Home' | 'Work' | 'Studio' | 'Other';
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface NotificationSettings {
  classReminders: boolean;
  bookingUpdates: boolean;
  membershipReminders: boolean;
  orderUpdates: boolean;
  offersPromotions: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  age?: number;
  dob?: string;
  gender?: 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';
  experienceLevel?: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  preferredStyle?: YogaCategory;
  monthlyStreak?: number;
  accountStatus: AccountStatus;
  activeMembership?: UserMembership;
  isOnboarded?: boolean;
}

export interface Booking {
  id: string;
  classId: string;
  bookedAt: string;
  status: BookingStatus;
  classDetails: YogaClass;
  qrCode: string;
  attended?: boolean;
}

export interface AttendanceRecord {
  id: string;
  classId: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'Attended' | 'Absent';
  markedBy: string;
  markedAt: string;
}

export interface PersonalTrainingSlot {
  id: string;
  trainerId: string;
  trainerName: string;
  trainerAvatar: string;
  date: string;
  timeSlot: string; // e.g., '10:00 AM'
  isAvailable: boolean;
  bookedByUserId?: string;
}

export type ProductCategory =
  | 'Mats'
  | 'Blocks'
  | 'Accessories'
  | 'Cushions'
  | 'Clothing'
  | 'Hydration';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  inStock: boolean;
  rating: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string;
  razorpayPaymentId: string;
  deliveryAddress: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  title: string;
  category: 'Membership' | 'Shop Order';
  amount: number;
  status: 'SUCCESS' | 'PENDING' | 'REFUNDED';
  razorpayPaymentId: string;
  referenceId: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: 'Membership' | 'Classes' | 'Bookings' | 'Orders' | 'Payments';
}

// -------------------------------------------------------------
// MY WELLNESS & THERAPY PROGRESS SYSTEM TYPES
// -------------------------------------------------------------

export type MeasurementType =
  | 'Weight'
  | 'Body Fat'
  | 'Waist'
  | 'Hip'
  | 'Chest'
  | 'Flexibility'
  | 'Balance'
  | 'Mobility'
  | 'Strength'
  | 'Heart Rate'
  | 'Blood Pressure';

export interface PhysicalMeasurement {
  id: string;
  assessmentId: string;
  name: MeasurementType;
  value: number;
  unit: string;
  date: string;
  recordedBy: string;
  notes?: string;
}

export interface MentalWellnessCheckIn {
  id: string;
  assessmentId: string;
  date: string;
  stress: number; // 1 - 10 scale
  energy: number; // 1 - 10 scale
  sleepQuality: number; // 1 - 10 scale
  mood: number; // 1 - 10 scale
  overallWellbeing: number; // 1 - 10 scale
  userNotes?: string;
}

export type NoteVisibility = 'UserAndTherapist' | 'TherapistOnly' | 'InternalOnly';

export interface TherapistNote {
  id: string;
  assessmentId: string;
  therapistId: string;
  therapistName: string;
  date: string;
  observations: string;
  recommendations: string;
  followUpPlan: string;
  visibility: NoteVisibility;
}

export interface WellnessAssessment {
  id: string;
  caseId: string;
  date: string;
  type: 'Initial' | 'Follow-up';
  therapistId: string;
  therapistName: string;
  therapistAvatar: string;
  measurements: PhysicalMeasurement[];
  checkIn: MentalWellnessCheckIn;
  therapistNote?: TherapistNote;
}

export interface WellnessCase {
  id: string;
  userId: string;
  startDate: string;
  therapistId: string;
  therapistName: string;
  therapistRole: string;
  therapistAvatar: string;
  mainGoals: string[];
  currentConcerns: string;
  lifestyleNotes: string;
  status: 'Active' | 'Completed' | 'Archived';
  assessments: WellnessAssessment[];
}
