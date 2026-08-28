"use client";

import React from "react";
import { User, Baby, Sparkles, CheckCircle2 } from "lucide-react";
import { EVENT_DETAILS } from "@/lib/config";

interface PricingSectionProps {
  onBookClick: () => void;
}

export default function PricingSection({ onBookClick }: PricingSectionProps) {
  return (
    <section id="pricing" className="py-12 px-4 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
          Transparent & Simple Pass Rates
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 mt-3 mb-2">
          Event Pass Pricing
        </h2>
        <p className="text-stone-600 text-sm sm:text-base font-medium max-w-lg mx-auto">
          Adult ₹999 · Kid (5–11) ₹499 · Under 5 free
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-8">
        <div className="glass-card-orange rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-orange-600">
                <User className="w-5 h-5" />
                <span className="text-sm font-bold uppercase tracking-wider">Adult Pass</span>
              </div>
              <span className="text-xs font-bold bg-orange-100 text-orange-800 px-2.5 py-1 rounded-full border border-orange-200">
                Age 12+
              </span>
            </div>

            <div className="mb-6">
              <span className="text-4xl sm:text-5xl font-black text-zinc-900">
                ₹{EVENT_DETAILS.adultPrice}
              </span>
              <span className="text-stone-500 text-sm font-medium ml-1">/ person</span>
            </div>

            <ul className="space-y-3 text-sm text-stone-700 font-medium mb-8">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Full Access to All Onam Games
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Grand Traditional Onam Sadya
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Icebreakers & Gift Goodies
              </li>
            </ul>
          </div>

          <button
            onClick={onBookClick}
            className="w-full py-3.5 rounded-xl font-bold orange-btn flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>Book Adult Pass</span>
          </button>
        </div>

        <div className="glass-card-green rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <Baby className="w-5 h-5" />
                <span className="text-sm font-bold uppercase tracking-wider text-emerald-800">
                  Kids Pass
                </span>
              </div>
              <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200">
                Age 5–11
              </span>
            </div>

            <div className="mb-6">
              <span className="text-4xl sm:text-5xl font-black text-zinc-900">
                ₹{EVENT_DETAILS.kidPrice}
              </span>
              <span className="text-stone-500 text-sm font-medium ml-1">/ person</span>
            </div>

            <ul className="space-y-3 text-sm text-stone-700 font-medium mb-8">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Kids Onam Feast & Treats
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Fun Kids Activity Arena
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Games & Celebration Access
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Age 5 to 11: ₹{EVENT_DETAILS.kidPrice}
              </li>
            </ul>
          </div>

          <button
            onClick={onBookClick}
            className="w-full py-3.5 rounded-xl font-bold green-btn flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
          >
            <span>Book Kids Pass</span>
          </button>
        </div>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-left">
          <div className="text-emerald-900 font-black text-base">
            Under 5: Free entry
          </div>
          <div className="text-emerald-800 text-xs sm:text-sm font-medium">
            Kids age 5–11 are ₹{EVENT_DETAILS.kidPrice}. Guests under 5 are not charged.
          </div>
        </div>
        <div className="shrink-0 text-center bg-white px-4 py-2 rounded-xl border border-emerald-200">
          <span className="text-sm font-black text-emerald-800 block">₹0 / Under 5</span>
        </div>
      </div>
    </section>
  );
}
