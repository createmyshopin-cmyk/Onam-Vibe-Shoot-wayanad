import React from "react";
import { Utensils, Music, Trophy, Sparkles, Smile, Flame } from "lucide-react";

export default function EventHighlights() {
  const highlights = [
    {
      icon: Utensils,
      title: "Authentic Onam Sadya",
      description: "Grand traditional feast with 20+ delicious Kerala dishes served on banana leaf.",
    },
    {
      icon: Trophy,
      title: "Fun Onam Games",
      description: "Tug of War (Vadamvali), Sundari Kkuyal Thodal, Lemon & Spoon & team challenges.",
    },
    {
      icon: Sparkles,
      title: "Mega Pookkalam Creation",
      description: "Collaborate with fellow strangers to lay a stunning flower carpet together.",
    },
    {
      icon: Smile,
      title: "Stranger Socializing",
      description: "Fun icebreakers designed to break the awkwardness and turn strangers into best friends.",
    },
    {
      icon: Music,
      title: "Festive Beats & DJ Night",
      description: "High-energy Kerala folk beats mixed with modern youth anthems & open dance floor.",
    },
    {
      icon: Flame,
      title: "Unforgettable Memories",
      description: "Instagram-ready photo booths, aesthetic Kerala traditional attire & endless vibes.",
    },
  ];

  return (
    <section className="py-12 px-4 max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 mb-2">
          What Awaits You at Stranger Vibe 2026?
        </h2>
        <p className="text-emerald-900 text-sm sm:text-base font-medium max-w-xl mx-auto">
          An unforgettable Onam celebration tailored for youth, vibes, culture, and new connections!
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {highlights.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm hover:shadow-md hover:border-orange-300 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 mb-4 group-hover:scale-105 transition-transform">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 mb-2">{item.title}</h3>
              <p className="text-stone-600 text-sm leading-relaxed">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
