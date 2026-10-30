// Pesanan milik pembeli yang login (GET /rentals/my-rentals, GET /sales/my-purchases)
import type { PaginationMeta } from "@/types/product";
import type {
  FulfillmentStatus,
  TransactionStatus,
} from "@/services/transaction.service";
import type { DepositStatus } from "@/types/seller";

export type ApiOrderProduct = {
  product_id: string;
  nama_kamera: string;
  gambar: string | null;
  owner: {
    user_id: string;
    name: string;
    // null untuk penjual lama yang belum mengaktifkan toko
    store: {
      nama_toko: string;
      slug: string;
      kota: string;
      alamat: string | null;
      no_whatsapp: string | null; // format 628xxx
    } | null;
  };
};

type MyOrderBase = {
  total_harga: string;
  payment_method: string | null;
  payment_deadline: string | null; // null untuk bayar di tempat
  paid_at: string | null;
  status: TransactionStatus;
  fulfillment_status: FulfillmentStatus;
  created_at: string;
  product: ApiOrderProduct;
};

export type ApiMyRental = MyOrderBase & {
  rental_transaction_id: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  deposit_amount: string | null;
  deposit_status: DepositStatus;
};

export type ApiMyPurchase = MyOrderBase & {
  sale_transaction_id: string;
  shipping_address: string | null;
};

export type MyRentalList = { rentals: ApiMyRental[]; meta: PaginationMeta };
export type MyPurchaseList = { sales: ApiMyPurchase[]; meta: PaginationMeta };
