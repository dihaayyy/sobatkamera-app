"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MapPin, MessageCircle, Store } from "lucide-react";
import { useNavbarData } from "@/contexts/NavbarDataContext";
import { ApiError } from "@/lib/api";
import { storeService } from "@/services/store.service";
import type { ApiStore } from "@/types/store";
import {
  FormAlert,
  FormField,
  SubmitButton,
  TextareaField,
} from "@/components/ui/form-field";

// formnya 628123... -> 08123... supaya mudah dibaca saat diedit
const displayWhatsapp = (value: string | null) =>
  value?.startsWith("62") ? `0${value.slice(2)}` : value ?? "";

type StoreFormProps =
  | { mode: "activate"; store?: undefined }
  | { mode: "edit"; store: ApiStore };

// Form untuk aktifkan toko (/store/activate) dan ubah toko (/store/settings)
export default function StoreForm({ mode, store }: StoreFormProps) {
  const router = useRouter();
  const { refresh: refreshNavbar } = useNavbarData();

  const [form, setForm] = useState({
    nama_toko: store?.nama_toko ?? "",
    kota: store?.kota === "-" ? "" : store?.kota ?? "",
    alamat: store?.alamat ?? "",
    deskripsi: store?.deskripsi ?? "",
    no_whatsapp: displayWhatsapp(store?.no_whatsapp ?? null),
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess("");

    const optional = (value: string) => value.trim() || undefined;

    try {
      if (mode === "activate") {
        await storeService.activate({
          nama_toko: form.nama_toko.trim(),
          kota: form.kota.trim(),
          alamat: optional(form.alamat),
          deskripsi: optional(form.deskripsi),
          no_whatsapp: optional(form.no_whatsapp),
        });
        await refreshNavbar(); // menu berubah jadi "Toko Saya"
        router.push("/store/products/new?welcome=1");
        return;
      }

      // field opsional yang dikosongkan saat edit dikirim null supaya ikut terhapus
      const clearable = (value: string) => value.trim() || null;
      await storeService.update({
        nama_toko: form.nama_toko.trim(),
        kota: form.kota.trim(),
        alamat: clearable(form.alamat),
        deskripsi: clearable(form.deskripsi),
        no_whatsapp: clearable(form.no_whatsapp),
      });
      await refreshNavbar();
      setSuccess("Data toko berhasil disimpan.");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menyimpan data toko.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <FormAlert variant="error">{error}</FormAlert>}
      {success && <FormAlert variant="success">{success}</FormAlert>}

      <FormField
        label="Nama toko"
        icon={Store}
        name="nama_toko"
        value={form.nama_toko}
        onChange={handleChange}
        required
        minLength={3}
        maxLength={50}
        placeholder="Contoh: Lensa Jaya Rental"
        hint="Tampil di setiap produk dan halaman tokomu."
      />

      <FormField
        label="Kota"
        icon={MapPin}
        name="kota"
        value={form.kota}
        onChange={handleChange}
        required
        minLength={2}
        maxLength={60}
        placeholder="Contoh: Bandung"
        hint="Dipakai sebagai kota default saat menambah produk."
      />

      <FormField
        label="Alamat pengambilan barang"
        name="alamat"
        value={form.alamat}
        onChange={handleChange}
        required={false}
        minLength={form.alamat ? 10 : undefined}
        maxLength={255}
        placeholder="Jalan, nomor, kecamatan"
        hint="Untuk penyewa yang mengambil barang langsung di toko."
      />

      <FormField
        label="Nomor WhatsApp"
        icon={MessageCircle}
        name="no_whatsapp"
        type="tel"
        inputMode="tel"
        value={form.no_whatsapp}
        onChange={handleChange}
        required={false}
        placeholder="0812 3456 7890"
      />

      <TextareaField
        label="Deskripsi toko"
        name="deskripsi"
        value={form.deskripsi}
        onChange={handleChange}
        required={false}
        maxLength={500}
        placeholder="Ceritakan jenis peralatan yang kamu sewakan, jam operasional, dll."
        hint={`${form.deskripsi.length}/500 karakter`}
      />

      <SubmitButton
        loading={isSaving}
        loadingText={mode === "activate" ? "Mengaktifkan..." : "Menyimpan..."}
      >
        {mode === "activate" ? "Aktifkan Toko" : "Simpan Perubahan"}
      </SubmitButton>
    </form>
  );
}
