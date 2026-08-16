import React from "react";
import { BookingStatus } from "@/lib/types";

interface Props {
  status: BookingStatus;
  className?: string;
}

export default function BookingStatusBadge({ status, className = "" }: Props) {
  switch (status) {
    case "Confirmed":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
          Confirmed
        </span>
      );
    case "Completed":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-slate-600"></span>
          Completed
        </span>
      );
    case "Cancelled":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-rose-600"></span>
          Cancelled
        </span>
      );
    case "Pending":
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-600 animate-ping"></span>
          Pending
        </span>
      );
  }
}
