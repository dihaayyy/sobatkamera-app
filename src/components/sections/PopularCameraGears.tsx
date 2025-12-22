import Image from "next/image";
import Link from "next/link";

export default function PopularCameraGears() {
    const gears = [
        {
            id: 1,
            name: "Canon RF 24-70mm f/2.8L IS USM",
            category: "Lens",
            price: "8.000.000",
            image: "/gear/canon-rf-24-70.jpg",
            rating: 4.9,
            features: ["Versatile Zoom", "Image Stabilization", "Fast Autofocus"],
        },
        {
            id: 2,
            name: "Sony FE 70-200mm f/2.8 GM OSS",
            category: "Lens",
            price: "12.000.000",
            image: "/gear/sony-fe-70-200.jpg",
            rating: 4.8,
            features: ["Telephoto Zoom", "Optical SteadyShot", "High Resolution"],
        },
        {
            id: 3,
            name: "Manfrotto Befree Advanced Tripod",
            category: "Tripod",
            price: "3.000.000",
            image: "/gear/manfrotto-befree.jpg",
            rating: 4.7,
            features: ["Lightweight", "Compact Design", "Sturdy Build"],
        }
    ]
    return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Perlengkapan Kamera Terfavorit
          </h2>
          <p className="text-xl text-gray-600">
            Menyediakan perlengkapan kamera dengan kualitas terbaik!
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {gears.map((gear) => (
            <div
              key={gear.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="relative h-64">
                <Image
                  src={gear.image}
                  alt={gear.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm">
                  {gear.category}
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {gear.name}
                </h3>

                <div className="flex items-center mb-3">
                  <span className="text-yellow-500">★★★★★</span>
                  <span className="text-gray-600 ml-2">({gear.rating})</span>
                </div>

                <div className="mb-4">
                  {gear.features.map((feature, index) => (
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
                      Rp {gear.price}
                    </span>
                    <span className="text-gray-600 text-sm">/hari</span>
                  </div>

                  <Link
                    href={`/gear/${gear.id}`}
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
            className="bg-gray-800 text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Lihat Semua Perlengkapan Kamera
          </Link>
        </div>
      </div>
    </section>
  );
}