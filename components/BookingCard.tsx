"use client";

import React, { useState } from "react";
import { Booking } from "@/lib/types";
import BookingStatusBadge from "./BookingStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";
import { generateWhatsAppLink } from "@/lib/whatsapp";
import { queryBookingStatus } from "@/lib/api";
import { RefreshCw, MapPin, Users, Ticket, MessageSquare, CheckCircle2, ArrowRight } from "lucide-react";

interface Props {
  booking: Booking;
  onRefreshSuccess?: (updatedBooking: Booking) => void;
  isExistingAlert?: boolean;
  hideRefreshButton?: boolean;
  countdown?: number | null;
}

export default function BookingCard({
  booking: initialBooking,
  onRefreshSuccess,
  isExistingAlert = false,
  hideRefreshButton = false,
  countdown = null,
}: Props) {
  const [booking, setBooking] = useState<Booking>(initialBooking);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const res = await queryBookingStatus(booking.whatsapp);
      if (res.success && res.found && res.booking) {
        setBooking(res.booking);
        if (onRefreshSuccess) {
          onRefreshSuccess(res.booking);
        }
      } else if (res.error) {
        setRefreshError(res.error);
      } else {
        setRefreshError("Booking data not found during refresh.");
      }
    } catch (err: any) {
      setRefreshError("Failed to refresh status. Please check your network.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const whatsappUrl = generateWhatsAppLink(booking);

  // Financial & per-person calculations
  const safeAdults = Math.max(1, booking.adults || 1);
  const safeKids = Math.max(0, booking.kids || 0);
  const totalPacks = safeAdults + safeKids;

  const adultAmount = booking.adultAmount || (safeAdults * 999);
  const kidsAmount = booking.kidsAmount || (safeKids * 499);
  const totalAmount = booking.totalAmount || (adultAmount + kidsAmount);

  // Per-person advance lock: ₹500/adult & ₹250/kid
  const computedAdultAdvance = safeAdults * 500;
  const computedKidAdvance = safeKids * 250;
  const advanceRequired = computedAdultAdvance + computedKidAdvance;

  const isFullPaid = booking.paymentStatus === "Full Paid";
  const isAdvancePaid = booking.paymentStatus === "Advance Paid";

  const balancePayable = isFullPaid
    ? 0
    : Math.max(0, totalAmount - advanceRequired);

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-lg mx-auto shadow-xl border border-stone-200 text-zinc-900 relative">
      {/* Existing Booking Notice Banner if applicable */}
      {isExistingAlert && (
        <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <span>⚠️</span>
          <span>This WhatsApp number is already registered. Here is your active booking:</span>
        </div>
      )}

      {/* Card Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-600 block">
            ONAM STRANGERS VIBE 2026
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-zinc-900 flex items-center gap-1.5 mt-0.5">
            <Ticket className="w-5 h-5 text-orange-600" />
            <span>Entry ID: {booking.entryId}</span>
          </h3>
        </div>

        <div className="text-right">
          <BookingStatusBadge status={booking.bookingStatus} />
        </div>
      </div>

      {/* Customer Info Grid */}
      <div className="grid grid-cols-2 gap-3 mb-5 bg-stone-50 rounded-2xl p-4 border border-stone-200 text-sm">
        <div>
          <span className="text-stone-500 text-xs font-bold block">Name</span>
          <span className="text-zinc-900 font-extrabold text-base capitalize">{booking.name}</span>
        </div>

        <div>
          <span className="text-stone-500 text-xs font-bold block">WhatsApp</span>
          <span className="text-zinc-900 font-semibold font-mono text-sm">+91 {booking.whatsapp}</span>
        </div>

        <div>
          <span className="text-stone-500 text-xs font-bold block flex items-center gap-1">
            <MapPin className="w-3 h-3 text-orange-600" /> Location
          </span>
          <span className="text-zinc-800 font-semibold capitalize">{booking.location}</span>
        </div>

        <div>
          <span className="text-stone-500 text-xs font-bold block flex items-center gap-1">
            <Users className="w-3 h-3 text-emerald-600" /> Members / Packs
          </span>
          <span className="text-zinc-800 font-extrabold">
            {safeAdults} Adult{safeAdults > 1 ? "s" : ""}
            {safeKids > 0 ? ` · ${safeKids} Kid${safeKids > 1 ? "s" : ""}` : ""}
          </span>
        </div>
      </div>

      {/* Financial Summary & Per-Person Advance Breakdown */}
      <div className="space-y-2.5 mb-5 p-4 rounded-2xl bg-orange-50/60 border border-orange-200 text-sm">
        <div className="text-xs font-extrabold uppercase tracking-widest text-orange-700 pb-1.5 border-b border-orange-200 flex justify-between items-center">
          <span>Passes & Advance Summary</span>
          <span className="bg-orange-100 text-orange-800 border border-orange-300 px-2 py-0.5 rounded-full text-[10px] font-black">
            {totalPacks} Pack{totalPacks > 1 ? "s" : ""} Total
          </span>
        </div>

        {/* Adults Pass Breakdown */}
        <div className="flex justify-between items-center text-stone-700 font-medium">
          <span>Adult Passes ({safeAdults} × ₹999)</span>
          <span className="font-bold text-zinc-900">₹{adultAmount}</span>
        </div>

        {/* Kids Pass Breakdown */}
        {safeKids > 0 && (
          <div className="flex justify-between items-center text-stone-700 font-medium">
            <span>Kids Passes ({safeKids} × ₹499)</span>
            <span className="font-bold text-zinc-900">₹{kidsAmount}</span>
          </div>
        )}

        {/* Total Booking Amount */}
        <div className="flex justify-between items-center text-zinc-900 font-black text-base pt-1.5 border-t border-orange-200/80">
          <span>Total Booking Amount</span>
          <span className="text-base text-zinc-900 font-extrabold">₹{totalAmount}</span>
        </div>

        {isFullPaid ? (
          <>
            <div className="flex justify-between items-center text-emerald-700 font-semibold">
              <span>Paid Amount</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="flex justify-between items-center text-emerald-800 font-black text-base pt-2 border-t border-emerald-200">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Balance Due
              </span>
              <span className="text-emerald-700 font-black">₹0 (Completed ✓)</span>
            </div>
          </>
        ) : isAdvancePaid ? (
          <>
            <div className="flex justify-between items-center text-cyan-800 font-semibold">
              <span>Advance Paid</span>
              <span className="font-bold">₹{advanceRequired}</span>
            </div>
            <div className="flex justify-between items-center text-orange-700 font-black text-base pt-2 border-t border-orange-200">
              <span>Balance at Venue</span>
              <span>₹{balancePayable}</span>
            </div>
          </>
        ) : (
          <>
            {/* Advance Required Breakdown Box */}
            <div className="flex justify-between items-start text-orange-900 font-bold bg-orange-100/90 p-3 rounded-xl border border-orange-300 my-1.5">
              <div>
                <span className="block text-sm font-extrabold">Advance Required Now</span>
                <span className="text-[11px] text-orange-800 font-semibold block mt-0.5">
                  ({safeAdults} Adult{safeAdults > 1 ? "s" : ""} × ₹500{safeKids > 0 ? ` + ${safeKids} Kid${safeKids > 1 ? "s" : ""} × ₹250` : ""})
                </span>
              </div>
              <span className="font-black text-base text-orange-900 shrink-0 ml-2">₹{advanceRequired}</span>
            </div>

            {/* Balance Amount at Venue */}
            <div className="flex justify-between items-center text-zinc-900 font-black text-base pt-2 border-t border-orange-200">
              <span>Balance Payable at Venue</span>
              <span className="text-orange-600 font-black">₹{balancePayable}</span>
            </div>
          </>
        )}
      </div>

      {/* Payment Status Bar */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-stone-100 border border-stone-200 mb-6">
        <span className="text-xs font-bold text-stone-600 uppercase tracking-wider">
          Payment Status
        </span>
        <PaymentStatusBadge status={booking.paymentStatus} />
      </div>

      {refreshError && (
        <p className="text-xs text-rose-600 mb-3 text-center font-semibold">{refreshError}</p>
      )}

      {/* Action Buttons */}
      <div className={`grid grid-cols-1 ${hideRefreshButton ? "" : "sm:grid-cols-2"} gap-3`}>
        {!hideRefreshButton && (
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="w-full py-3 rounded-xl font-bold green-btn flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 text-sm shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-white" : ""}`} />
            <span>{isRefreshing ? "Refreshing..." : "Refresh Status"}</span>
          </button>
        )}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 rounded-xl font-bold orange-btn flex items-center justify-center gap-2 text-sm text-white shadow-md group relative overflow-hidden"
        >
          <MessageSquare className="w-4 h-4 fill-current" />
          <span>
            {countdown !== null && countdown > 0
              ? `Redirecting to WhatsApp in ${countdown}s...`
              : "Continue on WhatsApp"}
          </span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </a>
      </div>
    </div>
  );
}
