// Data mentah dari endpoint khusus penjual (pesanan masuk, komplain, ulasan).
import type { PaginationMeta } from "@/types/product";
import type {
  ApiShipment,
  FulfillmentStatus,
  ShippingMethod,
  TransactionStatus,
} from "@/services/transaction.service";

export type DepositStatus = "pending" | "paid" | "refunded";
export type ComplaintStatus = "menunggu" | "diproses" | "selesai";

type ApiBuyer = {
  user_id: string;
  name: string;
  fullname: string | null;
  email: string;
};

type OrderBase = {
  total_harga: string;
  payment_method: string | null;
  payment_deadline: string | null;
  paid_at: string | null;
  status: TransactionStatus;
  fulfillment_status: FulfillmentStatus;
  created_at: string;
  user: ApiBuyer;
};

// GET /rentals/my-products-rentals
export type ApiOwnerRental = OrderBase & {
  rental_transaction_id: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  deposit_amount: string | null;
  deposit_status: DepositStatus;
  product: {
    product_id: string;
    nama_kamera: string;
    harga_sewa_per_hari: string | null;
  };
};

// GET /sales/my-products-sales
export type ApiOwnerSale = OrderBase & {
  sale_transaction_id: string;
  quantity: number;
  shipping_method: ShippingMethod;
  shipping_address: string | null;
  shipment: ApiShipment | null; // paket kurir; null = ambil di toko
  product: {
    product_id: string;
    nama_kamera: string;
    harga_jual: string | null;
  };
};

// GET /complaints/my-products-complaints
export type ApiOwnerComplaint = {
  complaint_id: string;
  issue: string;
  description: string | null;
  status: ComplaintStatus;
  response: string | null;
  created_at: string;
  updated_at: string;
  user: { user_id: string; name: string; fullname: string | null };
  product: { product_id: string; nama_kamera: string; gambar: string | null };
  rentalTransaction: { rental_transaction_id: string } | null;
  saleTransaction: { sale_transaction_id: string } | null;
};

// GET /reviews/my-products-reviews
export type ApiOwnerReview = {
  review_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  user: { user_id: string; name: string; fullname: string | null };
  product: { product_id: string; nama_kamera: string };
};

export type OwnerRentalList = { rentals: ApiOwnerRental[]; meta: PaginationMeta };
export type OwnerSaleList = { sales: ApiOwnerSale[]; meta: PaginationMeta };
export type OwnerComplaintList = { complaints: ApiOwnerComplaint[]; meta: PaginationMeta };
export type OwnerReviewList = { reviews: ApiOwnerReview[]; meta: PaginationMeta };
