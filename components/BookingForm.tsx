"use client";

import React, { useEffect, useRef, useState } from "react";
import { calculateBookingPrice, validateWhatsAppNumber, normalizePhoneNumber, getAgePassBand, EVENT_DETAILS } from "@/lib/config";
import { submitBooking } from "@/lib/api";
import { Booking } from "@/lib/types";
import { User, MapPin, Sparkles, AlertCircle, Plus, Minus } from "lucide-react";

interface Props {
  onSuccess: (booking: Booking, isExisting: boolean) => void;
}

export default function BookingForm({ onSuccess }: Props) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [adults, setAdults] = useState(1);
  const [kids, setKids] = useState(0);
  const [under12, setUnder12] = useState(0);
  const [location, setLocation] = useState("");
  const [advanceAlreadyPaid, setAdvanceAlreadyPaid] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const ageNum = parseInt(age, 10);
  const ageBand = getAgePassBand(ageNum);
  const isKidBooker = ageBand === "kid";
  const isUnder5Booker = ageBand === "under5";
  const minAdults = ageBand === "adult" || ageBand === null ? 1 : 0;
  const minKids = isKidBooker ? 1 : 0;
  const minUnder5 = isUnder5Booker ? 1 : 0;
  const wasBand = useRef<typeof ageBand>(null);

  const applyPassBand = (band: typeof ageBand) => {
    if (!band || wasBand.current === band) return;
    const previous = wasBand.current;
    wasBand.current = band;

    // Move the booker's own pass by 1. Never use their age as a pack quantity.
    if (band === "kid") {
      setKids((count) => Math.max(1, count));
      if (previous === "adult" || previous === null) {
        setAdults((count) => Math.max(0, count - 1));
      }
    } else if (band === "under5") {
      setUnder12((count) => Math.max(1, count));
      if (previous === "adult" || previous === null) {
        setAdults((count) => Math.max(0, count - 1));
      }
    } else {
      setAdults((count) => Math.max(1, count));
    }
  };

  const handleAgeChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    setAge(digits);
  };

  const handleAgeBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    applyPassBand(getAgePassBand(parseInt(e.target.value, 10)));
  };

  useEffect(() => {
    if (age.length === 2) {
      applyPassBand(ageBand);
    }
  }, [age, ageBand]);

  const pricing = calculateBookingPrice(adults, kids, under12, advanceAlreadyPaid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!Number.isFinite(ageNum) || ageNum < 1 || ageNum > 99) {
      setErrorMessage("Please enter a valid age between 1 and 99.");
      return;
    }

    const normalizedPhone = normalizePhoneNumber(whatsapp);
    if (!validateWhatsAppNumber(normalizedPhone)) {
      setErrorMessage("Please enter a valid 10-digit Indian WhatsApp mobile number.");
      return;
    }

    let safeAdults = Math.max(0, adults);
    let safeKids = Math.max(0, kids);
    let safeUnder12 = Math.max(0, under12);

    if (ageBand === "kid") {
      if (safeKids < 1) {
        safeKids = 1;
        if (safeAdults > 0) safeAdults -= 1;
      }
    } else if (ageBand === "under5") {
      if (safeUnder12 < 1) {
        safeUnder12 = 1;
        if (safeAdults > 0) safeAdults -= 1;
      }
    } else {
      safeAdults = Math.max(1, safeAdults);
    }

    if (safeAdults + safeKids + safeUnder12 < 1) {
      setErrorMessage("Please add at least one guest.");
      return;
    }

    if ((ageBand === "adult" || ageBand === null) && safeAdults < 1) {
      setErrorMessage("At least 1 adult pass is required.");
      return;
    }

    const trimmedLocation = location.trim();
    if (!trimmedLocation) {
      setErrorMessage("Please enter your location/city.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await submitBooking({
        name: trimmedName,
        whatsapp: normalizedPhone,
        age: ageNum,
        adults: safeAdults,
        kids: safeKids,
        under12: safeUnder12,
        location: trimmedLocation,
        advanceAlreadyPaid,
      });

      if (res.success && res.booking) {
        onSuccess(res.booking, !!res.existing);
      } else {
        setErrorMessage(res.error || "Failed to submit registration. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Network error. Please check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="register-form" className="bg-white rounded-3xl p-6 sm:p-9 max-w-xl mx-auto shadow-xl border border-stone-200 relative text-zinc-900">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-orange-50 text-orange-700 border border-orange-200 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Event Registration 2026
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-zinc-900">
          Book Your Onam Vibe Entry
        </h2>
        <p className="text-stone-600 text-xs sm:text-sm font-medium mt-1">
          Fill in your details below to instantly generate your unique Entry ID.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>{errorMessage}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Goutham Krishna"
              className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-stone-50 border border-stone-300 text-zinc-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm font-semibold transition-all"
            />
          </div>
        </div>

        <div>
          <label htmlFor="booker-age" className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            Your Age (years) <span className="text-rose-500">*</span>
          </label>
          <input
            id="booker-age"
            name="bookerAge"
            type="tel"
            required
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={2}
            autoComplete="off"
            enterKeyHint="next"
            aria-describedby="booker-age-hint"
            value={age}
            onChange={(e) => handleAgeChange(e.target.value)}
            onBlur={handleAgeBlur}
            placeholder="e.g. 24"
            className="w-full px-4 py-3.5 rounded-xl bg-stone-50 border border-stone-300 text-zinc-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm font-semibold transition-all"
          />
          <span id="booker-age-hint" className="text-[11px] text-stone-500 font-medium mt-1 block">
            This is your age in years — not the number of tickets. Use the pass counters below.
          </span>
          {isKidBooker && (
            <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
              Age 5–11: choose a Kid pass (₹{EVENT_DETAILS.kidPrice}) in the counters below.
            </span>
          )}
          {isUnder5Booker && (
            <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
              Under 5: choose the free Under 5 counter below — this age is not a ticket quantity.
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            WhatsApp Number <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500 font-bold text-xs">
              +91
            </div>
            <input
              type="text"
              required
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="tel-national"
              enterKeyHint="next"
              maxLength={10}
              minLength={10}
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="9876543210"
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-stone-50 border border-stone-300 text-zinc-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm font-mono font-bold transition-all"
            />
          </div>
          <span className="text-[11px] text-stone-500 font-medium mt-1 block">
            We will send booking confirmation & updates to this WhatsApp number.
          </span>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            Your Location / City <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
              <MapPin className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Wayanad, Kozhikode, Kochi"
              className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-stone-50 border border-stone-300 text-zinc-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm font-semibold transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-orange-50/70 rounded-2xl p-4 border border-orange-200">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-orange-900">
                Adults 12+ (₹999)
              </span>
              <span className="text-xs text-orange-700 font-bold">{minAdults === 0 ? "Optional" : "Min 1"}</span>
            </div>
            <p className="text-[10px] text-stone-500 font-semibold mb-2">Age 12 and above</p>
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Remove one adult pass"
                onClick={() => setAdults((prev) => Math.max(minAdults, prev - 1))}
                className="w-9 h-9 rounded-lg bg-white border border-orange-300 flex items-center justify-center text-orange-700 hover:bg-orange-100 transition-colors cursor-pointer shadow-xs"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-black text-zinc-900 w-10 text-center tabular-nums">
                {adults}
              </span>
              <button
                type="button"
                aria-label="Add one adult pass"
                onClick={() => setAdults((prev) => Math.min(30, prev + 1))}
                className="w-9 h-9 rounded-lg bg-white border border-orange-300 flex items-center justify-center text-orange-700 hover:bg-orange-100 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                Kids 5–11 (₹{EVENT_DETAILS.kidPrice})
              </span>
              <span className="text-xs text-emerald-700 font-bold">{minKids === 1 ? "Min 1" : "Optional"}</span>
            </div>
            <p className="text-[10px] text-stone-500 font-semibold mb-2">Age 5 to 11</p>
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Remove one kid pass"
                onClick={() => setKids((prev) => Math.max(minKids, prev - 1))}
                className="w-9 h-9 rounded-lg bg-white border border-emerald-300 flex items-center justify-center text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer shadow-xs"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-black text-zinc-900 w-10 text-center tabular-nums">
                {kids}
              </span>
              <button
                type="button"
                aria-label="Add one kid pass"
                onClick={() => setKids((prev) => Math.min(30, prev + 1))}
                className="w-9 h-9 rounded-lg bg-white border border-emerald-300 flex items-center justify-center text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
                Under 5 (Free)
              </span>
              <span className="text-xs text-stone-600 font-bold">Optional</span>
            </div>
            <p className="text-[10px] text-stone-500 font-semibold mb-2">No charge</p>
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Remove one under 5 guest"
                onClick={() => setUnder12((prev) => Math.max(minUnder5, prev - 1))}
                className="w-9 h-9 rounded-lg bg-white border border-stone-300 flex items-center justify-center text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer shadow-xs"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-black text-zinc-900 w-10 text-center tabular-nums">
                {under12}
              </span>
              <button
                type="button"
                aria-label="Add one under 5 guest"
                onClick={() => setUnder12((prev) => Math.min(30, prev + 1))}
                className="w-9 h-9 rounded-lg bg-white border border-stone-300 flex items-center justify-center text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <label className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 cursor-pointer">
          <input
            type="checkbox"
            checked={advanceAlreadyPaid}
            onChange={(e) => setAdvanceAlreadyPaid(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-amber-400 text-orange-600 focus:ring-orange-500"
          />
          <span>
            <span className="block text-sm font-bold text-zinc-900">
              I have already paid advance (₹{EVENT_DETAILS.adultAdvancePrice}/adult, ₹{EVENT_DETAILS.kidAdvancePrice}/kid)
            </span>
            <span className="block text-[11px] text-stone-600 font-medium mt-0.5">
              Tick this if advance is already paid. Balance payable will show in the total.
            </span>
          </span>
        </label>

        <div className="p-4.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs sm:text-sm space-y-2.5 mt-4">
          <div className="text-xs font-extrabold uppercase tracking-widest text-orange-600 border-b border-stone-200 pb-2 flex justify-between">
            <span>Live Price Breakdown</span>
            <span className="text-stone-500 font-mono">Per-Person Calc</span>
          </div>

          <div className="flex justify-between text-stone-700 font-medium">
            <span>Adult Passes ({pricing.adults} × ₹{EVENT_DETAILS.adultPrice})</span>
            <span className="font-bold text-zinc-900">₹{pricing.adultAmount}</span>
          </div>

          {pricing.kids > 0 && (
            <div className="flex justify-between text-stone-700 font-medium">
              <span>Kids 5–11 ({pricing.kids} × ₹{EVENT_DETAILS.kidPrice})</span>
              <span className="font-bold text-zinc-900">₹{pricing.kidsAmount}</span>
            </div>
          )}

          {pricing.under12 > 0 && (
            <div className="flex justify-between text-emerald-800 font-medium">
              <span>Under 5 ({pricing.under12})</span>
              <span className="font-bold text-emerald-700">Free</span>
            </div>
          )}

          <div className="flex justify-between text-zinc-900 font-bold border-t border-stone-200 pt-2">
            <span>Total Booking Amount</span>
            <span className="text-orange-600 text-base font-black">₹{pricing.totalAmount}</span>
          </div>

          {advanceAlreadyPaid && (
            <>
              <div className="flex justify-between text-emerald-800 font-medium bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                <span>
                  Advance Already Paid
                  <span className="block text-[11px] font-semibold text-emerald-700">
                    {pricing.adults} Adult × ₹{EVENT_DETAILS.adultAdvancePrice}
                    {pricing.kids > 0 ? ` + ${pricing.kids} Kid × ₹${EVENT_DETAILS.kidAdvancePrice}` : ""}
                  </span>
                </span>
                <span className="font-black self-center">₹{pricing.advanceAmount}</span>
              </div>
              <div className="flex justify-between text-zinc-900 font-black pt-1">
                <span>Balance Payable</span>
                <span className="text-orange-600 text-base font-black">₹{pricing.balanceAmount}</span>
              </div>
            </>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 rounded-2xl font-bold orange-btn flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-base shadow-lg group mt-6"
        >
          {isLoading ? (
            <div className="flex items-center gap-2 text-white">
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <span>Creating your entry...</span>
            </div>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-white group-hover:rotate-12 transition-transform" />
              <span>Confirm & Generate Entry ID</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
