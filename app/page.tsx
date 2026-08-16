"use client";

import React, { useState } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import EventHighlights from "@/components/EventHighlights";
import PricingSection from "@/components/PricingSection";
import BookingForm from "@/components/BookingForm";
import BookingStatusChecker from "@/components/BookingStatusChecker";
import BookingResultModal from "@/components/BookingResultModal";
import Footer from "@/components/Footer";
import { Booking } from "@/lib/types";

export default function Home() {
  const [activeModalBooking, setActiveModalBooking] = useState<{
    booking: Booking;
    isExisting: boolean;
  } | null>(null);

  const scrollToRegister = () => {
    const el = document.getElementById("register-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const strokeToCheckStatus = () => {
    const el = document.getElementById("check-status");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleBookingSuccess = (booking: Booking, isExisting: boolean) => {
    setActiveModalBooking({ booking, isExisting });
  };

  return (
    <main className="min-h-screen flex flex-col justify-between selection:bg-amber-500 selection:text-emerald-950">
      <div>
        <Header
          onBookClick={scrollToRegister}
          onCheckStatusClick={strokeToCheckStatus}
        />

        <HeroSection
          onBookClick={scrollToRegister}
          onCheckStatusClick={strokeToCheckStatus}
        />

        <EventHighlights />

        <PricingSection onBookClick={scrollToRegister} />

        <section className="py-12 px-4 max-w-6xl mx-auto">
          <BookingForm onSuccess={handleBookingSuccess} />
        </section>

        <section className="py-8 px-4 max-w-6xl mx-auto">
          <BookingStatusChecker onRegisterNowClick={scrollToRegister} />
        </section>
      </div>

      <Footer />

      {/* Booking Result Modal */}
      {activeModalBooking && (
        <BookingResultModal
          booking={activeModalBooking.booking}
          isExisting={activeModalBooking.isExisting}
          onClose={() => setActiveModalBooking(null)}
        />
      )}
    </main>
  );
}
