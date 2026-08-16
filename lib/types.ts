export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
export type PaymentStatus = 'Not Paid' | 'Advance Paid' | 'Full Paid';

export interface Booking {
  entryId: string;
  name: string;
  whatsapp: string;
  adults: number;
  kids: number;
  location: string;
  adultAmount: number;
  kidsAmount: number;
  totalAmount: number;
  advanceAmount: number;
  balanceAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt?: string;
}

export interface CreateBookingPayload {
  name: string;
  whatsapp: string;
  adults: number;
  kids: number;
  location: string;
}

export interface CreateBookingResponse {
  success: boolean;
  existing?: boolean;
  booking?: Booking;
  message?: string;
  error?: string;
}

export interface CheckBookingResponse {
  success: boolean;
  found?: boolean;
  booking?: Booking;
  message?: string;
  error?: string;
}
