// Hanya izinkan redirect ke path internal ("/orders"), bukan ke domain lain
// ("https://situs-lain.com" atau "//situs-lain.com"), supaya tidak bisa dipakai untuk phishing.
export function safeRedirectPath(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}

// Link ke halaman login yang kembali ke halaman saat ini setelah berhasil masuk
export function loginHrefForCurrentPage() {
  const current = `${window.location.pathname}${window.location.search}`;
  return `/login?redirect=${encodeURIComponent(current)}`;
}
