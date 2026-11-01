export const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(
    new Date(value)
  );

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

export const formatTime = (value: string) =>
  new Intl.DateTimeFormat("id-ID", { timeStyle: "short" }).format(new Date(value));

export function formatDayLabel(value: string, now = new Date()) {
  const date = new Date(value);
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS);
  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(date);
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

// "5 menit yang lalu", "kemarin", dst.
export function formatRelativeTime(value: string, now = Date.now()) {
  const diffSeconds = Math.round((new Date(value).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSeconds) >= seconds) {
      return rtf.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "baru saja";
}

// Sisa waktu menuju tenggat. `urgent` = kurang dari 24 jam atau sudah lewat.
export function formatDeadline(value: string, now = Date.now()) {
  const diff = new Date(value).getTime() - now;
  if (diff <= 0) return { label: "Lewat tenggat", urgent: true };
  if (diff < DAY_MS) {
    return { label: `Sisa ${Math.max(1, Math.round(diff / HOUR_MS))} jam`, urgent: true };
  }
  return { label: `Sisa ${Math.round(diff / DAY_MS)} hari`, urgent: false };
}
