"use client";

import React from "react";
import Image from "next/image";
import { Sparkles, Search, Calendar, HeartHandshake } from "lucide-react";

interface HeroSectionProps {
  onBookClick: () => void;
  onCheckStatusClick: () => void;
}

const COLLAB_LOGOS = [
  { src: "/logo/1.jpeg", alt: "Nexora Global LLP" },
  { src: "/logo/2.jpeg", alt: "The Hill District Club" },
  { src: "/logo/3.jpeg", alt: "Wayanad Trekking" },
  { src: "/logo/4.jpeg", alt: "Collaboration partner" },
  { src: "/logo/5.png", alt: "wayanadan" },
] as const;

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
        {/* Organizer logo */}
        <div className="flex justify-center mb-5 sm:mb-7">
          <Image
            src="/logo/shootwayanad-black.png"
            alt="Shoot Wayanad"
            width={4182}
            height={1730}
            className="h-11 sm:h-14 w-auto object-contain"
            priority
          />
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

        {/* Collaboration brands */}
        <div className="mb-10">
          <h2 className="text-base sm:text-xl font-extrabold tracking-wide text-zinc-900 mb-5">
            Collaboration With this Event
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            {COLLAB_LOGOS.map((logo) => (
              <div
                key={logo.src}
                className="relative w-[84px] h-[84px] sm:w-[112px] sm:h-[112px] rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden p-2"
              >
                <div className="relative w-full h-full">
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    fill
                    className="object-contain"
                    sizes="112px"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Pill Tags */}
        <div className="flex flex-wrap justify-center items-center gap-2.5 mb-10 text-xs sm:text-sm font-semibold text-zinc-700">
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

        <p className="text-xs text-stone-600 font-semibold mt-4">
          Adult <span className="text-orange-600 font-bold">₹999</span> · Kid 5–11 <span className="text-emerald-700 font-bold">₹499</span> · Under 5 <span className="text-zinc-800 font-bold">Free</span>
        </p>
      </div>
    </section>
  );
}
