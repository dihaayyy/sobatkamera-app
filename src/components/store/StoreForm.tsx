"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, LocateFixed, MessageCircle, Radar, Store } from "lucide-react";
import { useNavbarData } from "@/lib/use-navbar-data";
import { ApiError } from "@/lib/api";
import { requestCurrentPosition, type Coordinates } from "@/lib/buyer-location";
import { geoService, type Wilayah } from "@/services/geo.service";
import { storeService } from "@/services/store.service";
import { hasCompleteLocation, type ApiStore } from "@/types/store";
import type { MapFocus } from "@/components/map/LocationPicker";
import {
  FormAlert,
  FormField,
  SelectField,
  SubmitButton,
  TextareaField,
} from "@/components/ui/form-field";

// Leaflet butuh `window`, jadi peta hanya dirender di browser
const LocationPicker = dynamic(() => import("@/components/map/LocationPicker"), {
  ssr: false,
  loading: () => <div className="h-72 animate-pulse rounded-xl bg-gray-100 sm:h-80" />,
});

const DEFAULT_RADIUS_KM = 25;
const MAX_RADIUS_KM = 100;

// formnya 628123... -> 08123... supaya mudah dibaca saat diedit
const displayWhatsapp = (value: string | null) =>
  value?.startsWith("62") ? `0${value.slice(2)}` : value ?? "";

const storeCoordinates = (store?: ApiStore): Coordinates | null =>
  store?.latitude != null && store.longitude != null
    ? { lat: store.latitude, lng: store.longitude }
    : null;

type StoreFormProps =
  | { mode: "activate"; store?: undefined }
  | { mode: "edit"; store: ApiStore };

// Form untuk aktifkan toko (/store/activate) dan ubah toko (/store/settings)
export default function StoreForm({ mode, store }: StoreFormProps) {
  const router = useRouter();
  const { refresh: refreshNavbar } = useNavbarData();

  const [form, setForm] = useState({
    nama_toko: store?.nama_toko ?? "",
    provinsi: store?.provinsi ?? "",
    // Kota toko lama (teks bebas, tanpa provinsi) tidak cocok dengan daftar resmi, jadi dipilih ulang
    kota: store?.provinsi ? store.kota : "",
    radius_sewa_km: String(store?.radius_sewa_km ?? DEFAULT_RADIUS_KM),
    alamat: store?.alamat ?? "",
    kode_pos: store?.kode_pos ?? "",
    deskripsi: store?.deskripsi ?? "",
    no_whatsapp: displayWhatsapp(store?.no_whatsapp ?? null),
  });
  const [location, setLocation] = useState<Coordinates | null>(storeCoordinates(store));
  const [mapFocus, setMapFocus] = useState<MapFocus | null>(() => {
    const coords = storeCoordinates(store);
    return coords ? { ...coords, zoom: 15 } : null;
  });
  const [wilayah, setWilayah] = useState<Wilayah | null>(null);
  const [addressSuggestion, setAddressSuggestion] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNote, setLocationNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  // Hanya jawaban reverse geocoding terakhir yang dipakai (pin bisa digeser berkali-kali)
  const latestLookup = useRef(0);

  useEffect(() => {
    geoService
      .wilayah()
      .then(setWilayah)
      .catch(() => setError("Daftar provinsi gagal dimuat. Muat ulang halaman."));
  }, []);

  const kotaOptions = wilayah?.find((item) => item.provinsi === form.provinsi)?.kota ?? [];
  const radiusKm = Number(form.radius_sewa_km) || 0;

  const clearMessages = () => {
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    clearMessages();
  };

  // Pin dipindah (klik peta, geser pin, atau "lokasi saya"): sarankan alamat dari titik itu
  const placePin = async (coords: Coordinates) => {
    setLocation(coords);
    setLocationNote("");
    clearMessages();

    const lookupId = ++latestLookup.current;
    try {
      const place = await geoService.reverse(coords.lat, coords.lng);
      if (lookupId !== latestLookup.current) return;
      setAddressSuggestion(place?.alamat ?? null);
    } catch {
      // Saran alamat hanya bantuan; kalau gagal, penjual tetap bisa mengetik sendiri
    }
  };

  const handleProvinsiChange = (provinsi: string) => {
    setForm({ ...form, provinsi, kota: "" });
    clearMessages();
  };

  // Kota dipilih: arahkan peta ke kota itu, dan taruh pin awal kalau belum ada
  const handleKotaChange = async (kota: string) => {
    setForm({ ...form, kota });
    clearMessages();
    if (!kota) return;

    try {
      const place = await geoService.search(`${kota}, ${form.provinsi}`);
      if (!place) {
        setLocationNote("Kota tidak ditemukan di peta. Klik peta untuk menandai lokasi tokomu.");
        return;
      }
      setMapFocus({ lat: place.lat, lng: place.lng, zoom: 13 });
      if (!location) {
        setLocation({ lat: place.lat, lng: place.lng });
        setLocationNote("Pin diletakkan di pusat kota. Geser pin ke lokasi tokomu.");
      }
    } catch {
      setLocationNote("Peta tidak bisa diarahkan otomatis. Klik peta untuk menandai lokasi tokomu.");
    }
  };

  const handleUseMyLocation = async () => {
    setIsLocating(true);
    setLocationNote("");
    try {
      const coords = await requestCurrentPosition();
      setMapFocus({ ...coords, zoom: 17 });
      await placePin(coords);
    } catch (err) {
      setLocationNote(err instanceof Error ? err.message : "Lokasi tidak bisa dideteksi.");
    } finally {
      setIsLocating(false);
    }
  };

  const validate = () => {
    if (!form.provinsi || !form.kota) return "Pilih provinsi dan kota/kabupaten tokomu.";
    if (!location) return "Tandai lokasi tokomu di peta.";
    if (!Number.isInteger(radiusKm) || radiusKm < 1 || radiusKm > MAX_RADIUS_KM) {
      return `Jangkauan sewa harus 1–${MAX_RADIUS_KM} km.`;
    }
    return null;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validate();
    if (problem || !location) {
      setError(problem ?? "Tandai lokasi tokomu di peta.");
      return;
    }

    setIsSaving(true);
    setError("");
    setSuccess("");

    const optional = (value: string) => value.trim() || undefined;
    const locationFields = {
      provinsi: form.provinsi,
      kota: form.kota,
      latitude: location.lat,
      longitude: location.lng,
      radius_sewa_km: radiusKm,
    };

    try {
      if (mode === "activate") {
        await storeService.activate({
          nama_toko: form.nama_toko.trim(),
          ...locationFields,
          alamat: optional(form.alamat),
          kode_pos: optional(form.kode_pos),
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
        ...locationFields,
        alamat: clearable(form.alamat),
        kode_pos: clearable(form.kode_pos),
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
      {mode === "edit" && !hasCompleteLocation(store) && (
        <FormAlert variant="info">
          Lengkapi lokasi toko: pilih provinsi dan kota, lalu tandai titik tokomu di peta.
          Tanpa lokasi, pembeli di sekitarmu tidak bisa menemukan produk sewaanmu.
        </FormAlert>
      )}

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

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Provinsi"
          name="provinsi"
          value={form.provinsi}
          onChange={(event) => handleProvinsiChange(event.target.value)}
          required
          disabled={!wilayah}
          placeholder={wilayah ? "Pilih provinsi" : "Memuat..."}
          options={(wilayah ?? []).map(({ provinsi }) => ({ value: provinsi, label: provinsi }))}
        />
        <SelectField
          label="Kota/kabupaten"
          name="kota"
          value={form.kota}
          onChange={(event) => handleKotaChange(event.target.value)}
          required
          disabled={!form.provinsi}
          placeholder={form.provinsi ? "Pilih kota/kabupaten" : "Pilih provinsi dulu"}
          options={kotaOptions.map((kota) => ({ value: kota, label: kota }))}
        />
      </div>

      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-gray-900">Titik lokasi toko</span>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-900 hover:border-gray-900 disabled:opacity-60"
          >
            {isLocating ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LocateFixed className="h-3.5 w-3.5" />
            )}
            Gunakan lokasi saya
          </button>
        </div>
        <LocationPicker
          value={location}
          onChange={placePin}
          focus={mapFocus}
          radiusKm={radiusKm}
        />
        <p className="mt-1.5 text-xs text-gray-500">
          {locationNote ||
            "Klik peta atau geser pin ke lokasi tokomu. Lingkaran menunjukkan jangkauan sewa."}
        </p>
      </div>

      <FormField
        label="Jangkauan sewa (km)"
        icon={Radar}
        name="radius_sewa_km"
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_RADIUS_KM}
        step={1}
        value={form.radius_sewa_km}
        onChange={handleChange}
        required
        hint="Pembeli yang lebih jauh dari ini tidak bisa menyewa, tapi tetap bisa membeli."
      />

      <div>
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
        {addressSuggestion && addressSuggestion !== form.alamat && (
          <div className="mt-2 flex items-start justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700">
            <span>
              <span className="font-medium text-gray-900">Dari peta:</span> {addressSuggestion}
            </span>
            <button
              type="button"
              onClick={() => {
                setForm({ ...form, alamat: addressSuggestion });
                setAddressSuggestion(null);
              }}
              className="shrink-0 font-medium text-gray-900 underline underline-offset-2"
            >
              Pakai
            </button>
          </div>
        )}
      </div>

      <FormField
        label="Kode pos toko"
        name="kode_pos"
        inputMode="numeric"
        value={form.kode_pos}
        onChange={handleChange}
        required={false}
        pattern="\d{5}"
        maxLength={5}
        placeholder="40135"
        hint="Asal pengiriman saat pembeli memilih kirim via kurir (dipakai bersama titik di peta)."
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
