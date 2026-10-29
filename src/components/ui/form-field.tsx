"use client";

// Komponen form bersama (dipakai halaman auth, toko, dan produk).
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import {
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  Info,
  LoaderCircle,
  Lock,
  type LucideIcon,
} from "lucide-react";

const boxClass =
  "rounded-xl border border-gray-200 bg-gray-100 transition-colors focus-within:border-gray-900 focus-within:bg-white";
const controlClass =
  "w-full min-w-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400";

type FieldShellProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
};

// Label + kotak input + keterangan, dengan label & keterangan terhubung ke input (aksesibilitas)
function FieldShell({ id, label, hint, required, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-900">
        {label}
        {required === false && (
          <span className="ml-1 font-normal text-gray-400">(opsional)</span>
        )}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-500">
          {hint}
        </p>
      )}
    </div>
  );
}

const useFieldId = (id?: string) => {
  const generatedId = useId();
  return id ?? generatedId;
};

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: LucideIcon;
  hint?: ReactNode;
  trailing?: ReactNode;
  inputClassName?: string;
};

export function FormField({
  label,
  icon: Icon,
  hint,
  trailing,
  inputClassName = "",
  id,
  ...inputProps
}: FormFieldProps) {
  const inputId = useFieldId(id);

  return (
    <FieldShell id={inputId} label={label} hint={hint} required={inputProps.required}>
      <div className={`flex h-11 items-center gap-3 px-4 ${boxClass}`}>
        {Icon && <Icon className="h-5 w-5 shrink-0 text-gray-500" aria-hidden />}
        <input
          id={inputId}
          aria-describedby={hint ? `${inputId}-hint` : undefined}
          className={`${controlClass} ${inputClassName}`}
          {...inputProps}
        />
        {trailing}
      </div>
    </FieldShell>
  );
}

export function PasswordField(props: Omit<FormFieldProps, "type" | "trailing" | "icon">) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField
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

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: ReactNode;
};

export function TextareaField({ label, hint, id, rows = 4, ...props }: TextareaFieldProps) {
  const inputId = useFieldId(id);

  return (
    <FieldShell id={inputId} label={label} hint={hint} required={props.required}>
      <div className={`px-4 py-3 ${boxClass}`}>
        <textarea
          id={inputId}
          rows={rows}
          aria-describedby={hint ? `${inputId}-hint` : undefined}
          className={`${controlClass} resize-y`}
          {...props}
        />
      </div>
    </FieldShell>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: ReactNode;
  options: { value: string; label: string }[];
  placeholder?: string;
};

export function SelectField({
  label,
  hint,
  id,
  options,
  placeholder,
  ...props
}: SelectFieldProps) {
  const inputId = useFieldId(id);

  return (
    <FieldShell id={inputId} label={label} hint={hint} required={props.required}>
      <div className={`flex h-11 items-center px-3 ${boxClass}`}>
        <select
          id={inputId}
          aria-describedby={hint ? `${inputId}-hint` : undefined}
          className={`${controlClass} cursor-pointer`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </FieldShell>
  );
}

const ALERT_STYLES = {
  error: { icon: CircleAlert, className: "border-red-200 bg-red-50 text-red-800" },
  success: { icon: CircleCheck, className: "border-green-200 bg-green-50 text-green-800" },
  info: { icon: Info, className: "border-gray-200 bg-gray-50 text-gray-700" },
};

export function FormAlert({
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
  fullWidth = true,
}: {
  loading: boolean;
  loadingText: string;
  disabled?: boolean;
  children: ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className={`flex h-11 items-center justify-center gap-2 rounded-xl bg-black px-6 font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 ${
        fullWidth ? "w-full" : ""
      }`}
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
