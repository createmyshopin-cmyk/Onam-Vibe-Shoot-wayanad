export const EVENT_DETAILS = {
  name: "ONAM STRANGERS VIBE 2026",
  tagline: "Meet strangers. Make memories. Celebrate Onam together.",
  year: "2026",
  adultPrice: 999,
  kidPrice: 499,
  under12Price: 0,
  adultMinAge: 12,
  kidMinAge: 5,
  kidMaxAge: 11,
  adultAdvancePrice: 500,
  kidAdvancePrice: 250,
  defaultWhatsApp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917356615100",
  scriptUrl:
    process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL ||
    "https://script.google.com/macros/s/AKfycbx13W1wNgbTDrvd6Q-Uy1hvlwuU_gbkkQ6m_CTlg6D7DiseVaKIRb5_y32f6PLEFWSLgw/exec",
};

export type AgePassBand = "under5" | "kid" | "adult";

export function getAgePassBand(age: number): AgePassBand | null {
  if (!Number.isFinite(age) || age < 1) return null;
  if (age < EVENT_DETAILS.kidMinAge) return "under5";
  if (age <= EVENT_DETAILS.kidMaxAge) return "kid";
  return "adult";
}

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

export function calculateBookingPrice(
  adults: number,
  kids: number,
  under12: number = 0,
  advanceAlreadyPaid: boolean = false
) {
  const safeAdults = Math.max(0, adults || 0);
  const safeKids = Math.max(0, kids || 0);
  const safeUnder12 = Math.max(0, under12 || 0);

  // Adult 12+: ₹999 · Kid age 5-11: ₹499 · Under 5: free
  const adultAmount = safeAdults * EVENT_DETAILS.adultPrice;
  const kidsAmount = safeKids * EVENT_DETAILS.kidPrice;
  const under12Amount = safeUnder12 * EVENT_DETAILS.under12Price;
  const totalAmount = adultAmount + kidsAmount + under12Amount;

  const adultAdvance = advanceAlreadyPaid ? safeAdults * EVENT_DETAILS.adultAdvancePrice : 0;
  const kidsAdvance = advanceAlreadyPaid ? safeKids * EVENT_DETAILS.kidAdvancePrice : 0;
  const advanceAmount = adultAdvance + kidsAdvance;
  const balanceAmount = Math.max(0, totalAmount - advanceAmount);

  return {
    adults: safeAdults,
    kids: safeKids,
    under12: safeUnder12,
    adultAmount,
    kidsAmount,
    under12Amount,
    totalAmount,
    adultAdvance,
    kidsAdvance,
    advanceAmount,
    balanceAmount,
  };
}
