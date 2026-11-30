"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { ApiError } from "@/lib/api";
import { sellerService } from "@/services/seller.service";
import { shippingService } from "@/services/shipping.service";
import type {
  FulfillmentStatus,
  ShippingStatus,
  TransactionStatus,
} from "@/services/transaction.service";
import type { DepositStatus } from "@/types/seller";

type OrderActionsProps = {
  type: "sewa" | "beli";
  id: string;
  status: TransactionStatus;
  fulfillment: FulfillmentStatus;
  paid: boolean;
  payOnDelivery: boolean;
  onlinePayment: boolean; // lunas dicatat otomatis oleh Xendit, bukan oleh penjual
  // Khusus sewa
  hasDeposit?: boolean;
  depositStatus?: DepositStatus;
  // Khusus beli via kurir: aksi berlaku untuk seluruh paket
  courier?: {
    shipmentId: string;
    status: ShippingStatus;
    itemCount: number;
    cod: boolean;
    codRemitted: boolean;
    simulation: boolean; // agregator simulasi: tampilkan tombol "kurir palsu"
  };
};

type Action = {
  key: string;
  label: string;
  primary?: boolean;
  danger?: boolean;
  confirm?: string;
  run: () => Promise<unknown>;
};

const SIMULATED_NEXT: Partial<Record<ShippingStatus, string>> = {
  booked: "Simulasi: kurir menjemput paket",
  picked_up: "Simulasi: paket dalam perjalanan",
  in_transit: "Simulasi: paket sampai",
};

function courierActions({
  id,
  status,
  paid,
  payOnDelivery,
  onlinePayment,
  courier,
}: OrderActionsProps & { courier: NonNullable<OrderActionsProps["courier"]> }): Action[] {
  const setStatus = (next: TransactionStatus) => () => sellerService.setOrderStatus("beli", id, next);
  const simulate = (outcome: "next" | "return") => () =>
    shippingService.simulate(courier.shipmentId, outcome);
  const items = `${courier.itemCount} barang`;
  const actions: Action[] = [];

  if (status === "pending") {
    // Bayar online: tunggu lunas dulu sebelum paket bisa diterima
    if (paid || payOnDelivery || !onlinePayment) {
      actions.push({
        key: "accept",
        label: `Terima Paket (${items})`,
        primary: true,
        confirm: `Terima paket berisi ${items}? Order kurir dan resi akan dibuat.`,
        run: setStatus("confirmed"),
      });
    }
    actions.push({
      key: "reject",
      label: "Tolak Paket",
      danger: true,
      confirm: `Tolak seluruh paket (${items})? Semua pesanannya dibatalkan dan stok dikembalikan.`,
      run: setStatus("cancelled"),
    });
  }

  if (status === "confirmed") {
    if (courier.status === "delivered" && paid) {
      actions.push({
        key: "complete",
        label: "Tandai Selesai",
        primary: true,
        confirm: `Selesaikan semua pesanan di paket ini (${items})?`,
        run: setStatus("completed"),
      });
    }

    if (courier.simulation) {
      const next =
        SIMULATED_NEXT[courier.status] ??
        (courier.status === "delivered" && courier.cod && !courier.codRemitted
          ? "Simulasi: dana COD diteruskan"
          : null);
      if (next) actions.push({ key: "sim-next", label: next, run: simulate("next") });
      if (courier.status === "picked_up" || courier.status === "in_transit") {
        actions.push({
          key: "sim-return",
          label: courier.cod ? "Simulasi: COD ditolak, paket retur" : "Simulasi: paket retur",
          danger: true,
          confirm: "Simulasikan paket kembali ke toko? Pesanan dibatalkan dan stok dikembalikan.",
          run: simulate("return"),
        });
      }
    }
  }

  return actions;
}

// Tombol aksi penjual.
function nextActions(props: OrderActionsProps): Action[] {
  if (props.courier) return courierActions({ ...props, courier: props.courier });
  return pickupActions(props);
}

function pickupActions({
  type,
  id,
  status,
  fulfillment,
  paid,
  payOnDelivery,
  onlinePayment,
  hasDeposit,
  depositStatus,
}: OrderActionsProps): Action[] {
  const setStatus = (next: TransactionStatus) => () => sellerService.setOrderStatus(type, id, next);
  const setFulfillment = (next: FulfillmentStatus) => () => sellerService.setFulfillment(type, id, next);
  const actions: Action[] = [];

  const confirmPayment: Action = {
    key: "paid",
    label: "Konfirmasi Pembayaran",
    primary: true,
    confirm:
      type === "sewa"
        ? "Pastikan biaya sewa dan deposit sudah kamu terima. Tandai sudah dibayar?"
        : "Pastikan pembayaran sudah kamu terima. Tandai sudah dibayar?",
    run: () => sellerService.markPaid(type, id),
  };

  if (status === "pending") {
    const mustPayFirst = !paid && !payOnDelivery;
    if (!(mustPayFirst && onlinePayment)) {
      actions.push(
        mustPayFirst
          ? confirmPayment
          : { key: "accept", label: "Terima Pesanan", primary: true, run: setStatus("confirmed") }
      );
    }
    actions.push({
      key: "reject",
      label: "Tolak",
      danger: true,
      confirm: "Tolak pesanan ini? Pembeli akan menerima pemberitahuan pembatalan.",
      run: setStatus("cancelled"),
    });
  }

  if (status === "confirmed") {
    if (!paid && (!payOnDelivery || fulfillment === "sampai")) {
      if (!onlinePayment) actions.push(confirmPayment);
    } else if (fulfillment === "diproses") {
      // Sewa biasanya diambil di toko, pembelian biasanya dikirim
      const pickup: Action = {
        key: "pickup",
        label: "Siap Diambil",
        primary: type === "sewa",
        run: setFulfillment("siap_diambil"),
      };
      const ship: Action = {
        key: "ship",
        label: "Kirim Barang",
        primary: type === "beli",
        run: setFulfillment("diantar"),
      };
      actions.push(...(type === "sewa" ? [pickup, ship] : [ship, pickup]));
    } else if (fulfillment === "siap_diambil" || fulfillment === "diantar") {
      actions.push({
        key: "arrived",
        label: "Barang Sudah Diterima",
        primary: true,
        run: setFulfillment("sampai"),
      });
    } else if (fulfillment === "sampai") {
      actions.push({
        key: "complete",
        label: type === "sewa" ? "Barang Sudah Kembali, Selesai" : "Tandai Selesai",
        primary: true,
        confirm:
          type === "sewa"
            ? "Pastikan barang sewaan sudah kembali dalam kondisi baik. Selesaikan pesanan?"
            : "Selesaikan pesanan ini?",
        run: setStatus("completed"),
      });
    }

    if (type === "sewa" && hasDeposit && depositStatus === "pending") {
      actions.push({
        key: "deposit-paid",
        label: "Deposit Diterima",
        run: () => sellerService.setDepositStatus(id, "paid"),
      });
    }
  }

  if (type === "sewa" && status === "completed" && hasDeposit && depositStatus === "paid") {
    actions.push({
      key: "deposit-refund",
      label: "Kembalikan Deposit",
      primary: true,
      confirm: "Tandai deposit sudah dikembalikan ke penyewa?",
      run: () => sellerService.setDepositStatus(id, "refunded"),
    });
  }

  return actions;
}

export default function OrderActions(props: OrderActionsProps) {
  const router = useRouter();
  const [running, setRunning] = useState<string | null>(null);
  const [error, setError] = useState("");
  const actions = nextActions(props);

  if (actions.length === 0) return null;

  const handleClick = async (action: Action) => {
    if (action.confirm && !window.confirm(action.confirm)) return;
    setRunning(action.key);
    setError("");
    try {
      await action.run();
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Aksi gagal dijalankan.");
    } finally {
      setRunning(null);
    }
  };

  return (
    <div className="mt-4 border-t border-gray-100 pt-4">
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <button
            key={action.key}
            type="button"
            onClick={() => handleClick(action)}
            disabled={running !== null}
            className={`flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors disabled:opacity-50 ${
              action.primary
                ? "bg-black text-white hover:bg-gray-800"
                : action.danger
                  ? "border border-red-300 text-red-700 hover:bg-red-50"
                  : "border border-gray-300 text-gray-900 hover:border-gray-900"
            }`}
          >
            {running === action.key && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {action.label}
          </button>
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
