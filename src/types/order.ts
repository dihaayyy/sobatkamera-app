// Pesanan milik pembeli yang login (GET /rentals/my-rentals, GET /sales/my-purchases)
import type { PaginationMeta } from "@/types/product";
import type {
  ApiShipment,
  FulfillmentStatus,
  ShippingMethod,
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
  quantity?: number;
  shipping_method?: ShippingMethod;
  shipping_address: string | null;
  shipment?: ApiShipment | null; // paket kurir; null = ambil di toko
};

export type MyRentalList = { rentals: ApiMyRental[]; meta: PaginationMeta };
export type MyPurchaseList = { sales: ApiMyPurchase[]; meta: PaginationMeta };

export type ApiOrderComplaint = {
  complaint_id: string;
  issue: string;
  description: string | null;
  status: "menunggu" | "diproses" | "selesai";
  response: string | null; // tanggapan penjual/admin
  created_at: string;
  updated_at: string;
};

export type ApiOrderReview = {
  review_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type ApiActivityProduct = {
  product_id: string;
  nama_kamera: string;
  gambar: string | null;
  owner: { user_id: string; name: string; store: { nama_toko: string } | null };
};

// GET /reviews/my-reviews
export type ApiMyReview = ApiOrderReview & { product: ApiActivityProduct };
export type MyReviewList = { reviews: ApiMyReview[]; meta: PaginationMeta };

// GET /complaints/my-complaints
export type ApiMyComplaint = ApiOrderComplaint & {
  has_unread_update: boolean;
  product: ApiActivityProduct;
  rentalTransaction: { rental_transaction_id: string } | null;
  saleTransaction: { sale_transaction_id: string } | null;
};
export type MyComplaintList = { complaints: ApiMyComplaint[]; meta: PaginationMeta };

// GET /me/orders/:type/:id
type OrderDetailExtras = {
  review: ApiOrderReview | null;
  complaints: ApiOrderComplaint[];
  can_review: boolean;
  can_complain: boolean;
};

export type ApiMyOrderDetail =
  | (ApiMyRental & OrderDetailExtras & { type: "sewa" })
  | (ApiMyPurchase & OrderDetailExtras & { type: "beli" });
