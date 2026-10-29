"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { sellerService } from "@/services/seller.service";
import type { ComplaintStatus } from "@/types/seller";
import {
  FormAlert,
  SelectField,
  SubmitButton,
  TextareaField,
} from "@/components/ui/form-field";

const STATUS_OPTIONS: { value: ComplaintStatus; label: string }[] = [
  { value: "menunggu", label: "Menunggu" },
  { value: "diproses", label: "Sedang diproses" },
  { value: "selesai", label: "Selesai" },
];

// Form tanggapan penjual untuk satu komplain
export default function ComplaintResponder({
  complaintId,
  status,
  response,
}: {
  complaintId: string;
  status: ComplaintStatus;
  response: string | null;
}) {
  const router = useRouter();
  // Komplain baru biasanya langsung ditanggapi sambil diproses
  const [nextStatus, setNextStatus] = useState<ComplaintStatus>(
    status === "menunggu" ? "diproses" : status
  );
  const [text, setText] = useState(response ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setSaved(false);
    try {
      await sellerService.respondComplaint(complaintId, nextStatus, text.trim() || undefined);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Tanggapan gagal dikirim.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4 border-t border-gray-100 pt-4">
      {error && <FormAlert variant="error">{error}</FormAlert>}
      {saved && <FormAlert variant="success">Tanggapan tersimpan dan pembeli sudah diberi tahu.</FormAlert>}

      <TextareaField
        label="Tanggapan untuk pembeli"
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={3}
        maxLength={2000}
        required={false}
        placeholder="Jelaskan solusi yang kamu tawarkan, misalnya penggantian barang atau pengembalian dana."
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-56">
          <SelectField
            label="Status komplain"
            value={nextStatus}
            onChange={(event) => setNextStatus(event.target.value as ComplaintStatus)}
            options={STATUS_OPTIONS}
          />
        </div>
        <SubmitButton loading={isSaving} loadingText="Mengirim..." fullWidth={false}>
          Kirim Tanggapan
        </SubmitButton>
      </div>
    </form>
  );
}
