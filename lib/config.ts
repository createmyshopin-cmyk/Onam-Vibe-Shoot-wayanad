export const EVENT_DETAILS = {
  name: "ONAM STRANGERS VIBE 2026",
  tagline: "Meet strangers. Make memories. Celebrate Onam together.",
  year: "2026",
  adultPrice: 999,
  kidPrice: 499,
  adultAdvancePrice: 500,
  kidAdvancePrice: 250,
  defaultWhatsApp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917356615100",
  scriptUrl: process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "",
};

/**
 * Normalizes Indian phone numbers into a standard 10-digit format.
 * Examples:
 * "+91 98765 43210" -> "9876543210"
 * "91 9876543210"   -> "9876543210"
 * "09876543210"    -> "9876543210"
 * "9876543210"      -> "9876543210"
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return "";
  const cleaned = phone.replace(/\D/g, "");
  
  if (cleaned.length === 12 && cleaned.startsWith("91")) {
    return cleaned.slice(2);
  }
  if (cleaned.length === 11 && cleaned.startsWith("0")) {
    return cleaned.slice(1);
  }
  return cleaned;
}

export function validateWhatsAppNumber(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  // Indian mobile numbers are 10 digits starting with 6, 7, 8, or 9
  return /^[6-9]\d{9}$/.test(normalized);
}

export function calculateBookingPrice(adults: number, kids: number) {
  const safeAdults = Math.max(1, adults || 1);
  const safeKids = Math.max(0, kids || 0);

  const adultAmount = safeAdults * EVENT_DETAILS.adultPrice;
  const kidsAmount = safeKids * EVENT_DETAILS.kidPrice;
  const totalAmount = adultAmount + kidsAmount;

  const adultAdvance = safeAdults * EVENT_DETAILS.adultAdvancePrice;
  const kidsAdvance = safeKids * EVENT_DETAILS.kidAdvancePrice;
  const advanceAmount = adultAdvance + kidsAdvance;

  const balanceAmount = Math.max(0, totalAmount - advanceAmount);

  return {
    adults: safeAdults,
    kids: safeKids,
    adultAmount,
    kidsAmount,
    totalAmount,
    adultAdvance,
    kidsAdvance,
    advanceAmount,
    balanceAmount,
  };
}
