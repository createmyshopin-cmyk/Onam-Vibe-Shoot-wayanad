"use client";

import React from "react";
import { Booking } from "@/lib/types";
import { generateWhatsAppLink } from "@/lib/whatsapp";
import BookingStatusBadge from "./BookingStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";
import { Ticket, MapPin, Users, CheckCircle2, MessageCircle, AlertCircle, RefreshCw } from "lucide-react";

interface BookingCardProps {
  booking: Booking;
  isExistingDuplicate?: boolean;
  onRefreshStatus?: () => void;
  isRefreshing?: boolean;
  showRefreshButton?: boolean;
  autoRedirectCountdown?: number | null;
}

export default function BookingCard({
  booking,
  isExistingDuplicate = false,
  onRefreshStatus,
  isRefreshing = false,
  showRefreshButton = true,
  autoRedirectCountdown = null,
}: BookingCardProps) {
  const whatsappLink = generateWhatsAppLink(booking);

  const safeAdults = Math.max(0, booking.adults || 0);
  const safeKids = Math.max(0, booking.kids || 0);
  const safeUnder12 = Math.max(0, booking.under12 || 0);

  const calculatedAdultTotal = booking.adultAmount || safeAdults * 999;
  const calculatedKidsTotal = booking.kidsAmount || safeKids * 499;

  const totalPacks = safeAdults + safeKids + safeUnder12;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-200/90 text-left relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
      {/* Decorative top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500" />

      {/* Auto-redirect countdown banner */}
      {autoRedirectCountdown !== null && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-3 text-xs font-bold flex items-center justify-between animate-pulse">
          <span className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span>Opening WhatsApp in <strong>{autoRedirectCountdown}s</strong>...</span>
          </span>
          <span className="text-[11px] bg-emerald-200/80 px-2 py-0.5 rounded-full font-black text-emerald-950">Auto Redirecting</span>
        </div>
      )}

      {/* Existing duplicate warning banner */}
      {isExistingDuplicate && (
        <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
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

        <div className="text-right flex flex-col items-end gap-1">
          <BookingStatusBadge status={booking.bookingStatus} />
          {booking.syncedToGoogleSheet && (
            <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Saved to Sheet
            </span>
          )}
        </div>
      </div>

      {/* Customer Info Grid */}
      <div className="grid grid-cols-2 gap-3 mb-5 bg-stone-50 rounded-2xl p-4 border border-stone-200 text-sm">
        <div>
          <span className="text-stone-500 text-xs font-bold block">Name</span>
          <span className="text-zinc-900 font-extrabold text-base capitalize">
            {booking.name}
            {booking.age ? ` · ${booking.age} yrs` : ""}
          </span>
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
            {safeAdults} Adult{safeAdults !== 1 ? "s" : ""}
            {safeKids > 0 ? ` · ${safeKids} Kid${safeKids > 1 ? "s" : ""} (5–11)` : ""}
            {safeUnder12 > 0 ? ` · ${safeUnder12} Under 5` : ""}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 mb-5 p-4 rounded-2xl bg-orange-50/60 border border-orange-200 text-sm">
        <div className="text-xs font-extrabold uppercase tracking-widest text-orange-700 pb-1.5 border-b border-orange-200 flex justify-between items-center">
          <span>Pass Summary</span>
          <span className="bg-orange-100 text-orange-800 border border-orange-300 px-2 py-0.5 rounded-full text-[10px] font-black">
            {totalPacks} Pack{totalPacks !== 1 ? "s" : ""} Total
          </span>
        </div>

        <div className="flex justify-between text-stone-700 text-xs font-semibold">
          <span>Adult Passes ({safeAdults} × ₹999):</span>
          <span className="font-bold text-zinc-900">₹{calculatedAdultTotal}</span>
        </div>

        {safeKids > 0 && (
          <div className="flex justify-between text-stone-700 text-xs font-semibold">
            <span>Kids 5–11 ({safeKids} × ₹499):</span>
            <span className="font-bold text-zinc-900">₹{calculatedKidsTotal}</span>
          </div>
        )}

        {safeUnder12 > 0 && (
          <div className="flex justify-between text-emerald-800 text-xs font-semibold">
            <span>Under 5 ({safeUnder12}):</span>
            <span className="font-bold text-emerald-700">Free</span>
          </div>
        )}

        <div className="flex justify-between text-stone-900 font-black text-sm pt-1 border-t border-orange-200/80">
          <span>Total Booking Amount:</span>
          <span className="text-orange-600 text-base">₹{booking.totalAmount || calculatedAdultTotal + calculatedKidsTotal}</span>
        </div>

        {(booking.advanceAmount || 0) > 0 && (
          <>
            <div className="flex justify-between text-emerald-800 text-xs font-semibold bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
              <span>Advance Already Paid:</span>
              <span className="font-black">₹{booking.advanceAmount}</span>
            </div>
            <div className="flex justify-between text-stone-900 font-black text-sm">
              <span>Balance Payable:</span>
              <span className="text-orange-600 text-base">₹{booking.balanceAmount ?? Math.max(0, (booking.totalAmount || 0) - booking.advanceAmount)}</span>
            </div>
          </>
        )}
      </div>

      {/* Payment Status Bar */}
      <div className="flex items-center justify-between p-3.5 bg-stone-100 rounded-2xl mb-6 border border-stone-200">
        <span className="text-stone-700 text-xs font-bold uppercase tracking-wider">Payment Status</span>
        <PaymentStatusBadge status={booking.paymentStatus} />
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-700 to-green-700 hover:from-emerald-500 hover:to-green-600 text-white font-black text-base shadow-lg shadow-emerald-700/20 hover:shadow-emerald-700/30 transition-all duration-300 transform active:scale-98"
        >
          <MessageCircle className="w-5 h-5 fill-current" />
          <span>Continue on WhatsApp</span>
        </a>

        {showRefreshButton && onRefreshStatus && (
          <button
            onClick={onRefreshStatus}
            disabled={isRefreshing}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all border border-stone-200 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-orange-600" : ""}`} />
            <span>{isRefreshing ? "Checking Status..." : "Refresh Booking Status"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
