"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CircleCheck,
  LoaderCircle,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthLayout, AuthLoading, TextLink } from "@/components/auth/AuthUI";
import { FormAlert, FormField, SubmitButton } from "@/components/ui/form-field";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyOtp, requestOtp } = useAuth();

  const emailFromParams = searchParams?.get("email") || "";
  const fromUnverifiedLogin = searchParams?.get("reason") === "unverified";

  // Email biasanya dari URL (setelah register). Kalau halaman dibuka langsung, user mengisinya sendiri.
  const [email, setEmail] = useState(emailFromParams);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [countdown, setCountdown] = useState(
    fromUnverifiedLogin ? RESEND_COOLDOWN_SECONDS : 0,
  );

  // Countdown timer for resend button
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Kode dikirim sebagai argumen, karena saat auto-submit state `otp` belum ter-update
  const submitOtp = async (code: string) => {
    if (isLoading) return; // cegah kirim dua kali

    if (!email) {
      setError("Email harus diisi");
      return;
    }

    if (code.length !== OTP_LENGTH) {
      setError(`Kode OTP harus ${OTP_LENGTH} digit`);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await verifyOtp(email, code);
      setIsVerified(true);

      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push("/login?verified=true");
      }, 2000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Kode OTP tidak valid atau sudah expired",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitOtp(otp);
  };

  // Auto-submit begitu digit terakhir diketik atau kode di-paste
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH);
    setOtp(value);
    if (error) setError("");
    if (value.length === OTP_LENGTH && email) void submitOtp(value);
  };

  const handleResendOtp = async () => {
    if (!email) {
      setError("Email tidak boleh kosong");
      return;
    }

    if (countdown > 0) {
      return;
    }

    setIsResending(true);
    setError("");
    setSuccess("");

    try {
      await requestOtp(email);
      setSuccess("Kode OTP baru telah dikirim ke email kamu!");
      setCountdown(RESEND_COOLDOWN_SECONDS);
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim ulang OTP");
    } finally {
      setIsResending(false);
    }
  };

  if (isVerified) {
    return (
      <AuthLayout
        icon={CircleCheck}
        title="Verifikasi berhasil!"
        subtitle="Email kamu sudah terverifikasi. Sebentar lagi kamu diarahkan ke halaman masuk."
      >
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Mengarahkan ke halaman masuk...
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={ShieldCheck}
      title="Verifikasi email"
      subtitle={
        emailFromParams ? (
          <>
            Masukkan {OTP_LENGTH} digit kode yang dikirim ke{" "}
            <span className="font-semibold text-gray-900">
              {emailFromParams}
            </span>
            .
          </>
        ) : (
          `Masukkan email dan ${OTP_LENGTH} digit kode yang dikirim ke email kamu.`
        )
      }
      footer={
        <>
          Salah email? <TextLink href="/register">Daftar ulang</TextLink> atau{" "}
          <TextLink href="/login">kembali masuk</TextLink>
        </>
      }
    >
      {fromUnverifiedLogin && !error && !success && (
        <FormAlert variant="info">
          Akunmu belum diverifikasi. Kode verifikasi baru sudah kami kirim ke
          emailmu.
        </FormAlert>
      )}
      {error && <FormAlert variant="error">{error}</FormAlert>}
      {success && <FormAlert variant="success">{success}</FormAlert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        {!emailFromParams && (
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
        )}

        <div>
          <label
            htmlFor="otp"
            className="mb-1.5 block text-sm font-medium text-gray-900"
          >
            Kode verifikasi
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={otp}
            onChange={handleOtpChange}
            required
            maxLength={OTP_LENGTH}
            placeholder={"•".repeat(OTP_LENGTH)}
            aria-describedby="otp-hint"
            className="h-14 w-full rounded-xl border border-gray-200 bg-gray-100 text-center font-mono text-2xl tracking-[0.6em] text-gray-900 outline-none transition-colors placeholder:text-gray-300 focus:border-gray-900 focus:bg-white"
          />
          <p id="otp-hint" className="mt-1.5 text-xs text-gray-500">
            Kode berlaku selama 10 menit. Verifikasi berjalan otomatis setelah{" "}
            {OTP_LENGTH} digit terisi.
          </p>
        </div>

        <SubmitButton
          loading={isLoading}
          loadingText="Memverifikasi..."
          disabled={otp.length !== OTP_LENGTH}
        >
          Verifikasi
        </SubmitButton>
      </form>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3 text-sm">
        <span className="text-gray-600">Tidak menerima kode?</span>
        <button
          type="button"
          onClick={handleResendOtp}
          disabled={isResending || countdown > 0}
          className="flex items-center gap-1.5 font-semibold text-gray-900 hover:text-gray-600 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          {isResending ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Mengirim...
            </>
          ) : countdown > 0 ? (
            `Kirim ulang (${countdown}s)`
          ) : (
            "Kirim ulang"
          )}
        </button>
      </div>
    </AuthLayout>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<AuthLoading title="Verifikasi email" />}>
      <VerifyOtpForm />
    </Suspense>
  );
}
