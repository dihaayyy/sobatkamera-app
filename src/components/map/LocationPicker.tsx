"use client";

// Komponen ini memakai Leaflet yang butuh `window`, jadi selalu di-import lewat
// next/dynamic dengan { ssr: false } (lihat StoreForm).
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import {
  Circle,
  LayersControl,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import type { Coordinates } from "@/lib/buyer-location";
import { INDONESIA_VIEW, TILE_LAYERS } from "./tiles";

export type MapFocus = Coordinates & { zoom: number };

type LocationPickerProps = {
  value: Coordinates | null;
  onChange: (value: Coordinates) => void;
  // Setiap kali berubah, peta terbang ke titik ini (mis. setelah memilih kota)
  focus: MapFocus | null;
  radiusKm?: number;
};

const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
    <path d="M16 0C7.2 0 0 7 0 15.7 0 27.5 16 40 16 40s16-12.5 16-24.3C32 7 24.8 0 16 0z" fill="#000"/>
    <circle cx="16" cy="15.5" r="6" fill="#fff"/>
  </svg>`,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
});

function FlyToFocus({ focus }: { focus: MapFocus | null }) {
  const map = useMap();
  useEffect(() => {
    if (focus) map.flyTo([focus.lat, focus.lng], focus.zoom, { duration: 0.8 });
  }, [map, focus]);
  return null;
}

function ClickToPlace({ onChange }: { onChange: (value: Coordinates) => void }) {
  useMapEvents({
    click: (event) => onChange({ lat: event.latlng.lat, lng: event.latlng.lng }),
  });
  return null;
}

export default function LocationPicker({ value, onChange, focus, radiusKm }: LocationPickerProps) {
  const initial = focus ?? INDONESIA_VIEW;

  return (
    // `isolate` menahan z-index internal Leaflet (400+) supaya tidak menutupi navbar
    <div className="isolate h-72 overflow-hidden rounded-xl border border-gray-200 sm:h-80">
      <MapContainer
        center={[initial.lat, initial.lng]}
        zoom={initial.zoom}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <LayersControl position="topright">
          {Object.entries(TILE_LAYERS).map(([key, layer], index) => (
            <LayersControl.BaseLayer key={key} name={layer.name} checked={index === 0}>
              <TileLayer url={layer.url} attribution={layer.attribution} maxZoom={layer.maxZoom} />
            </LayersControl.BaseLayer>
          ))}
        </LayersControl>

        <FlyToFocus focus={focus} />
        <ClickToPlace onChange={onChange} />

        {value && (
          <>
            {radiusKm !== undefined && radiusKm > 0 && (
              <Circle
                center={[value.lat, value.lng]}
                radius={radiusKm * 1000}
                pathOptions={{ color: "#000", weight: 1, fillOpacity: 0.06 }}
              />
            )}
            <Marker
              position={[value.lat, value.lng]}
              icon={pinIcon}
              draggable
              eventHandlers={{
                dragend: (event) => {
                  const { lat, lng } = (event.target as L.Marker).getLatLng();
                  onChange({ lat, lng });
                },
              }}
            />
          </>
        )}
      </MapContainer>
    </div>
  );
}
