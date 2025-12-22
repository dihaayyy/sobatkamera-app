import Image from "next/image";
import Link from "next/link";

export default function PopularCameras() {
  const cameras = [
    {
      id: 1,
      name: "Canon EOS R5",
      category: "Mirrorless",
      price: "150.000",
      image: "/cameras/canon-r5.jpg",
      rating: 4.9,
      features: ["45MP", "8K Video", "Image Stabilization"],
    },
    {
      id: 2,
      name: "Sony A7 IV",
      category: "Mirrorless",
      price: "120.000",
      image: "/cameras/sony-a7iv.jpg",
      rating: 4.8,
      features: ["33MP", "4K 60p", "Real-time Eye AF"],
    },
    {
      id: 3,
      name: "Nikon D850",
      category: "DSLR",
      price: "100.000",
      image: "/cameras/nikon-d850.jpg",
      rating: 4.7,
      features: ["45.7MP", "4K UHD", "Weather Sealed"],
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-700">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-yellow-500 mb-4">
            Kamera Paling Populer
          </h2>
          <p className="text-xl text-white">
            Pilihan favorit para fotografer profesional
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {cameras.map((camera) => (
            <div
              key={camera.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="relative h-64">
                <Image
                  src={camera.image}
                  alt={camera.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm">
                  {camera.category}
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {camera.name}
                </h3>

                <div className="flex items-center mb-3">
                  <span className="text-yellow-500">★★★★★</span>
                  <span className="text-gray-600 ml-2">({camera.rating})</span>
                </div>

                <div className="mb-4">
                  {camera.features.map((feature, index) => (
                    <span
                      key={index}
                      className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm mr-2 mb-1"
                    >
                      {feature}
                    </span>
                  ))}
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-2xl font-bold text-blue-600">
                      Rp {camera.price}
                    </span>
                    <span className="text-gray-600 text-sm">/hari</span>
                  </div>

                  <Link
                    href={`/camera/${camera.id}`}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Sewa Sekarang
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/catalog"
            className="bg-yellow-500 font-bold text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Lihat Semua Kamera
          </Link>
        </div>
      </div>
    </section>
  );
}
