"use client";

import { useState, type FormEvent } from "react";
import { Mail, UserRound } from "lucide-react";
import { Avatar } from "@/components/layouts/navbar/AccountMenu";
import { FormAlert, FormField, SubmitButton } from "@/components/ui/form-field";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { accountService, type Profile } from "@/services/account.service";

const MIN_NAME_LENGTH = 3;

export default function ProfileForm({ profile }: { profile: Profile }) {
  const { user, updateSession } = useAuth();
  const [name, setName] = useState(profile.name);
  const [fullname, setFullname] = useState(profile.fullname ?? "");
  const [saved, setSaved] = useState({ name: profile.name, fullname: profile.fullname ?? "" });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const changed = name.trim() !== saved.name || fullname.trim() !== saved.fullname;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < MIN_NAME_LENGTH) {
      setError(`Nama minimal ${MIN_NAME_LENGTH} karakter.`);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await accountService.updateProfile({
        name: name.trim(),
        fullname: fullname.trim() || null,
      });
      const next = { name: updated.name, fullname: updated.fullname ?? "" };
      setSaved(next);
      setName(next.name);
      setFullname(next.fullname);
      // Nama di navbar ikut berubah tanpa login ulang
      updateSession({ user: { name: updated.name, fullname: updated.fullname ?? undefined } });
      setSuccess("Profil berhasil disimpan.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menyimpan profil.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="mb-6 flex items-center gap-4">
        <Avatar user={user} size={56} />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-gray-900">{saved.name}</p>
          <p className="text-sm text-gray-500">
            Bergabung sejak {formatDate(profile.created_at)}
          </p>
        </div>
      </div>

      {error && <FormAlert variant="error">{error}</FormAlert>}
      {success && <FormAlert variant="success">{success}</FormAlert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Nama tampilan"
          icon={UserRound}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={MIN_NAME_LENGTH}
          maxLength={50}
          hint="Ditampilkan di navbar, ulasan, dan chat."
        />
        <FormField
          label="Nama lengkap"
          icon={UserRound}
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
          maxLength={100}
          placeholder="Opsional"
          hint="Dipakai toko untuk mencocokkan pesanan saat serah terima barang."
        />
        <FormField
          label="Email"
          icon={Mail}
          type="email"
          value={profile.email}
          disabled
          hint="Email tidak bisa diubah."
        />

        <SubmitButton
          loading={isSaving}
          loadingText="Menyimpan..."
          disabled={!changed}
          fullWidth={false}
        >
          Simpan perubahan
        </SubmitButton>
      </form>
    </div>
  );
}
