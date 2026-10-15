import type { ComponentType, SVGProps } from "react";
import {
  Aperture,
  Backpack,
  BatteryCharging,
  Camera,
  Drone,
  Ellipsis,
  Lightbulb,
  MemoryStick,
  Mic,
  Rotate3d,
  Video,
} from "lucide-react";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

// Lucide belum punya ikon tripod, jadi dibuat manual dengan gaya yang sama.
function TripodIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="8" y="2" width="8" height="5" rx="1" />
      <path d="M12 7v5" />
      <path d="M12 12 5 22" />
      <path d="M12 12v10" />
      <path d="m12 12 7 10" />
    </svg>
  );
}

export type Category = {
  slug: string;
  label: string;
  description: string;
  icon: IconComponent;
};

// PENTING: slug harus sama dengan KATEGORI_PRODUK di backend
// (backend-sobatkamera/src/models/product.model.ts). Ubah keduanya bersamaan.
export const categories: Category[] = [
  { slug: "kamera", label: "Kamera", description: "Mirrorless, DSLR, Compact", icon: Camera },
  { slug: "action-cam", label: "Action Cam", description: "GoPro, Insta360, DJI Osmo", icon: Video },
  { slug: "drone", label: "Drone", description: "DJI Mini, Air, Mavic", icon: Drone },
  { slug: "lensa", label: "Lensa", description: "Fix, Zoom, Tele", icon: Aperture },
  { slug: "tripod", label: "Tripod & Monopod", description: "Tripod, Monopod, Stand", icon: TripodIcon },
  { slug: "gimbal", label: "Gimbal & Stabilizer", description: "Gimbal, Rig, Slider", icon: Rotate3d },
  { slug: "lighting", label: "Lighting & Flash", description: "Speedlite, LED, Softbox", icon: Lightbulb },
  { slug: "audio", label: "Audio", description: "Mic, Clip-on, Recorder", icon: Mic },
  { slug: "baterai", label: "Baterai & Charger", description: "Baterai, Charger, Powerbank", icon: BatteryCharging },
  { slug: "memori", label: "Memori & Storage", description: "SD Card, SSD, Card Reader", icon: MemoryStick },
  { slug: "tas", label: "Tas & Case", description: "Tas, Hardcase, Strap", icon: Backpack },
  { slug: "lainnya", label: "Lainnya", description: "Filter, Studio, Reflektor", icon: Ellipsis },
];

export const categoryHref = (slug: string) => `/catalog?category=${slug}`;

export const getCategory = (slug: string | null | undefined) =>
  categories.find((category) => category.slug === slug);
