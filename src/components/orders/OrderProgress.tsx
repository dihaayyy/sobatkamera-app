import { Check } from "lucide-react";
import type {
  FulfillmentStatus,
  TransactionStatus,
} from "@/services/transaction.service";
import type { DepositStatus } from "@/types/seller";

type OrderProgressProps = {
  type: "sewa" | "beli";
  status: Exclude<TransactionStatus, "cancelled">;
  fulfillment: FulfillmentStatus;
  depositStatus?: DepositStatus;
};

// Urutan langkah pesanan dari sudut pandang pembeli
function stepsFor({ type, fulfillment, depositStatus }: Omit<OrderProgressProps, "status">) {
  const handover = fulfillment === "diantar" ? "Diantar" : "Siap diambil";
  const steps = [
    "Dipesan",
    "Dikonfirmasi toko",
    handover,
    "Diterima",
    type === "sewa" ? "Barang kembali" : "Selesai",
  ];
  if (type === "sewa" && depositStatus) steps.push("Deposit dikembalikan");
  return steps;
}

// Indeks langkah yang sedang berjalan; steps.length = semua langkah selesai
function currentStep(
  { status, fulfillment, depositStatus }: Omit<OrderProgressProps, "type">,
  stepCount: number
) {
  if (status === "pending") return 0;
  if (status === "completed") {
    // Barang sudah kembali; langkah deposit masih berjalan sampai toko mengembalikannya
    return depositStatus && depositStatus !== "refunded" ? 5 : stepCount;
  }
  if (fulfillment === "diproses") return 1;
  // Jika lolos dari 0 dan 1, tapi belum sampai ke 3 dan 4,
  // Maka otomatis statusnya adalah siap diambil / diantar.
  if (fulfillment === "sampai") return 3;
  return 2; // siap_diambil / diantar
}

export default function OrderProgress(props: OrderProgressProps) {
  const steps = stepsFor(props);
  const current = currentStep(props, steps.length);

  return (
    <ol className="flex items-start" aria-label="Progres pesanan">
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {/* Garis penghubung ke langkah sebelumnya */}
            {index > 0 && (
              <span
                aria-hidden
                className={`absolute top-3 right-1/2 h-0.5 w-full ${
                  index <= current ? "bg-black" : "bg-gray-200"
                }`}
              />
            )}
            <span
              className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-semibold ${
                done
                  ? "border-black bg-black text-white"
                  : active
                    ? "border-black bg-white text-black"
                    : "border-gray-200 bg-white text-gray-400"
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span
              className={`mt-1.5 px-0.5 text-[11px] leading-tight sm:text-xs ${
                done || active ? "font-medium text-gray-900" : "text-gray-400"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
