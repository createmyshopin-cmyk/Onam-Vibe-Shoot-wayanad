"use client";

import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Booking } from "@/lib/types";
import BookingCard from "./BookingCard";
import { generateWhatsAppLink } from "@/lib/whatsapp";
import { X, PartyPopper, ExternalLink } from "lucide-react";

interface Props {
  booking: Booking;
  isExisting: boolean;
  onClose: () => void;
}

export default function BookingResultModal({ booking, isExisting, onClose }: Props) {
  const [countdown, setCountdown] = useState(3);

  const whatsappUrl = generateWhatsAppLink(booking);

  useEffect(() => {
    if (!isExisting) {
      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#ea580c", "#16a34a", "#f97316", "#22c55e", "#09090b"],
        });
      } catch (e) {
        // Fallback silently
      }
    }
  }, [isExisting]);

  // 3-second auto redirect countdown to WhatsApp
  useEffect(() => {
    if (countdown <= 0) {
      // Auto redirect to WhatsApp
      window.location.href = whatsappUrl;
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, whatsappUrl]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-10 w-9 h-9 rounded-full bg-white border border-stone-300 text-stone-700 flex items-center justify-center hover:bg-orange-50 hover:text-orange-600 transition-colors shadow-lg cursor-pointer font-bold"
        >
          <X className="w-5 h-5" />
        </button>

        {!isExisting ? (
          <div className="text-center mb-4">
            <div className="w-14 h-14 rounded-full bg-orange-100 border border-orange-300 text-orange-600 mx-auto flex items-center justify-center mb-2 animate-bounce">
              <PartyPopper className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-black text-zinc-900">🎉 You&apos;re Registered!</h2>
            <p className="text-stone-600 text-xs sm:text-sm font-semibold mt-1">
              Your registration for Onam Strangers Vibe 2026 has been logged.
            </p>
          </div>
        ) : (
          <div className="text-center mb-4">
            <h2 className="text-2xl font-black text-amber-700">Existing Booking Found</h2>
            <p className="text-stone-600 text-xs font-semibold">
              This WhatsApp number is already registered in our system.
            </p>
          </div>
        )}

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
          isExistingAlert={isExisting}
          hideRefreshButton={true}
          countdown={countdown}
        />
      </div>
    </div>
  );
}
