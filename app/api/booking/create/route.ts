import { NextResponse } from "next/server";
import { EVENT_DETAILS, normalizePhoneNumber, calculateBookingPrice } from "@/lib/config";
import { CreateBookingPayload } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body: CreateBookingPayload = await request.json();

    if (!body.name || !body.whatsapp || !body.location) {
      return NextResponse.json(
        { success: false, error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePhoneNumber(body.whatsapp);
    if (!normalizedPhone || normalizedPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid 10-digit Indian WhatsApp number." },
        { status: 400 }
      );
    }

    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || EVENT_DETAILS.scriptUrl;

    // Check if Google Apps Script URL is set
    const isMock = !scriptUrl || scriptUrl.includes("AKfycbx_SAMPLE_DEPLOYMENT_ID") || scriptUrl.includes("YOUR_GOOGLE_APPS_SCRIPT");

    if (!isMock) {
      try {
        const response = await fetch(scriptUrl, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify({
            action: "createBooking",
            name: body.name.trim(),
            whatsapp: normalizedPhone,
            adults: body.adults,
            kids: body.kids,
            location: body.location.trim(),
          }),
          redirect: "follow",
          cache: "no-store",
        });

        const data = await response.json();
        return NextResponse.json(data);
      } catch (err: any) {
        console.error("Google Apps Script fetch error:", err);
        return NextResponse.json(
          { success: false, error: "Unable to reach Google Sheets database. Please try again or contact support." },
          { status: 502 }
        );
      }
    }

    // Mock Mode fallback for local testing before Apps Script URL is provided
    const pricing = calculateBookingPrice(body.adults, body.kids);
    const mockEntryId = `SWOV${Math.floor(100 + Math.random() * 900)}`;

    return NextResponse.json({
      success: true,
      existing: false,
      isMock: true,
      booking: {
        entryId: mockEntryId,
        name: body.name.trim(),
        whatsapp: normalizedPhone,
        adults: pricing.adults,
        kids: pricing.kids,
        location: body.location.trim(),
        adultAmount: pricing.adultAmount,
        kidsAmount: pricing.kidsAmount,
        totalAmount: pricing.totalAmount,
        advanceAmount: pricing.advanceAmount,
        balanceAmount: pricing.balanceAmount,
        bookingStatus: "Pending",
        paymentStatus: "Not Paid",
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
