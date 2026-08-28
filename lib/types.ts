export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
export type PaymentStatus = 'Not Paid' | 'Advance Paid' | 'Full Paid';

export interface Booking {
  entryId: string;
  name: string;
  whatsapp: string;
  age?: number;
  adults: number;
  kids: number;
  under12?: number;
  location: string;
  adultAmount: number;
  kidsAmount: number;
  totalAmount: number;
  advanceAmount: number;
  balanceAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt?: string;
  syncedToGoogleSheet?: boolean;
}

export interface CreateBookingPayload {
  name: string;
  whatsapp: string;
  age: number;
  adults: number;
  kids: number;
  under12: number;
  location: string;
  advanceAlreadyPaid?: boolean;
}

export interface CreateBookingResponse {
  success: boolean;
  existing?: boolean;
  syncedToGoogleSheet?: boolean;
  booking?: Booking;
  message?: string;
  error?: string;
}

export interface CheckBookingResponse {
  success: boolean;
  found?: boolean;
  syncedToGoogleSheet?: boolean;
  booking?: Booking;
  message?: string;
  error?: string;
}
