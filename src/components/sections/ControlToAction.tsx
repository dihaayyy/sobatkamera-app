import Link from "next/link"

export default function ControlToAction() {
    return (
        <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Siap untuk mengabadikan momen anda?
          </h2>
          <div className="text-center mt-12">
          <Link
            href="/catalog"
            className="bg-yellow-500 text-white font-semibold px-8 py-3 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Sewa Kamera Sekarang!
          </Link>
        </div>
        </div>
      </div>
    </section>
    )
}