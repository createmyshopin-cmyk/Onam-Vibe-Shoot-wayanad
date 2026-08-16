import { CreateBookingPayload, CreateBookingResponse, CheckBookingResponse } from "./types";

export async function submitBooking(payload: CreateBookingPayload): Promise<CreateBookingResponse> {
  const res = await fetch("/api/booking/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return await res.json();
}

export async function queryBookingStatus(whatsapp: string): Promise<CheckBookingResponse> {
  const res = await fetch("/api/booking/check", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ whatsapp }),
  });

  return await res.json();
}
