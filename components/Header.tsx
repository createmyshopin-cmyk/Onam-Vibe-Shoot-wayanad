"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface HeaderProps {
  onBookClick: () => void;
}

export default function Header({ onBookClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 border-b border-stone-200 px-3 py-2 sm:px-4 sm:py-3 shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 min-w-0">
        <a href="#" className="flex items-center gap-1.5 sm:gap-2 group min-w-0 flex-1">
          <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full bg-orange-600 flex items-center justify-center text-white font-black text-base sm:text-lg shadow-md group-hover:scale-105 transition-transform">
            🌺
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-xs sm:text-base tracking-wide text-zinc-900 leading-tight truncate">
              <span className="sm:hidden">ONAM VIBE</span>
              <span className="hidden sm:inline">ONAM STRANGERS VIBE</span>
            </div>
            <div className="text-[9px] sm:text-[10px] text-orange-600 tracking-widest font-bold uppercase truncate">
              2026 Edition 🌸
            </div>
          </div>
        </a>

        <button
          type="button"
          onClick={onBookClick}
          className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 sm:gap-1.5 sm:px-4 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold orange-btn cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />
          <span className="sm:hidden">Book</span>
          <span className="hidden sm:inline">Book Entry</span>
        </button>
      </div>
    </header>
  );
}
