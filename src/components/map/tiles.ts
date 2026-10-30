export const TILE_LAYERS = {
  // Tile resmi OpenStreetMap. Aturannya: atribusi tampil & pemakaian wajar
  // (https://operations.osmfoundation.org/policies/tiles/). CARTO kini wajib API key.
  peta: {
    name: "Peta",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  satelit: {
    name: "Satelit",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
} as const;

// Titik tengah Indonesia, dipakai sebelum ada lokasi yang dipilih
export const INDONESIA_VIEW = { lat: -2.5, lng: 118, zoom: 5 };
