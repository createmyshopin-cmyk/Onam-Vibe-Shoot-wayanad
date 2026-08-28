import { Booking } from "./types";
import { EVENT_DETAILS } from "./config";

/**
 * Generates a pre-filled WhatsApp click-to-chat URL based on booking details and payment status.
 */
export function generateWhatsAppLink(booking: Booking): string {
  const targetPhone = EVENT_DETAILS.defaultWhatsApp.replace(/\D/g, "");

  const safeAdults = Math.max(0, booking.adults || 0);
  const safeKids = Math.max(0, booking.kids || 0);
  const safeUnder12 = Math.max(0, booking.under12 || 0);

  const packs = [
    safeAdults > 0 ? `${safeAdults} Adult(s)` : null,
    safeKids > 0 ? `${safeKids} Kid(s) 5-11 (₹${EVENT_DETAILS.kidPrice})` : null,
    safeUnder12 > 0 ? `${safeUnder12} Under 5 (Free)` : null,
  ].filter(Boolean).join(", ") || "No packs";

  let message = "";

  if (booking.paymentStatus === "Full Paid") {
    message = `Hello, I have registered for ${EVENT_DETAILS.name}.

Entry ID: ${booking.entryId}
Name: ${booking.name}${booking.age ? `\nAge: ${booking.age}` : ""}

Packs: ${packs}
Booking Status: ${booking.bookingStatus}
Payment Status: Full Paid
Total Paid: ₹${booking.totalAmount}

Thank you!`;
  } else {
    message = `Hello, I have registered for ${EVENT_DETAILS.name}.

Entry ID: ${booking.entryId}
Name: ${booking.name}${booking.age ? `\nAge: ${booking.age}` : ""}
Packs: ${packs}
Location: ${booking.location}

Total Amount: ₹${booking.totalAmount}
Payment Status: ${booking.paymentStatus}

Please share payment QR / UPI details.

Thank you!`;
  }

  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${targetPhone}?text=${encodedMessage}`;
}

/**
 * Creates a direct WhatsApp quick inquiry link
 */
export function generateGeneralWhatsAppLink(): string {
  const targetPhone = EVENT_DETAILS.defaultWhatsApp.replace(/\D/g, "");
  const message = `Hello! I have an inquiry regarding ${EVENT_DETAILS.name}.`;
  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}
