"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  AuthAlert,
  AuthField,
  AuthLayout,
  PasswordField,
  SubmitButton,
  TextLink,
} from "@/components/auth/AuthUI";

const MIN_PASSWORD_LENGTH = 6;

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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

    // Client-side validation
    if (formData.password !== formData.confirmPassword) {
      setError("Password tidak cocok");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password minimal ${MIN_PASSWORD_LENGTH} karakter`);
      setIsLoading(false);
      return;
    }

    try {
      await register(formData.name, formData.email, formData.password);

      // Redirect to OTP verification with email parameter
      router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat mendaftar");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordMismatch =
    formData.confirmPassword.length > 0 &&
    formData.password !== formData.confirmPassword;

  return (
    <AuthLayout
      title="Buat akun baru"
      subtitle="Daftar gratis untuk mulai menyewa, membeli, atau menyewakan peralatanmu."
      footer={
        <>
          Sudah punya akun? <TextLink href="/login">Masuk di sini</TextLink>
        </>
      }
    >
      {error && <AuthAlert variant="error">{error}</AuthAlert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          label="Nama"
          icon={User}
          name="name"
          type="text"
          autoComplete="name"
          value={formData.name}
          onChange={handleChange}
          required
          placeholder="Nama atau nama tokomu"
          hint="Nama ini tampil di navbar dan di produk yang kamu sewakan."
        />

        <AuthField
          label="Email"
          icon={Mail}
          name="email"
          type="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
          placeholder="nama@email.com"
          hint="Kode verifikasi akan dikirim ke email ini."
        />

        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={MIN_PASSWORD_LENGTH}
          placeholder={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
        />

        <PasswordField
          label="Konfirmasi password"
          name="confirmPassword"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
          placeholder="Ulangi password"
          hint={
            passwordMismatch ? (
              <span className="text-red-600">Password belum sama.</span>
            ) : undefined
          }
        />

        <SubmitButton loading={isLoading} loadingText="Mendaftar...">
          Daftar Sekarang
        </SubmitButton>
      </form>

      <p className="mt-4 text-center text-xs text-gray-500">
        Dengan mendaftar, kamu menyetujui Syarat & Ketentuan serta Kebijakan
        Privasi SobatKamera.
      </p>
    </AuthLayout>
  );
}
