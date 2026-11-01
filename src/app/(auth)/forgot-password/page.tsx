"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, RefreshCw } from "lucide-react";
import { AuthLayout, TextLink } from "@/components/auth/AuthUI";
import {
  FormAlert,
  FormField,
  PasswordField,
  SubmitButton,
} from "@/components/ui/form-field";
import { authService } from "@/services/auth.service";

const OTP_LENGTH = 6;
const MIN_PASSWORD_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const sendCode = async () => {
    await authService.forgotPassword(email.trim());
    setCountdown(RESEND_COOLDOWN_SECONDS);
  };

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      await sendCode();
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim kode reset");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setIsResending(true);
    setError("");
    setNotice("");
    try {
      await sendCode();
      setNotice("Kode baru sudah dikirim. Kode sebelumnya tidak berlaku lagi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim ulang kode");
    } finally {
      setIsResending(false);
    }
  };

  const passwordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (otp.length !== OTP_LENGTH) {
      setError(`Kode harus ${OTP_LENGTH} digit`);
      return;
    }
    if (password !== confirmPassword) {
      setError("Password tidak cocok");
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword({
        email: email.trim(),
        otp,
        new_password: password,
      });
      router.push("/login?reset=true");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Kode tidak valid atau sudah kedaluwarsa"
      );
      setIsLoading(false);
    }
  };

  if (step === "email") {
    return (
      <AuthLayout
        icon={KeyRound}
        title="Lupa password"
        subtitle="Masukkan email akunmu. Kami kirimkan kode untuk membuat password baru."
        footer={
          <>
            Ingat password? <TextLink href="/login">Kembali masuk</TextLink>
          </>
        }
      >
        {error && <FormAlert variant="error">{error}</FormAlert>}

        <form onSubmit={handleRequest} className="space-y-5">
          <FormField
            label="Email"
            icon={Mail}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            required
            placeholder="nama@email.com"
          />
          <SubmitButton loading={isLoading} loadingText="Mengirim...">
            Kirim kode reset
          </SubmitButton>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={KeyRound}
      title="Buat password baru"
      subtitle={
        <>
          Kalau <span className="font-semibold text-gray-900">{email.trim()}</span> terdaftar,
          kode {OTP_LENGTH} digit sudah dikirim ke email tersebut.
        </>
      }
      footer={
        <>
          Salah email?{" "}
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setOtp("");
              setError("");
              setNotice("");
            }}
            className="font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600"
          >
            Ganti email
          </button>
        </>
      }
    >
      {error && <FormAlert variant="error">{error}</FormAlert>}
      {notice && <FormAlert variant="success">{notice}</FormAlert>}

      <form onSubmit={handleReset} className="space-y-5">
        <div>
          <label htmlFor="otp" className="mb-1.5 block text-sm font-medium text-gray-900">
            Kode reset
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => {
              setOtp(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH));
              if (error) setError("");
            }}
            required
            maxLength={OTP_LENGTH}
            placeholder={"•".repeat(OTP_LENGTH)}
            aria-describedby="otp-hint"
            className="h-14 w-full rounded-xl border border-gray-200 bg-gray-100 text-center font-mono text-2xl tracking-[0.6em] text-gray-900 outline-none transition-colors placeholder:text-gray-300 focus:border-gray-900 focus:bg-white"
          />
          <p id="otp-hint" className="mt-1.5 text-xs text-gray-500">
            Kode berlaku selama 10 menit.
          </p>
        </div>

        <PasswordField
          label="Password baru"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={MIN_PASSWORD_LENGTH}
          placeholder={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
        />

        <PasswordField
          label="Konfirmasi password baru"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          placeholder="Ulangi password baru"
          hint={passwordMismatch ? "Password tidak cocok" : undefined}
        />

        <SubmitButton
          loading={isLoading}
          loadingText="Menyimpan..."
          disabled={otp.length !== OTP_LENGTH || passwordMismatch}
        >
          Simpan password baru
        </SubmitButton>
      </form>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3 text-sm">
        <span className="text-gray-600">Tidak menerima kode?</span>
        <button
          type="button"
          onClick={handleResend}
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

      <p className="mt-4 text-center text-xs text-gray-500">
        Setelah password diganti, kamu akan keluar dari semua perangkat.
      </p>
    </AuthLayout>
  );
}
