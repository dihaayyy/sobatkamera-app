import { Check } from "lucide-react";
import type {
  FulfillmentStatus,
  TransactionStatus,
} from "@/services/transaction.service";

type OrderProgressProps = {
  type: "sewa" | "beli";
  status: Exclude<TransactionStatus, "cancelled">;
  fulfillment: FulfillmentStatus;
};

// Urutan langkah pesanan dari sudut pandang pembeli
function stepsFor({ type, fulfillment }: Omit<OrderProgressProps, "status">) {
  const handover = fulfillment === "diantar" ? "Diantar" : "Siap diambil";
  return [
    "Dipesan",
    "Dikonfirmasi toko",
    handover,
    "Diterima",
    type === "sewa" ? "Dikembalikan" : "Selesai",
  ];
}

// Indeks langkah yang sedang berjalan
function currentStep({ status, fulfillment }: Omit<OrderProgressProps, "type">) {
  if (status === "pending") return 0;
  if (fulfillment === "diproses") return 1;
  // Jika lolos dari 0 dan 1, tapi belum sampai ke 3 dan 4, 
  // Maka otomatis statusnya adalah siap diambil / diantar.
  if (fulfillment === "sampai") return 3;
  if (status === "completed") return 4;
  return 2; // siap_diambil / diantar
}

export default function OrderProgress(props: OrderProgressProps) {
  const steps = stepsFor(props);
  const current = currentStep(props);

  return (
    <ol className="flex items-start" aria-label="Progres pesanan">
      {steps.map((label, index) => {
        const done = index < current || props.status === "completed";
        const active = index === current && props.status !== "completed";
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
