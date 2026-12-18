export type BookingStatus =
  | "PENDING_APPROVAL"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";
export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  accessToken?: string;
  isNewUser?: boolean;
  user?: Owner;
  auth?: Owner;
}
export interface Owner {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  contactNumber?: string;
  businessName?: string;
  accessToken?: string;
  [key: string]: unknown;
}
export interface Booking {
  id: string;
  displayId?: string;
  userName?: string;
  userPhone?: string;
  status?: BookingStatus;
  bookingStatus?: BookingStatus;
  bookingDate?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  amount?: number;
  totalAmount?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  turf?: { name?: string };
  turfName?: string;
  sport?: string;
  slot?: { startTime: string; endTime: string };
  [key: string]: unknown;
}
export interface DashboardData {
  ownerName?: string;
  totalRevenue?: number;
  todayRevenue?: number;
  pendingApprovals?: number;
  totalBookings?: number;
  recentBookings?: Booking[];
  [key: string]: unknown;
}
export interface Turf {
  id: string;
  name: string;
  location?: string;
  address?: string;
  sport?: string;
  sports?: string[];
  pricePerHour?: number;
  status?: string;
  images?: Record<string, string> | string[];
  video?: string;
  [key: string]: unknown;
}
export interface SettlementSummary {
  totalRevenue?: number;
  totalSettled?: number;
  pendingSettlement?: number;
  bankName?: string;
  accountNumber?: string;
  [key: string]: unknown;
}
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  time?: string;
  isRead?: boolean;
  bookingId?: string;
}

export interface SlotPricing {
  startTime: string;
  endTime: string;
  basePrice: number;
  finalPrice: number;
  surgeMultiplier: number;
  badge?: string;
  isWaitlistAvailable?: boolean;
  waitlistCount?: number;
}

export interface WaitlistEntry {
  id: string;
  turfId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status: "WAITING" | "NOTIFIED" | "CLAIMED" | "EXPIRED" | string;
  createdAt?: string;
  notifiedAt?: string | null;
  expiresAt?: string | null;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  position?: number;
}

export interface TurfAvailability {
  openTime?: string;
  closeTime?: string;
  bookedSlots?: Array<{
    startTime: string;
    endTime: string;
    isExpired?: boolean;
  }>;
  minBookableTime?: string | null;
  clusterOccupancyPercent?: number;
  slotPricing?: SlotPricing[];
  underMaintenance?: boolean;
  maintenanceReason?: string;
  pricing?: {
    dayPrice: number;
    nightPrice: number;
    nightStartsAt: string;
    isWeekend: boolean;
  };
}

export interface TimelineSlot {
  id: string;
  startTime: string;
  endTime: string;
  formattedTime: string;
  status: "available" | "booked" | "pending" | "blocked";
  price: number;
  basePrice?: number;
  surgeMultiplier?: number;
  surgeBadge?: string | null;
  waitlistCount?: number;
  isWaitlistAvailable?: boolean;
  isNight?: boolean;
  bookingId?: string;
  bookingDisplayId?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  sport?: string;
  amount?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  bookingStatus?: string;
  notes?: string;
  blockReason?: string;
}

export interface TurfSurgeConfig {
  turfId: string;
  turfName?: string;
  surgeEnabled: boolean;
  maxMultiplier: number;
  calendarSurgeEnabled: boolean;
  primeEveningsEnabled: boolean;
  fridayPrimeEnabled: boolean;
  weekendSurgeEnabled: boolean;
  specialEventsEnabled: boolean;
  occupancySurgeEnabled: boolean;
  cancellationSurgeEnabled: boolean;
  surgeRequireApproval: boolean;
}

export interface SurgeBreakdownItem {
  key: string;
  dayLabel: string;
  timeLabel: string;
  bookingsCount: number;
  extraEarned: number;
  avgMultiplier: number;
}

export interface SurgeWarningItem {
  turfId: string;
  turfName: string;
  dayLabel: string;
  timeLabel: string;
  startTime: string;
  currentMultiplier: number;
  suggestedCap: number;
  message: string;
}

export interface SurgeSummaryData {
  monthLabel: string;
  monthExtraEarned: number;
  totalExtraEarned: number;
  surgeBookingsCount: number;
  totalSurgeBookingsCount: number;
  avgMultiplier: number;
  realityCheck: {
    surgeBookedPercent: number;
    normalBookedPercent: number;
    bookedSurgeSlots: number;
    totalSurgeSlots: number;
    bookedNormalSlots: number;
    totalNormalSlots: number;
  };
  breakdownBySlot: SurgeBreakdownItem[];
  warning: SurgeWarningItem | null;
  turfConfigs: TurfSurgeConfig[];
}
