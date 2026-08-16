import React from "react";
import { PaymentStatus } from "@/lib/types";

interface Props {
  status: PaymentStatus;
  className?: string;
}

export default function PaymentStatusBadge({ status, className = "" }: Props) {
  switch (status) {
    case "Full Paid":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-xs ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
          Full Paid ✓
        </span>
      );
    case "Advance Paid":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-100 text-cyan-800 border border-cyan-300 shadow-xs ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-cyan-600"></span>
          Advance Paid (₹500)
        </span>
      );
    case "Not Paid":
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-300 shadow-xs ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-orange-600"></span>
          Not Paid
        </span>
      );
  }
}
