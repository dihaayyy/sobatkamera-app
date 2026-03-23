import { FaCamera, FaCalendar, FaFileInvoiceDollar } from "react-icons/fa";
import { CiDeliveryTruck } from "react-icons/ci";

export default function HowToOrder() {
    const tutorials = [
        {
            icon: <FaCamera className="text-4xl text-blue-600" />,
            title: "Pilih Kamera",
            description: "Pilih kamera yang sesuai dengan kebutuhan Anda dari katalog kami."
        },
        {
            icon: <FaCalendar className="text-4xl text-yellow-400" />,
            title: "Tentukan Tanggal Sewa",
            description: "Tentukan tanggal sewa atau pembelian kamera pilihan Anda."
        },
        {
            icon: <FaFileInvoiceDollar className="text-4xl text-green-600" />,
            title: "Checkout dan Bayar",
            description: "Lakukan checkout dan pembayaran untuk menyelesaikan pesanan Anda."
        },
        {
            icon: <CiDeliveryTruck className="text-4xl text-orange-600" />,
            title: "Ambil / Kirim Kamera",
            description: "Ambil kamera di lokasi kami atau pilih pengiriman ke alamat Anda."
        },

    ]
    return (
    <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-700">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-yellow-500 mb-4">
            Bagaimana cara memesan di SobatKamera?
          </h2>
          <p className="text-xl text-white max-w-2xl mx-auto">
            Ikuti langkah mudah berikut untuk membeli maupun menyewa kamera impian Anda!
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {tutorials.map((tutorial, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center"
            >
              <div className="mb-4 flex justify-center">{tutorial.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                {tutorial.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {tutorial.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}