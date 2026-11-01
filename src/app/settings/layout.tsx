import type { ReactNode } from "react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import SettingsTabs from "@/components/settings/SettingsTabs";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-2xl px-4">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Pengaturan Akun</h1>
          <p className="mt-1 mb-6 text-gray-600">Kelola profil dan keamanan akunmu.</p>
          <SettingsTabs />
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
