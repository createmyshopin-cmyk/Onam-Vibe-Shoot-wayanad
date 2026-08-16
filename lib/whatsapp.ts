import { Booking } from "./types";
import { EVENT_DETAILS } from "./config";

/**
 * Generates a pre-filled WhatsApp click-to-chat URL based on booking details and payment status.
 */
export function generateWhatsAppLink(booking: Booking): string {
  const targetPhone = EVENT_DETAILS.defaultWhatsApp.replace(/\D/g, "");
  
  const safeAdults = Math.max(1, booking.adults || 1);
  const safeKids = Math.max(0, booking.kids || 0);

  const adultAdv = safeAdults * EVENT_DETAILS.adultAdvancePrice;
  const kidAdv = safeKids * EVENT_DETAILS.kidAdvancePrice;
  const computedAdvance = adultAdv + kidAdv;

  const advanceAmount = booking.advanceAmount && booking.advanceAmount > 0 ? booking.advanceAmount : computedAdvance;
  const balanceAmount = Math.max(0, booking.totalAmount - advanceAmount);

  let message = "";

  if (booking.paymentStatus === "Full Paid") {
    message = `Hello, I have registered for ${EVENT_DETAILS.name}.

Entry ID: ${booking.entryId}
Name: ${booking.name}

Packs: ${safeAdults} Adult(s)${safeKids > 0 ? `, ${safeKids} Kid(s)` : ""}
Booking Status: ${booking.bookingStatus}
Payment Status: Full Paid
Total Paid: ₹${booking.totalAmount}
Balance Due: ₹0

Thank you!`;
  } else if (booking.paymentStatus === "Advance Paid") {
    message = `Hello, I have registered for ${EVENT_DETAILS.name}.

Entry ID: ${booking.entryId}
Name: ${booking.name}
Packs: ${safeAdults} Adult(s)${safeKids > 0 ? `, ${safeKids} Kid(s)` : ""}
Location: ${booking.location}

Total Amount: ₹${booking.totalAmount}
Advance Paid: ₹${advanceAmount}
Balance at Venue: ₹${balanceAmount}

Booking Status: ${booking.bookingStatus}
Payment Status: Advance Paid

Thank you!`;
  } else {
    // Default: Not Paid
    message = `Hello, I have registered for ${EVENT_DETAILS.name}.

Entry ID: ${booking.entryId}
Name: ${booking.name}
Packs: ${safeAdults} Adult(s)${safeKids > 0 ? `, ${safeKids} Kid(s)` : ""}
Location: ${booking.location}

Total Amount: ₹${booking.totalAmount}
Advance Required: ₹${advanceAmount} (${safeAdults} Adult × ₹500${safeKids > 0 ? ` + ${safeKids} Kid × ₹250` : ""})
Balance Payable at Venue: ₹${balanceAmount}

Payment Status: Not Paid

Please share payment QR / UPI details to complete advance payment.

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
