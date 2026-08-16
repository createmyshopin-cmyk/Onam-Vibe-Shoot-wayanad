import React from "react";
import { MessageSquare, Heart } from "lucide-react";
import { EVENT_DETAILS } from "@/lib/config";
import { generateGeneralWhatsAppLink } from "@/lib/whatsapp";

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white py-10 px-4 text-center text-zinc-900">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-center gap-2">
          <span className="text-2xl">🌺</span>
          <span className="font-black text-xl text-zinc-900 tracking-wide">
            {EVENT_DETAILS.name}
          </span>
        </div>

        <p className="text-stone-600 text-xs sm:text-sm font-medium max-w-md mx-auto">
          {EVENT_DETAILS.tagline}
        </p>

        <div className="flex justify-center items-center gap-4 pt-2">
          <a
            href={generateGeneralWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold green-btn transition-all shadow-sm"
          >
            <MessageSquare className="w-4 h-4 text-white" />
            <span>Contact Helpline: +91 7356615100</span>
          </a>
        </div>

        <div className="text-[11px] text-stone-500 font-medium pt-4 border-t border-stone-100 flex items-center justify-center gap-1">
          <span>Crafted with</span>
          <Heart className="w-3 h-3 text-rose-500 fill-current" />
          <span>for Kerala Youth Onam Celebrations © 2026. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
