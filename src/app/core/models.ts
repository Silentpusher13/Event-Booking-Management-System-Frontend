export interface SectionAvailability {
  name: string;
  priceMultiplier: number;
  total: number;
  available: number;
  price: number;
}

export interface RefundTier {
  minHoursBeforeEvent: number;
  refundPercent: number;
}

export interface RefundPolicy {
  policyId: number;
  name: string;
  description?: string;
  requiresApproval: boolean;
  tiers: RefundTier[];
}

export interface EventSummary {
  eventId: number;
  eventName: string;
  description?: string;
  category?: string;
  eventDate: string;
  location: string;
  venue?: string;
  ticketPrice: number;
  photoPath?: string;
  status: string;
  totalSeats: number;
  availableSeats: number;
  minPrice: number;
  organizerName: string;
  waitlistEnabled: boolean;
  postponedFromDate?: string | null;
}

export interface EventDetail extends EventSummary {
  endDate?: string;
  doorsOpenAt?: string;
  address?: string;
  maxSeatsPerBooking: number;
  reservationHoldMinutes: number;
  cancellationDeadlineHours: number;
  bannerPath?: string;
  sections: SectionAvailability[];
  refundPolicy: RefundPolicy;
  waitlistCount: number;
  canBook: boolean;
}

export interface Seat {
  seatId: number;
  section: string;
  rowLabel: string;
  seatNumber: number;
  price: number;
  status: string;
}

export interface CancellationSummary {
  id: number;
  status: string;
  refundPercent: number;
  refundAmount: number;
  cancellationFee: number;
  requestedAt: string;
  reviewNotes?: string;
}

export interface RefundSummary {
  refundId: number;
  refundAmount: number;
  refundPercent: number;
  status: string;
  requestedAt: string;
  processedAt?: string;
  transactionRef?: string;
}

export interface Booking {
  id: number;
  bookingCode: string;
  eventId: number;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  numberOfSeats: number;
  seatList: string;
  pricePerSeat: number;
  baseAmount: number;
  serviceFee: number;
  tax: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  paymentNumber?: string;
  bookingDate: string;
  holdExpiresAt?: string;
  confirmedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  ticketCode?: string;
  checkedIn: boolean;
  checkedInAt?: string;
  userId: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  channel: string;
  notes?: string | null;
  cancellation?: CancellationSummary | null;
  refund?: RefundSummary | null;
}

export interface CancellationPreview {
  canCancel: boolean;
  message: string;
  refundPercent: number;
  refundAmount: number;
  cancellationFee: number;
  matchedTierHours?: number;
  amountPaid: number;
  hoursUntilEvent: number;
  policyName: string;
}

export interface WaitlistEntry {
  id: number;
  eventId: number;
  eventName: string;
  eventDate: string;
  userId: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  seatsRequested: number;
  sectionPreference?: string;
  priorityScore: number;
  status: string;
  joinedAt: string;
  notifiedAt?: string;
  claimExpiresAt?: string;
  offeredBookingId?: number;
  position: number;
}

export interface NotificationItem {
  id: number;
  channel: string;
  subject?: string;
  body?: string;
  status: string;
  recipient?: string;
  eventId?: number;
  bookingId?: number;
  createdAt: string;
  sentAt?: string;
}

export interface CancellationRequest {
  id: number;
  bookingId: number;
  bookingCode: string;
  eventId: number;
  eventName: string;
  customerName: string;
  customerEmail: string;
  numberOfSeats: number;
  amountPaid: number;
  status: string;
  reason?: string;
  requestedAt: string;
  refundPercent: number;
  refundAmount: number;
  cancellationFee: number;
  reviewNotes?: string;
  reviewedAt?: string;
}

export interface RefundItem {
  refundId: number;
  bookingId: number;
  bookingCode: string;
  eventId: number;
  eventName: string;
  customerName: string;
  customerEmail: string;
  amountPaid: number;
  refundPercent: number;
  refundAmount: number;
  cancellationFee: number;
  status: string;
  reason?: string;
  requestedAt: string;
  reviewedAt?: string;
  processedAt?: string;
  transactionRef?: string;
}

export interface Dashboard {
  totalEvents: number;
  publishedEvents: number;
  ticketsSold: number;
  revenue: number;
  pendingBookings: number;
  pendingCancellations: number;
  pendingRefunds: number;
  waitlistCount: number;
  occupancyRate: number;
  cancellationRate: number;
  refundedAmount: number;
  upcomingEvents: EventSummary[];
  bookingTrend: { date: string; bookings: number; tickets: number; revenue: number }[];
}

export interface EventAnalytics {
  eventId: number;
  eventName: string;
  eventDate: string;
  status: string;
  totalSeats: number;
  ticketsSold: number;
  availableSeats: number;
  occupancyRate: number;
  grossRevenue: number;
  netRevenue: number;
  refundedAmount: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  cancellationRate: number;
  checkedIn: number;
  attendanceRate: number;
  waitlistWaiting: number;
  waitlistNotified: number;
  bookingTrend: { date: string; bookings: number; tickets: number; revenue: number }[];
  refundTiers: RefundTier[];
}

export interface Attendee {
  bookingId: number;
  bookingCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  numberOfSeats: number;
  seatList: string;
  checkedIn: boolean;
  checkedInAt?: string;
  status: string;
  amountPaid: number;
}

export interface ScanResult {
  result: string;
  message: string;
  ticketCode?: string;
  bookingId?: number;
  eventId?: number;
  eventName?: string;
  customerName?: string;
  seats?: number;
  seatList?: string;
  checkedInAt?: string;
  gate?: string;
  scannedAt: string;
}

export interface SupportTicket {
  id: number;
  userId: number;
  customerName: string;
  customerEmail: string;
  eventId?: number;
  eventName?: string;
  subject: string;
  message: string;
  status: string;
  answer?: string;
  createdAt: string;
  answeredAt?: string;
}

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
  phone?: string;
  organizationName?: string;
  isActive: boolean;
  createdAt: string;
  events: number;
  bookings: number;
}

export interface AdminStats {
  totalUsers: number;
  customers: number;
  organizers: number;
  admins: number;
  totalEvents: number;
  publishedEvents: number;
  totalBookings: number;
  confirmedBookings: number;
  grossRevenue: number;
  pendingRefunds: number;
  pendingRefundAmount: number;
  processedRefundAmount: number;
  waitlistEntries: number;
}

export interface AuditEntry {
  id: number;
  action: string;
  entity?: string;
  entityId?: string;
  details?: string;
  createdAt: string;
  actor: string;
}
