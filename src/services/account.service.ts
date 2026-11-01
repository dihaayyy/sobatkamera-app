import { apiFetch } from "@/lib/api";
import type { User } from "@/services/auth.service";

export type Profile = Pick<
  User,
  "user_id" | "name" | "fullname" | "email" | "role" | "is_verified" | "created_at"
>;

// Akun milik user yang login (/me/profile, /me/password)
export const accountService = {
  profile: (token: string | null) =>
    apiFetch<Profile>("/me/profile", { token, cache: "no-store" }),

  updateProfile: (data: { name: string; fullname: string | null }) =>
    apiFetch<Profile>("/me/profile", { method: "PUT", body: data }),

  // Semua sesi lain dikeluarkan; token baru untuk sesi ini
  changePassword: (data: { current_password: string; new_password: string }) =>
    apiFetch<{ token: string }>("/me/password", { method: "PUT", body: data }),

  logoutAll: () => apiFetch<null>("/auth/logout-all", { method: "POST" }),
};
