"use client";

import { useState } from "react";
import { CreditCard, LoaderCircle } from "lucide-react";
import { ApiError } from "@/lib/api";
import { paymentService } from "@/services/payment.service";

export default function PayNowButton({ type, id }: { type: "sewa" | "beli"; id: string }) {
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async () => {
    setIsStarting(true);
    setError("");
    try {
      const { invoice_url } = await paymentService.pay(type, id);
      window.location.assign(invoice_url); // halaman Xendit, di luar aplikasi ini
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Pembayaran gagal dimulai.");
      setIsStarting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handlePay}
        disabled={isStarting}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-black px-3 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
      >
        {isStarting ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="h-4 w-4" />
        )}
        Bayar sekarang
      </button>
      {error && (
        <p role="alert" className="w-full text-xs text-red-600">
          {error}
        </p>
      )}
    </>
  );
}
