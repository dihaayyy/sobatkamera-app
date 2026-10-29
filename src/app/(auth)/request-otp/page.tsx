"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, Send } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  AuthLayout,
  TextLink,
} from "@/components/auth/AuthUI";
import {
  FormAlert,
  FormField,
  SubmitButton,
} from "@/components/ui/form-field";

export default function RequestOtpPage() {
  const { requestOtp } = useAuth();

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      await requestOtp(email);
      setMessage("Kode OTP baru telah dikirim ke email kamu!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim OTP");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={Send}
      title="Minta kode verifikasi"
      subtitle="Masukkan email yang kamu pakai saat mendaftar. Kami akan mengirim kode verifikasi baru."
      footer={
        <>
          Sudah terverifikasi? <TextLink href="/login">Masuk di sini</TextLink>
        </>
      }
    >
      {message && <FormAlert variant="success">{message}</FormAlert>}
      {error && <FormAlert variant="error">{error}</FormAlert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="nama@email.com"
        />

        <SubmitButton loading={isLoading} loadingText="Mengirim...">
          {message ? "Kirim Ulang Kode" : "Kirim Kode"}
        </SubmitButton>
      </form>

      {message && (
        <Link
          href={`/verify-otp?email=${encodeURIComponent(email)}`}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-gray-900 font-medium text-gray-900 transition-colors hover:bg-gray-100"
        >
          Masukkan kode
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </AuthLayout>
  );
}
