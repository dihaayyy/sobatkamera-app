"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { safeRedirectPath } from "@/lib/redirect";
import { ApiError } from "@/services/auth.service";
import {
  AuthLayout,
  AuthLoading,
  TextLink,
} from "@/components/auth/AuthUI";
import {
  FormAlert,
  FormField,
  PasswordField,
  SubmitButton,
} from "@/components/ui/form-field";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Check for verification success message
  const isVerified = searchParams?.get("verified") === "true";
  const isPasswordReset = searchParams?.get("reset") === "true";
  // Halaman tujuan setelah login (dikirim middleware, contoh: /login?redirect=/orders)
  const redirectTo = safeRedirectPath(searchParams?.get("redirect"));

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, router, redirectTo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await login(formData.email, formData.password);
      router.push(redirectTo);
    } catch (err) {
      // Akun belum diverifikasi -> backend mengirim OTP baru, lanjut ke halaman verifikasi
      if (err instanceof ApiError && err.details?.code === "EMAIL_NOT_VERIFIED") {
        router.push(
          `/verify-otp?email=${encodeURIComponent(formData.email)}&reason=unverified`,
        );
        return;
      }
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat login",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Selamat datang kembali"
      subtitle="Masuk untuk menyewa, membeli, atau mengelola tokomu."
      footer={
        <>
          Belum punya akun? <TextLink href="/register">Daftar sekarang</TextLink>
        </>
      }
    >
      {isVerified && (
        <FormAlert variant="success">
          Email berhasil diverifikasi! Silakan masuk dengan akunmu.
        </FormAlert>
      )}

      {isPasswordReset && (
        <FormAlert variant="success">
          Password berhasil diganti! Silakan masuk dengan password baru.
        </FormAlert>
      )}

      {error && <FormAlert variant="error">{error}</FormAlert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Email"
          icon={Mail}
          name="email"
          type="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
          placeholder="nama@email.com"
        />

        <div>
          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Masukkan password"
          />
          <div className="mt-2 text-right">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Lupa password?
            </Link>
          </div>
        </div>

        <SubmitButton loading={isLoading} loadingText="Masuk...">
          Masuk
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Belum verifikasi email?{" "}
        <TextLink href="/request-otp">Minta kode baru</TextLink>
      </p>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading title="Selamat datang kembali" />}>
      <LoginForm />
    </Suspense>
  );
}
