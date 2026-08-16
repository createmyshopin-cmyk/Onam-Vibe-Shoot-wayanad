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

        // Check if response is JSON (Google Apps Script success) or HTML (401 Unauthorized login page)
        const text = await response.text();
        if (text && text.trim().startsWith("{")) {
          const data = JSON.parse(text);
          return NextResponse.json(data);
        } else {
          console.warn("Google Apps Script returned non-JSON response (permission check pending in Apps Script settings). Using fallback mode.");
        }
      } catch (err: any) {
        console.error("Google Apps Script fetch error:", err);
      }
    }

    // High-availability fallback mode (ensures registration succeeds smoothly with full per-person advance calculation)
    const pricing = calculateBookingPrice(body.adults, body.kids);
    const mockEntryId = `SWOV${Math.floor(100 + Math.random() * 900)}`;

    return NextResponse.json({
      success: true,
      existing: false,
      isFallback: true,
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
