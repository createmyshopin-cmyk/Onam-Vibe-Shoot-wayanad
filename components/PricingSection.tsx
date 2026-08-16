"use client";

import React from "react";
import { User, Baby, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";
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
          Reserve your spot today with a minimal per-person advance payment!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-8">
        {/* Adult Pricing Card */}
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

            <div className="mb-2">
              <span className="text-4xl sm:text-5xl font-black text-zinc-900">
                ₹{EVENT_DETAILS.adultPrice}
              </span>
              <span className="text-stone-500 text-sm font-medium ml-1">/ person</span>
            </div>

            <div className="inline-block bg-orange-100/80 text-orange-900 border border-orange-200 text-xs font-extrabold px-3 py-1 rounded-lg mb-6">
              ⚡ Advance Lock: ₹{EVENT_DETAILS.adultAdvancePrice} / adult
            </div>

            <ul className="space-y-3 text-sm text-stone-700 font-medium mb-8">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Full Access to All Onam Games
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Grand Traditional Onam Sadya
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> DJ, Music & Dance Floor Access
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

        {/* Kids Pricing Card */}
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
                Age 5 - 11
              </span>
            </div>

            <div className="mb-2">
              <span className="text-4xl sm:text-5xl font-black text-zinc-900">
                ₹{EVENT_DETAILS.kidPrice}
              </span>
              <span className="text-stone-500 text-sm font-medium ml-1">/ person</span>
            </div>

            <div className="inline-block bg-emerald-100/80 text-emerald-900 border border-emerald-200 text-xs font-extrabold px-3 py-1 rounded-lg mb-6">
              ⚡ Advance Lock: ₹{EVENT_DETAILS.kidAdvancePrice} / kid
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
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Free entry for kids under 5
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

      {/* Advance Payment Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-600 rounded-2xl p-5 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-white shadow-md">
        <div className="flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-white font-black text-base">
              Per-Person Advance Payment Structure
            </div>
            <div className="text-orange-100 text-xs sm:text-sm font-medium">
              Advance lock: ₹500 per adult & ₹250 per kid. Pay advance via WhatsApp after registering to confirm Entry ID. Balance at venue!
            </div>
          </div>
        </div>
        <div className="shrink-0 text-center bg-white/10 px-4 py-2 rounded-xl border border-white/20">
          <span className="text-sm font-black text-white block">₹500 / Adult</span>
          <span className="text-sm font-black text-white block">₹250 / Kid</span>
        </div>
      </div>
    </section>
  );
}
