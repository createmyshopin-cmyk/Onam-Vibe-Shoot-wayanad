"use client";

import React, { useState } from "react";
import { queryBookingStatus } from "@/lib/api";
import { Booking } from "@/lib/types";
import { normalizePhoneNumber, validateWhatsAppNumber } from "@/lib/config";
import BookingCard from "./BookingCard";
import { Search, AlertCircle, UserPlus } from "lucide-react";

interface Props {
  onRegisterNowClick: () => void;
}

export default function BookingStatusChecker({ onRegisterNowClick }: Props) {
  const [whatsapp, setWhatsapp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<Booking | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleCheckBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setNotFound(false);
    setBookingResult(null);

    const normalized = normalizePhoneNumber(whatsapp);
    if (!validateWhatsAppNumber(normalized)) {
      setErrorMessage("Please enter a valid 10-digit Indian WhatsApp number.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await queryBookingStatus(normalized);
      if (res.success && res.found && res.booking) {
        setBookingResult(res.booking);
      } else if (res.success && res.found === false) {
        setNotFound(true);
      } else {
        setErrorMessage(res.error || "Unable to find booking. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage("Failed to check status. Please verify your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="check-status" className="py-10 px-4 max-w-xl mx-auto">
      <div className="bg-white rounded-3xl p-6 sm:p-8 text-center border border-stone-200 shadow-xl text-zinc-900">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-3">
          <Search className="w-3.5 h-3.5 text-emerald-700" /> Booking Status Inquiry
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 mb-2">
          Already Registered?
        </h2>
        <p className="text-stone-600 text-xs sm:text-sm font-medium max-w-md mx-auto mb-6">
          Enter your WhatsApp number to check your booking status.
        </p>

        <form onSubmit={handleCheckBooking} className="space-y-4 max-w-md mx-auto mb-6">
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
              enterKeyHint="done"
              maxLength={10}
              minLength={10}
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="Enter WhatsApp number (e.g. 9876543210)"
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-stone-50 border border-stone-300 text-zinc-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm font-mono font-bold transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl font-bold orange-btn flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-sm shadow-md"
          >
            {isLoading ? (
              <div className="flex items-center gap-2 text-white">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Checking your booking...</span>
              </div>
            ) : (
              <>
                <Search className="w-4 h-4 text-white" />
                <span>Check Booking</span>
              </>
            )}
          </button>
        </form>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-center gap-2 max-w-md mx-auto">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Not Found State */}
        {notFound && (
          <div className="p-6 rounded-2xl bg-orange-50/60 border border-orange-200 text-center max-w-md mx-auto space-y-3">
            <div className="text-orange-600 text-3xl">🔍</div>
            <h4 className="text-lg font-bold text-zinc-900">
              No booking found for this WhatsApp number.
            </h4>
            <p className="text-stone-600 text-xs font-medium">
              Would you like to register for Onam Strangers Vibe 2026 now?
            </p>
            <button
              onClick={onRegisterNowClick}
              className="w-full py-3 rounded-xl font-bold green-btn flex items-center justify-center gap-2 text-sm cursor-pointer shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register Now</span>
            </button>
          </div>
        )}
      </div>

      {/* Found Booking Card Display */}
      {bookingResult && (
        <div className="mt-8">
          <BookingCard booking={bookingResult} />
        </div>
      )}
    </div>
  );
}
