import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import { NavbarDataProvider } from "@/contexts/NavbarDataContext";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SobatKamera - Rental Kamera Profesional",
  description:
    "Platform rental kamera terpercaya untuk kebutuhan fotografi dan videografi Anda",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
      >
        <AuthProvider>
          <Toaster
            position="top-center"
            richColors
            duration={2000}
            toastOptions={{
              style: {
                borderRadius: "12px",
              },
            }}
          />
          <NavbarDataProvider>{children}</NavbarDataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
