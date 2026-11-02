const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const CARTO_KEY = process.env.NEXT_PUBLIC_CARTO_KEY;

const streetLayer = CARTO_KEY
  ? {
      name: "Peta",
      url: `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${encodeURIComponent(CARTO_KEY)}`,
      attribution: `${OSM_ATTRIBUTION} &copy; <a href="https://carto.com/attributions">CARTO</a>`,
      maxZoom: 19,
    }
  : {
      name: "Peta",
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    };

export const TILE_LAYERS = {
  peta: streetLayer,
  satelit: {
    name: "Satelit",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
} as const;

// Titik tengah Indonesia, dipakai sebelum ada lokasi yang dipilih
export const INDONESIA_VIEW = { lat: -2.5, lng: 118, zoom: 5 };
