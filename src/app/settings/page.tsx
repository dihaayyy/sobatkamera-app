import type { Metadata } from "next";
import ProfileForm from "@/components/settings/ProfileForm";
import { ErrorState } from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { accountService, type Profile } from "@/services/account.service";

export const metadata: Metadata = { title: "Pengaturan Akun - SobatKamera" };

export default async function SettingsProfilePage() {
  let profile: Profile | null = null;
  let errorMessage: string | null = null;
  try {
    profile = await accountService.profile(await getServerToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, "/settings");
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat profil.";
  }

  return errorMessage || !profile ? (
    <ErrorState message={errorMessage ?? "Gagal memuat profil."} />
  ) : (
    <ProfileForm profile={profile} />
  );
}
