"use client";

import React from "react";
import { Sparkles, Search, Users, Calendar, HeartHandshake } from "lucide-react";

interface HeroSectionProps {
  onBookClick: () => void;
  onCheckStatusClick: () => void;
}

export default function HeroSection({ onBookClick, onCheckStatusClick }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-8 pb-12 px-4 sm:pt-14 sm:pb-16 bg-gradient-to-b from-orange-50/60 via-white to-stone-50/50">
      {/* Decorative Pookkalam Geometric SVG Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] sm:w-[620px] sm:h-[620px] opacity-10 pointer-events-none -z-10 animate-pookkalam-spin">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-orange-600">
          <circle cx="100" cy="100" r="95" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
          <path d="M100 5 L100 195 M5 100 L195 100 M33 33 L167 167 M33 167 L167 33" stroke="currentColor" strokeWidth="0.8" />
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse
              key={i}
              cx="100"
              cy="50"
              rx="12"
              ry="35"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
              transform={`rotate(${i * 30} 100 100)`}
            />
          ))}
          <circle cx="100" cy="100" r="25" fill="currentColor" opacity="0.15" />
        </svg>
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Festive Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold bg-orange-100/90 text-orange-900 border border-orange-200 mb-6 shadow-sm">
          <span className="text-orange-600">🌸</span>
          <span>Kerala&apos;s Biggest Stranger Onam Gathering</span>
          <span className="text-orange-600">✨</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-4 leading-[1.12]">
          <span className="text-zinc-900 block drop-shadow-sm">
            ONAM STRANGERS VIBE
          </span>
          <span className="text-3xl sm:text-5xl md:text-6xl font-black text-orange-600 tracking-wide mt-1 block">
            2026
          </span>
        </h1>

        {/* Hero Subheading */}
        <p className="text-lg sm:text-2xl text-emerald-900 font-semibold max-w-2xl mx-auto mb-8 leading-relaxed">
          Meet strangers. Make memories. Celebrate Onam together.
        </p>

        {/* Feature Pill Tags */}
        <div className="flex flex-wrap justify-center items-center gap-2.5 mb-10 text-xs sm:text-sm font-semibold text-zinc-700">
          <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 shadow-xs">
            <Users className="w-4 h-4 text-orange-600" /> 100+ Youth Strangers
          </span>
          <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 shadow-xs">
            <Calendar className="w-4 h-4 text-emerald-700" /> Onam Season 2026
          </span>
          <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 shadow-xs">
            <HeartHandshake className="w-4 h-4 text-orange-600" /> Games, Sadya & Music
          </span>
        </div>

        {/* Hero Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <button
            onClick={onBookClick}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold orange-btn flex items-center justify-center gap-2 cursor-pointer group shadow-lg"
          >
            <Sparkles className="w-5 h-5 text-white group-hover:rotate-12 transition-transform" />
            <span>Book Your Entry</span>
          </button>

          <button
            onClick={onCheckStatusClick}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold green-btn flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
          >
            <Search className="w-5 h-5 text-white" />
            <span>Check Booking Status</span>
          </button>
        </div>

        {/* Advance Callout Note */}
        <p className="text-xs text-stone-600 font-semibold mt-4">
          ⚡ Limited slots! Advance: <span className="text-orange-600 font-bold">₹500 / adult</span> & <span className="text-emerald-700 font-bold">₹250 / kid</span> locks your entry.
        </p>
      </div>
    </section>
  );
}
