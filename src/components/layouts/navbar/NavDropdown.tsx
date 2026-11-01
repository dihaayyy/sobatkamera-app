"use client";

import Image from "next/image";
import Link from "next/link";
import { Camera } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

// Badge angka merah di pojok ikon. Disembunyikan kalau 0, maksimal "99+".
// Titik merah kecil di pojok ikon (navbar penjual)
export function DotBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white" />
  );
}

export function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="pointer-events-none absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

type NavDropdownProps = {
  label: string; // untuk screen reader
  trigger: ReactNode;
  badge?: number;
  // "count" = angka merah (maks 99+)
  badgeVariant?: "count" | "dot";
  children: ReactNode;
  triggerClassName?: string;
  panelClassName?: string;
};

const HOVER_CLOSE_DELAY = 150;

// Dropdown navbar: terbuka saat di-hover (mouse) atau diklik (sentuh/keyboard).
// Tertutup saat klik di luar, tekan Esc, atau memilih link di dalamnya.
export default function NavDropdown({
  label,
  trigger,
  badge = 0,
  badgeVariant = "count",
  children,
  triggerClassName = "relative flex h-10 w-10 items-center justify-center rounded-lg text-gray-900 transition-colors hover:bg-gray-100",
  panelClassName = "md:w-[380px]",
}: NavDropdownProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelId = useId();
  const open = hovered || pinned;

  const close = useCallback(() => {
    setHovered(false);
    setPinned(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, close]);

  useEffect(
    () => () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    },
    []
  );

  // Hover hanya untuk mouse, supaya di layar sentuh tidak bentrok dengan klik
  const handlePointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setHovered(true);
  };

  const handlePointerLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    leaveTimer.current = setTimeout(() => setHovered(false), HOVER_CLOSE_DELAY);
  };

  // Tutup dropdown begitu salah satu link di dalamnya diklik
  const handlePanelClick = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest("a")) close();
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? close() : setPinned(true))}
        className={triggerClassName}
      >
        {trigger}
        {badgeVariant === "dot" ? <DotBadge show={badge > 0} /> : <CountBadge count={badge} />}
      </button>

      <div
        id={panelId}
        onClick={handlePanelClick}
        className={`fixed inset-x-2 top-16 z-50 transition duration-150 md:absolute md:inset-x-auto md:right-0 md:top-full md:pt-2 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-1 opacity-0"
        }`}
      >
        <div
          className={`overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 shadow-xl ${panelClassName}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

// Judul dropdown + link "Lihat semua"
export function MenuHeader({
  title,
  href,
  linkLabel = "Lihat semua",
}: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
      <p className="font-semibold">{title}</p>
      {href && (
        <Link href={href} className="text-sm font-medium text-gray-600 hover:text-gray-900">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

type Tab<T extends string> = {
  value: T;
  label: string;
  count?: number;
  countTone?: "red" | "gray";
};

export function MenuTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Tab<T>[];
  active: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="tablist" className="flex border-b border-gray-200">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active === tab.value}
          onClick={() => onChange(tab.value)}
          className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 text-sm transition-colors ${
            active === tab.value
              ? "border-black font-semibold text-gray-900"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          {tab.label}
          {!!tab.count && (
            <span
              className={`rounded-full px-1.5 text-[10px] font-bold leading-4 ${
                tab.countTone === "gray" ? "bg-gray-200 text-gray-700" : "bg-red-600 text-white"
              }`}
            >
              {tab.count > 99 ? "99+" : tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function MenuEmpty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-10 text-center text-sm text-gray-500">{children}</p>;
}

export function MenuThumb({ image, alt }: { image?: string; alt: string }) {
  return (
    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-gray-400">
      {image ? (
        <Image src={image} alt={alt} fill sizes="48px" className="object-cover" />
      ) : (
        <Camera className="h-5 w-5" />
      )}
    </span>
  );
}
