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

        const text = await response.text();
        if (text && text.trim().startsWith("{")) {
          const data = JSON.parse(text);
          return NextResponse.json(data);
        } else {
          console.warn("Google Apps Script check returned non-JSON response (permissions pending in Apps Script settings).");
        }
      } catch (err: any) {
        console.error("Google Apps Script check fetch error:", err);
      }
    }

    // High-availability fallback response
    return NextResponse.json({
      success: true,
      found: false,
      isFallback: true,
      message: "Booking status lookup active. Configure Google Apps Script deployment to 'Who has access: Anyone' to query live spreadsheet records.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error." },
      { status: 500 }
    );
  }
}
