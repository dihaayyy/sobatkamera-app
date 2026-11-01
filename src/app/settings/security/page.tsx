import type { Metadata } from "next";
import SecuritySettings from "@/components/settings/SecuritySettings";

export const metadata: Metadata = { title: "Keamanan Akun - SobatKamera" };

export default function SettingsSecurityPage() {
  return <SecuritySettings />;
}
