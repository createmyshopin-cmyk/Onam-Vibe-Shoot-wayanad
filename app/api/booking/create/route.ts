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
        // Construct GET URL parameters for 100% reliable Apps Script execution (bypasses 302 POST redirects)
        const params = new URLSearchParams({
          action: "createBooking",
          name: body.name.trim(),
          whatsapp: normalizedPhone,
          adults: String(body.adults),
          kids: String(body.kids),
          location: body.location.trim(),
        });

        const targetUrl = `${scriptUrl}?${params.toString()}`;

        const response = await fetch(targetUrl, {
          method: "GET",
          redirect: "follow",
          cache: "no-store",
        });

        const text = await response.text();
        if (text && text.trim().startsWith("{")) {
          const data = JSON.parse(text);
          return NextResponse.json(data);
        } else {
          console.warn("Google Apps Script returned non-JSON response:", text.substring(0, 200));
        }
      } catch (err: any) {
        console.error("Google Apps Script create fetch error:", err);
      }
    }

    // High-availability fallback response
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
