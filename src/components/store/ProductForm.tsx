"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, LoaderCircle, Package } from "lucide-react";
import { ApiError } from "@/lib/api";
import { categories } from "@/lib/categories";
import { productService, toNumber } from "@/services/product.service";
import type { ApiProduct, ProductInput } from "@/types/product";
import {
  FormAlert,
  FormField,
  SelectField,
  SubmitButton,
  TextareaField,
} from "@/components/ui/form-field";

type ProductFormProps =
  | { mode: "create"; product?: undefined }
  | { mode: "edit"; product: ApiProduct };

const MIN_DESCRIPTION = 10;
const MAX_IMAGE_MB = 4;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

const priceText = (value: string | null) => {
  const number = toNumber(value);
  return number === undefined ? "" : String(number);
};

// Satu blok "Sewakan" / "Jual": centang untuk mengaktifkan, lalu isi harga & stok
function OfferSection({
  title,
  description,
  enabled,
  onToggle,
  priceLabel,
  priceName,
  price,
  stockName,
  stock,
  onChange,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  priceLabel: string;
  priceName: string;
  price: string;
  stockName: string;
  stock: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <fieldset
      className={`rounded-2xl border p-4 ${enabled ? "border-gray-900" : "border-gray-200"}`}
    >
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => onToggle(event.target.checked)}
          className="mt-1 h-4 w-4 accent-black"
        />
        <span>
          <span className="block font-semibold text-gray-900">{title}</span>
          <span className="block text-sm text-gray-500">{description}</span>
        </span>
      </label>

      {enabled && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField
            label={priceLabel}
            name={priceName}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={price}
            onChange={onChange}
            required
            placeholder="150000"
            hint={
              price ? `Rp ${Number(price).toLocaleString("id-ID")}` : undefined
            }
          />
          <FormField
            label="Stok"
            name={stockName}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={stock}
            onChange={onChange}
            required
            placeholder="1"
          />
        </div>
      )}
    </fieldset>
  );
}

export default function ProductForm({ mode, product }: ProductFormProps) {
  const router = useRouter();

  const [form, setForm] = useState({
    nama_kamera: product?.nama_kamera ?? "",
    kategori: product?.kategori ?? "",
    deskripsi: product?.deskripsi ?? "",
    gambar: product?.gambar ?? "",
    harga_sewa: priceText(product?.harga_sewa_per_hari ?? null),
    stok_sewa:
      product && product.stok_sewa > 0 ? String(product.stok_sewa) : "1",
    harga_jual: priceText(product?.harga_jual ?? null),
    stok_jual:
      product && product.stok_jual > 0 ? String(product.stok_jual) : "1",
    berat_gram: String(product?.berat_gram ?? 1000),
    panjang_cm: product?.panjang_cm ? String(product.panjang_cm) : "",
    lebar_cm: product?.lebar_cm ? String(product.lebar_cm) : "",
    tinggi_cm: product?.tinggi_cm ? String(product.tinggi_cm) : "",
  });
  // Produk baru: default disewakan. Edit: aktif kalau ada harga & stok.
  const [rentEnabled, setRentEnabled] = useState(
    product
      ? product.stok_sewa > 0 && product.harga_sewa_per_hari !== null
      : true,
  );
  const [sellEnabled, setSellEnabled] = useState(
    product ? product.stok_jual > 0 && product.harga_jual !== null : false,
  );
  const [imageFailed, setImageFailed] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  // Produk diubah pihak lain (mis. ada pembelian) sejak form ini dibuka
  const [isStale, setIsStale] = useState(false);

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (error) setError("");
  };

  const handleImageSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // supaya file yang sama bisa dipilih lagi setelah gagal
    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      setError("Foto harus berformat JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`Ukuran foto maksimal ${MAX_IMAGE_MB} MB.`);
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      const { url } = await productService.uploadImage(file);
      setForm((previous) => ({ ...previous, gambar: url }));
      setImageFailed(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Foto gagal di-upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const validate = () => {
    if (!form.kategori) return "Pilih kategori produk.";
    if (!rentEnabled && !sellEnabled)
      return "Aktifkan minimal salah satu: disewakan atau dijual.";
    if (
      form.deskripsi.trim() &&
      form.deskripsi.trim().length < MIN_DESCRIPTION
    ) {
      return `Deskripsi minimal ${MIN_DESCRIPTION} karakter, atau kosongkan saja.`;
    }
    if (form.gambar.trim() && !isHttpsUrl(form.gambar.trim())) {
      return "URL gambar harus diawali https://";
    }
    if (sellEnabled) {
      const berat = Number(form.berat_gram);
      if (!Number.isInteger(berat) || berat < 1 || berat > 50_000) {
        return "Berat paket harus 1 - 50.000 gram.";
      }
      const dims = [form.panjang_cm, form.lebar_cm, form.tinggi_cm].filter(Boolean);
      if (dims.length > 0 && dims.length < 3) {
        return "Isi panjang, lebar, dan tinggi paket sekaligus, atau kosongkan ketiganya.";
      }
    }
    return null;
  };

  const dimension = (value: string) => (value ? Number(value) : null);

  const buildPayload = (): ProductInput => ({
    nama_kamera: form.nama_kamera.trim(),
    kategori: form.kategori,
    deskripsi: form.deskripsi.trim() || undefined,
    gambar: form.gambar.trim() || undefined,
    stok_sewa: rentEnabled ? Number(form.stok_sewa) : 0,
    stok_jual: sellEnabled ? Number(form.stok_jual) : 0,
    harga_sewa_per_hari: rentEnabled ? Number(form.harga_sewa) : undefined,
    harga_jual: sellEnabled ? Number(form.harga_jual) : undefined,
    ...(sellEnabled && {
      berat_gram: Number(form.berat_gram),
      panjang_cm: dimension(form.panjang_cm),
      lebar_cm: dimension(form.lebar_cm),
      tinggi_cm: dimension(form.tinggi_cm),
    }),
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      if (mode === "create") {
        await productService.create(buildPayload());
        router.push("/store/products?created=1");
      } else {
        const updated = await productService.update(
          product.product_id,
          buildPayload(),
          product.updated_at,
        );
        const sentToReview =
          product.status !== "pending_verification" &&
          updated.status === "pending_verification";
        router.push(
          `/store/products?updated=1${sentToReview ? "&reverify=1" : ""}`,
        );
      }
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setIsStale(true);
      } else {
        setError(
          err instanceof ApiError ? err.message : "Produk gagal disimpan.",
        );
      }
      setIsSaving(false);
    }
  };

  const imageUrl = form.gambar.trim();
  const showPreview = imageUrl && isHttpsUrl(imageUrl) && !imageFailed;

  const reviewedFieldsChanged =
    mode === "edit" &&
    (
      [
        ["nama_kamera", form.nama_kamera.trim()],
        ["kategori", form.kategori],
        ["deskripsi", form.deskripsi.trim()],
        ["gambar", imageUrl],
      ] as const
    ).some(
      ([field, value]) => value !== "" && value !== (product[field] ?? ""),
    );
  const rejected = mode === "edit" && product.status === "rejected";
  const willReverify =
    mode === "edit" && product.status === "published" && reviewedFieldsChanged;

  const submitNote =
    mode === "create"
      ? "Produk baru akan dicek admin dulu sebelum tampil di katalog."
      : rejected
        ? reviewedFieldsChanged
          ? "Setelah disimpan, produk otomatis diajukan ulang ke admin."
          : "Perbaiki nama, deskripsi, kategori, atau foto sesuai alasan penolakan, lalu simpan untuk mengajukan ulang."
        : willReverify
          ? "Nama, deskripsi, kategori, atau foto berubah: setelah disimpan, produk turun dari katalog sampai admin memverifikasinya lagi."
          : "Perubahan harga & stok langsung berlaku tanpa verifikasi ulang.";

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-[1fr_320px]"
    >
      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        {error && <FormAlert variant="error">{error}</FormAlert>}
        {isStale && (
          <FormAlert variant="error">
            Produk ini sudah berubah sejak kamu membuka halaman ini, misalnya
            ada pembeli yang baru saja checkout sehingga stoknya berkurang.
            Perubahanmu belum disimpan supaya data terbaru tidak tertimpa.{" "}
            {/* Muat ulang penuh: isi form diambil dari data produk saat halaman dibuka */}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="font-semibold underline underline-offset-2"
            >
              Muat ulang data terbaru
            </button>
          </FormAlert>
        )}

        <FormField
          label="Nama produk"
          icon={Package}
          name="nama_kamera"
          value={form.nama_kamera}
          onChange={handleChange}
          required
          maxLength={100}
          placeholder="Contoh: Sony A7 IV + Kit 28-70mm"
        />

        <SelectField
          label="Kategori"
          name="kategori"
          value={form.kategori}
          onChange={handleChange}
          required
          placeholder="Pilih kategori"
          options={categories.map(({ slug, label }) => ({
            value: slug,
            label,
          }))}
          hint="Lokasi produk otomatis mengikuti lokasi tokomu."
        />

        <TextareaField
          label="Deskripsi"
          name="deskripsi"
          value={form.deskripsi}
          onChange={handleChange}
          required={false}
          rows={5}
          placeholder="Kondisi barang, kelengkapan (baterai, charger, tas), aturan sewa, dll."
        />

        <OfferSection
          title="Disewakan"
          description="Penyewa membayar per hari."
          enabled={rentEnabled}
          onToggle={setRentEnabled}
          priceLabel="Harga sewa per hari (Rp)"
          priceName="harga_sewa"
          price={form.harga_sewa}
          stockName="stok_sewa"
          stock={form.stok_sewa}
          onChange={handleChange}
        />

        <OfferSection
          title="Dijual"
          description="Pembeli membayar sekali, barang jadi miliknya."
          enabled={sellEnabled}
          onToggle={setSellEnabled}
          priceLabel="Harga jual (Rp)"
          priceName="harga_jual"
          price={form.harga_jual}
          stockName="stok_jual"
          stock={form.stok_jual}
          onChange={handleChange}
        />

        {sellEnabled && (
          <fieldset className="rounded-2xl border border-gray-200 p-4">
            <legend className="px-1 text-sm font-semibold text-gray-900">
              Paket untuk pengiriman kurir
            </legend>
            <p className="mb-4 text-sm text-gray-500">
              Dipakai untuk menghitung ongkir saat pembeli memilih kirim via kurir.
            </p>
            <div className="grid gap-4 sm:grid-cols-4">
              <FormField
                label="Berat (gram)"
                name="berat_gram"
                type="number"
                inputMode="numeric"
                min={1}
                max={50000}
                step={1}
                value={form.berat_gram}
                onChange={handleChange}
                required
                placeholder="1000"
              />
              <FormField
                label="Panjang (cm)"
                name="panjang_cm"
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                step={1}
                value={form.panjang_cm}
                onChange={handleChange}
                required={false}
                placeholder="Opsional"
              />
              <FormField
                label="Lebar (cm)"
                name="lebar_cm"
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                step={1}
                value={form.lebar_cm}
                onChange={handleChange}
                required={false}
                placeholder="Opsional"
              />
              <FormField
                label="Tinggi (cm)"
                name="tinggi_cm"
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                step={1}
                value={form.tinggi_cm}
                onChange={handleChange}
                required={false}
                placeholder="Opsional"
              />
            </div>
          </fieldset>
        )}
      </div>

      <div className="space-y-5">
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-900">Foto produk</p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            aria-label={imageUrl ? "Ganti foto produk" : "Pilih foto produk"}
            className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-gray-400 transition-colors hover:bg-gray-200 disabled:cursor-wait"
          >
            {showPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt="Pratinjau foto produk"
                className="h-full w-full object-cover"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <span className="flex flex-col items-center gap-2 text-sm">
                <Camera className="h-10 w-10" />
                {imageFailed ? "Foto tidak bisa dimuat, pilih ulang" : "Klik untuk memilih foto"}
              </span>
            )}
            {isUploading && (
              <span className="absolute inset-0 flex items-center justify-center gap-2 bg-white/75 text-sm font-medium text-gray-900">
                <LoaderCircle className="h-5 w-5 animate-spin" />
                Mengupload...
              </span>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            onChange={handleImageSelect}
            className="hidden"
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">JPG, PNG, atau WebP, maks. {MAX_IMAGE_MB} MB.</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="shrink-0 text-sm font-medium text-gray-900 underline underline-offset-2 disabled:opacity-50"
            >
              {imageUrl ? "Ganti foto" : "Pilih foto"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p
            className={`mb-4 text-sm ${
              willReverify
                ? "rounded-lg bg-amber-50 px-3 py-2 text-amber-900"
                : "text-gray-600"
            }`}
          >
            {submitNote}
          </p>
          <SubmitButton loading={isSaving} loadingText="Menyimpan..." disabled={isUploading}>
            {mode === "create"
              ? "Tambah Produk"
              : rejected && reviewedFieldsChanged
                ? "Simpan & Ajukan Ulang"
                : "Simpan Perubahan"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
