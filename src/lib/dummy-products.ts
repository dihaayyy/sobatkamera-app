// Data dummy sementara, nanti diganti dengan data dari backend (tabel Product).
export type DummyProduct = {
  id: string;
  name: string;
  category: string;
  image?: string;
  owner: string;
  city: string;
  rating: number;
  reviewCount: number;
  rentPricePerDay?: number;
  sellPrice?: number;
};

export const popularCameras: DummyProduct[] = [
  { id: "cam-1", name: "Canon EOS R5", category: "Mirrorless", owner: "Lensa Jaya", city: "Jakarta", rating: 4.9, reviewCount: 128, rentPricePerDay: 350000, sellPrice: 52000000 },
  { id: "cam-2", name: "Sony A7 IV", category: "Mirrorless", owner: "Foto Kita", city: "Bandung", rating: 4.8, reviewCount: 96, rentPricePerDay: 300000 },
  { id: "cam-3", name: "Nikon D850", category: "DSLR", owner: "Rental Cahaya", city: "Yogyakarta", rating: 4.7, reviewCount: 74, rentPricePerDay: 250000, sellPrice: 28500000 },
  { id: "cam-4", name: "Fujifilm X-T5", category: "Mirrorless", owner: "Kamera Kampus", city: "Malang", rating: 4.8, reviewCount: 61, rentPricePerDay: 220000 },
  { id: "cam-5", name: "Canon EOS 90D", category: "DSLR", owner: "Lensa Jaya", city: "Jakarta", rating: 4.6, reviewCount: 88, rentPricePerDay: 150000, sellPrice: 15000000 },
  { id: "cam-6", name: "Sony ZV-E10", category: "Mirrorless", owner: "Vlog Studio", city: "Surabaya", rating: 4.7, reviewCount: 143, rentPricePerDay: 120000 },
  { id: "cam-7", name: "Nikon Z6 II", category: "Mirrorless", owner: "Foto Kita", city: "Bandung", rating: 4.7, reviewCount: 52, sellPrice: 21000000 },
  { id: "cam-8", name: "Panasonic Lumix GH6", category: "Mirrorless", owner: "Sinema Rent", city: "Semarang", rating: 4.8, reviewCount: 39, rentPricePerDay: 280000 },
];

export const popularGears: DummyProduct[] = [
  { id: "gear-1", name: "Canon RF 24-70mm f/2.8L IS USM", category: "Lensa", owner: "Lensa Jaya", city: "Jakarta", rating: 4.9, reviewCount: 84, rentPricePerDay: 200000, sellPrice: 32000000 },
  { id: "gear-2", name: "Sony FE 70-200mm f/2.8 GM OSS", category: "Lensa", owner: "Foto Kita", city: "Bandung", rating: 4.8, reviewCount: 57, rentPricePerDay: 250000 },
  { id: "gear-3", name: "Sigma 35mm f/1.4 DG HSM Art", category: "Lensa", owner: "Kamera Kampus", city: "Malang", rating: 4.7, reviewCount: 66, rentPricePerDay: 90000, sellPrice: 9500000 },
  { id: "gear-4", name: "Manfrotto Befree Advanced", category: "Tripod", owner: "Rental Cahaya", city: "Yogyakarta", rating: 4.7, reviewCount: 102, rentPricePerDay: 50000 },
  { id: "gear-5", name: "DJI RS 3 Gimbal", category: "Stabilizer", owner: "Sinema Rent", city: "Semarang", rating: 4.8, reviewCount: 71, rentPricePerDay: 150000, sellPrice: 7800000 },
  { id: "gear-6", name: "Godox AD200 Pro", category: "Lighting", owner: "Vlog Studio", city: "Surabaya", rating: 4.6, reviewCount: 48, rentPricePerDay: 100000 },
  { id: "gear-7", name: "Rode VideoMic NTG", category: "Audio", owner: "Vlog Studio", city: "Surabaya", rating: 4.7, reviewCount: 35, rentPricePerDay: 75000 },
];

export const popularOthers: DummyProduct[] = [
  { id: "oth-1", name: "SanDisk Extreme Pro 128GB", category: "Memori", owner: "Lensa Jaya", city: "Jakarta", rating: 4.8, reviewCount: 210, rentPricePerDay: 20000, sellPrice: 450000 },
  { id: "oth-2", name: "Baterai Canon LP-E6NH", category: "Baterai", owner: "Foto Kita", city: "Bandung", rating: 4.6, reviewCount: 92, rentPricePerDay: 25000, sellPrice: 1200000 },
  { id: "oth-3", name: "Tas Lowepro ProTactic 350", category: "Tas", owner: "Rental Cahaya", city: "Yogyakarta", rating: 4.7, reviewCount: 44, rentPricePerDay: 40000 },
  { id: "oth-4", name: "Filter ND Variable 77mm", category: "Filter", owner: "Kamera Kampus", city: "Malang", rating: 4.5, reviewCount: 38, rentPricePerDay: 30000, sellPrice: 850000 },
  { id: "oth-5", name: "Softbox 60x90cm + Stand", category: "Studio", owner: "Sinema Rent", city: "Semarang", rating: 4.6, reviewCount: 27, rentPricePerDay: 60000 },
  { id: "oth-6", name: "Reflektor 5 in 1 110cm", category: "Studio", owner: "Vlog Studio", city: "Surabaya", rating: 4.5, reviewCount: 53, rentPricePerDay: 25000, sellPrice: 350000 },
];
