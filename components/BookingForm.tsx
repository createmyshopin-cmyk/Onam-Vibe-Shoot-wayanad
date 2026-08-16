"use client";

import React, { useState } from "react";
import { calculateBookingPrice, validateWhatsAppNumber, normalizePhoneNumber } from "@/lib/config";
import { submitBooking } from "@/lib/api";
import { Booking } from "@/lib/types";
import { User, MapPin, Sparkles, AlertCircle, Plus, Minus } from "lucide-react";

interface Props {
  onSuccess: (booking: Booking, isExisting: boolean) => void;
}

export default function BookingForm({ onSuccess }: Props) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [adults, setAdults] = useState(1);
  const [kids, setKids] = useState(0);
  const [location, setLocation] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Instant Price Calculation
  const pricing = calculateBookingPrice(adults, kids);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    const normalizedPhone = normalizePhoneNumber(whatsapp);
    if (!validateWhatsAppNumber(normalizedPhone)) {
      setErrorMessage("Please enter a valid 10-digit Indian WhatsApp mobile number.");
      return;
    }

    if (adults < 1) {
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
        adults,
        kids,
        location: trimmedLocation,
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
        {/* Name Field */}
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

        {/* WhatsApp Number Field */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            WhatsApp Number <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-500 font-bold text-xs">
              +91
            </div>
            <input
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="9876543210"
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-stone-50 border border-stone-300 text-zinc-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm font-mono font-bold transition-all"
            />
          </div>
          <span className="text-[11px] text-stone-500 font-medium mt-1 block">
            We will send booking confirmation & updates to this WhatsApp number.
          </span>
        </div>

        {/* Location Field */}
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

        {/* Adults & Kids Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Adult Counter */}
          <div className="bg-orange-50/70 rounded-2xl p-4 border border-orange-200">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-orange-900">
                Adults (₹999)
              </span>
              <span className="text-xs text-orange-700 font-bold">Min 1</span>
            </div>
            <p className="text-[10px] text-stone-500 font-semibold mb-2">Advance: ₹500 / adult</p>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                className="w-9 h-9 rounded-lg bg-white border border-orange-300 flex items-center justify-center text-orange-700 hover:bg-orange-100 transition-colors cursor-pointer shadow-xs"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-black text-zinc-900 w-8 text-center">
                {adults}
              </span>
              <button
                type="button"
                onClick={() => setAdults((prev) => prev + 1)}
                className="w-9 h-9 rounded-lg bg-white border border-orange-300 flex items-center justify-center text-orange-700 hover:bg-orange-100 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Kids Counter */}
          <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                Kids (₹499)
              </span>
              <span className="text-xs text-emerald-700 font-bold">Optional</span>
            </div>
            <p className="text-[10px] text-stone-500 font-semibold mb-2">Advance: ₹250 / kid</p>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setKids((prev) => Math.max(0, prev - 1))}
                className="w-9 h-9 rounded-lg bg-white border border-emerald-300 flex items-center justify-center text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer shadow-xs"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-black text-zinc-900 w-8 text-center">
                {kids}
              </span>
              <button
                type="button"
                onClick={() => setKids((prev) => prev + 1)}
                className="w-9 h-9 rounded-lg bg-white border border-emerald-300 flex items-center justify-center text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Calculation Summary Breakdown Box */}
        <div className="p-4.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs sm:text-sm space-y-2.5 mt-4">
          <div className="text-xs font-extrabold uppercase tracking-widest text-orange-600 border-b border-stone-200 pb-2 flex justify-between">
            <span>Live Price Breakdown</span>
            <span className="text-stone-500 font-mono">Per-Person Calc</span>
          </div>

          <div className="flex justify-between text-stone-700 font-medium">
            <span>Adult Passes ({pricing.adults} × ₹999)</span>
            <span className="font-bold text-zinc-900">₹{pricing.adultAmount}</span>
          </div>

          {pricing.kids > 0 && (
            <div className="flex justify-between text-stone-700 font-medium">
              <span>Kids Passes ({pricing.kids} × ₹499)</span>
              <span className="font-bold text-zinc-900">₹{pricing.kidsAmount}</span>
            </div>
          )}

          <div className="flex justify-between text-zinc-900 font-bold border-t border-stone-200 pt-2">
            <span>Total Booking Amount</span>
            <span className="text-orange-600 text-base font-black">₹{pricing.totalAmount}</span>
          </div>

          <div className="flex justify-between text-emerald-800 font-semibold bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-200">
            <div>
              <span className="font-bold block">Advance Amount Required</span>
              <span className="text-[11px] text-emerald-700">
                ({pricing.adults} Adult{pricing.adults > 1 ? "s" : ""} × ₹500{pricing.kids > 0 ? ` + ${pricing.kids} Kid${pricing.kids > 1 ? "s" : ""} × ₹250` : ""})
              </span>
            </div>
            <span className="font-black text-base text-emerald-900 self-center">₹{pricing.advanceAmount}</span>
          </div>

          <div className="flex justify-between text-zinc-900 font-black border-t border-stone-200 pt-2 text-sm">
            <span>Balance Payable at Venue</span>
            <span className="text-orange-600 font-black text-base">₹{pricing.balanceAmount}</span>
          </div>
        </div>

        {/* Submit Button */}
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
