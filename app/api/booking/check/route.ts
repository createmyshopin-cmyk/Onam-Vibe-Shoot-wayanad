import { NextResponse } from "next/server";
import { EVENT_DETAILS, normalizePhoneNumber } from "@/lib/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawPhone = body.whatsapp || "";
    const normalizedPhone = normalizePhoneNumber(rawPhone);

    if (!normalizedPhone || normalizedPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid 10-digit WhatsApp number." },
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
            action: "checkBooking",
            whatsapp: normalizedPhone,
          }),
          redirect: "follow",
          cache: "no-store",
        });

        const data = await response.json();
        return NextResponse.json(data);
      } catch (err: any) {
        console.error("Google Apps Script check fetch error:", err);
        return NextResponse.json(
          { success: false, error: "Failed to fetch status from Google Sheets. Please try again." },
          { status: 502 }
        );
      }
    }

    // Mock Mode fallback
    return NextResponse.json({
      success: true,
      found: false,
      isMock: true,
      message: "No live Google Script URL configured. Configure NEXT_PUBLIC_GOOGLE_SCRIPT_URL to connect to your sheet.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error." },
      { status: 500 }
    );
  }
}
