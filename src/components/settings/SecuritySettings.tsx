"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { LoaderCircle, LogOut } from "lucide-react";
import { FormAlert, PasswordField, SubmitButton } from "@/components/ui/form-field";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api";
import { accountService } from "@/services/account.service";

const MIN_PASSWORD_LENGTH = 6;

function ChangePasswordForm() {
  const { updateSession } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const mismatch = confirm.length > 0 && next !== confirm;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (next !== confirm) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    setIsSaving(true);
    try {
      const { token } = await accountService.changePassword({
        current_password: current,
        new_password: next,
      });
      updateSession({ token });
      setCurrent("");
      setNext("");
      setConfirm("");
      setSuccess("Password berhasil diganti. Perangkat lain sudah dikeluarkan.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal mengganti password.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="font-semibold text-gray-900">Ganti password</h2>
      <p className="mt-1 mb-5 text-sm text-gray-600">
        Setelah diganti, semua perangkat lain yang sedang masuk akan dikeluarkan.
      </p>

      {error && <FormAlert variant="error">{error}</FormAlert>}
      {success && <FormAlert variant="success">{success}</FormAlert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <PasswordField
          label="Password saat ini"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
        />
        <PasswordField
          label="Password baru"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          required
          minLength={MIN_PASSWORD_LENGTH}
          placeholder={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
        />
        <PasswordField
          label="Konfirmasi password baru"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          hint={mismatch ? "Password tidak cocok" : undefined}
        />
        <div className="flex flex-wrap items-center gap-4">
          <SubmitButton
            loading={isSaving}
            loadingText="Menyimpan..."
            disabled={mismatch}
            fullWidth={false}
          >
            Ganti password
          </SubmitButton>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Lupa password saat ini?
          </Link>
        </div>
      </form>
    </section>
  );
}

function LogoutAllDevices() {
  const { logout } = useAuth();
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState("");

  const handleClick = async () => {
    if (!window.confirm("Keluar dari semua perangkat, termasuk perangkat ini?")) return;
    setIsRunning(true);
    setError("");
    try {
      await accountService.logoutAll();
      await logout(); // bersihkan sesi di browser ini lalu ke halaman masuk
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal keluar dari semua perangkat.");
      setIsRunning(false);
    }
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="font-semibold text-gray-900">Sesi login</h2>
      <p className="mt-1 text-sm text-gray-600">
        Lupa keluar di perangkat lain atau curiga akunmu dipakai orang lain? Keluarkan semua
        sesi sekaligus.
      </p>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <button
        type="button"
        onClick={handleClick}
        disabled={isRunning}
        className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-red-300 px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        {isRunning ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
        Keluar dari semua perangkat
      </button>
    </section>
  );
}

export default function SecuritySettings() {
  return (
    <div className="space-y-4">
      <ChangePasswordForm />
      <LogoutAllDevices />
    </div>
  );
}
