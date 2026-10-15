import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Kolom `gambar` produk berisi URL bebas, jadi semua host diizinkan.
    // Setelah upload gambar punya storage sendiri, persempit ke host itu saja.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
};

export default nextConfig;
