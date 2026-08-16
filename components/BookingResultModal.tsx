"use client";

import React, { useEffect, useState } from "react";
import { Booking } from "@/lib/types";
import BookingCard from "./BookingCard";
import { generateWhatsAppLink } from "@/lib/whatsapp";
import { X, Sparkles, ExternalLink } from "lucide-react";

interface BookingResultModalProps {
  booking: Booking | null;
  isOpen?: boolean;
  onClose: () => void;
  isExisting?: boolean;
}

export default function BookingResultModal({
  booking,
  isOpen = true,
  onClose,
  isExisting = false,
}: BookingResultModalProps) {
  const [countdown, setCountdown] = useState(3);

  const activeOpen = isOpen && Boolean(booking);

  useEffect(() => {
    if (!activeOpen || !booking) {
      setCountdown(3);
      return;
    }

    const whatsappUrl = generateWhatsAppLink(booking);
    setCountdown(3);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // 3-second auto-redirect to WhatsApp
          window.location.href = whatsappUrl;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeOpen, booking]);

  if (!activeOpen || !booking) return null;

  const whatsappUrl = generateWhatsAppLink(booking);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-lg my-8 bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Success Header */}
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mb-3 shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900">
            {isExisting ? "Existing Booking Found!" : "Registration Successful!"}
          </h2>
          <p className="text-sm font-semibold text-stone-600 mt-1">
            {isExisting
              ? "Your details are already recorded. Redirecting to WhatsApp helpline..."
              : "Your spot is reserved. Redirecting to WhatsApp in 3 seconds to complete booking..."}
          </p>
        </div>

        {/* 3-Second Auto-Redirect Banner */}
        <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-extrabold flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping"></span>
            <span>Opening WhatsApp in <span className="text-emerald-700 font-black text-base">{countdown}s</span>...</span>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-orange-700 underline font-bold flex items-center gap-1 hover:text-orange-900"
          >
            <span>Redirect Now</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <BookingCard
          booking={booking}
          isExistingDuplicate={isExisting}
          showRefreshButton={false}
          autoRedirectCountdown={countdown}
        />
      </div>
    </div>
  );
}
