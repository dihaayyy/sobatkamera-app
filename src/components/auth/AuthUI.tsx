"use client";

import Link from "next/link";
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  Camera,
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  Info,
  LoaderCircle,
  Lock,
  type LucideIcon,
} from "lucide-react";

// Kerangka halaman auth: ikon + judul di tengah, form di dalam kartu
export function AuthLayout({
  icon: Icon = Camera,
  title,
  subtitle,
  children,
  footer,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 px-4 py-6 sm:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>

      <main className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white">
              <Icon className="h-7 w-7" />
            </span>
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            {subtitle && <div className="mt-2 text-gray-600">{subtitle}</div>}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            {children}

            {footer && (
              <div className="mt-6 border-t border-gray-200 pt-6 text-center text-sm text-gray-600">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: LucideIcon;
  hint?: ReactNode;
  trailing?: ReactNode;
  inputClassName?: string;
};

// Input dengan gaya yang sama seperti search bar di navbar
export function AuthField({
  label,
  icon: Icon,
  hint,
  trailing,
  inputClassName = "",
  id,
  ...inputProps
}: AuthFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-gray-900">
        {label}
      </label>
      <div className="flex h-11 items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 px-4 transition-colors focus-within:border-gray-900 focus-within:bg-white">
        {Icon && <Icon className="h-5 w-5 shrink-0 text-gray-500" aria-hidden />}
        <input
          id={inputId}
          aria-describedby={hint ? hintId : undefined}
          className={`w-full min-w-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 ${inputClassName}`}
          {...inputProps}
        />
        {trailing}
      </div>
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs text-gray-500">
          {hint}
        </p>
      )}
    </div>
  );
}

export function PasswordField(props: Omit<AuthFieldProps, "type" | "trailing" | "icon">) {
  const [visible, setVisible] = useState(false);

  return (
    <AuthField
      {...props}
      icon={Lock}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          className="shrink-0 text-gray-500 hover:text-gray-900"
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      }
    />
  );
}

const ALERT_STYLES = {
  error: { icon: CircleAlert, className: "border-red-200 bg-red-50 text-red-800" },
  success: { icon: CircleCheck, className: "border-green-200 bg-green-50 text-green-800" },
  info: { icon: Info, className: "border-gray-200 bg-gray-50 text-gray-700" },
};

export function AuthAlert({
  variant,
  children,
}: {
  variant: keyof typeof ALERT_STYLES;
  children: ReactNode;
}) {
  const { icon: Icon, className } = ALERT_STYLES[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function SubmitButton({
  loading,
  loadingText,
  disabled,
  children,
}: {
  loading: boolean;
  loadingText: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-black font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? (
        <>
          <LoaderCircle className="h-4 w-4 animate-spin" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

// Fallback <Suspense> untuk halaman yang membaca search params: layout tetap tampil
export function AuthLoading({ title }: { title: string }) {
  return (
    <AuthLayout title={title}>
      <div className="flex items-center gap-3 text-sm text-gray-500">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Memuat...
      </div>
    </AuthLayout>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600"
    >
      {children}
    </Link>
  );
}
