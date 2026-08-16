"use client";

import React from "react";
import { Sparkles, Search } from "lucide-react";

interface HeaderProps {
  onBookClick: () => void;
  onCheckStatusClick: () => void;
}

export default function Header({ onBookClick, onCheckStatusClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 border-b border-stone-200 px-4 py-3 shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-full bg-orange-600 flex items-center justify-center text-white font-black text-lg shadow-md group-hover:scale-105 transition-transform">
            🌺
          </div>
          <div>
            <div className="font-extrabold text-base tracking-wide text-zinc-900 leading-tight">
              ONAM STRANGERS VIBE
            </div>
            <div className="text-[10px] text-orange-600 tracking-widest font-bold uppercase">
              2026 Edition 🌸
            </div>
          </div>
        </a>

        {/* Action CTAs */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onCheckStatusClick}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-all cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">Check Status</span>
            <span className="sm:hidden">Status</span>
          </button>

          <button
            onClick={onBookClick}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold orange-btn cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>Book Entry</span>
          </button>
        </div>
      </div>
    </header>
  );
}
