import { FaCamera, FaMoneyBillWave, FaTruck, FaHeadset } from "react-icons/fa";
import { AiFillSchedule } from "react-icons/ai";

export default function FeaturesSection() {
  const features = [
    {
      icon: <FaCamera className="text-4xl text-blue-600" />,
      title: "Kamera Berkualitas",
      description:
        "Koleksi lengkap kamera profesional dari brand ternama seperti Canon, Nikon, Sony, dan Fujifilm.",
    },
    {
      icon: <AiFillSchedule className="text-4xl text-green-600" />,
      title: "Sewa Cepat dan Mudah",
      description:
        "Proses pemesanan yang cepat dan mudah melalui platform kami yang user-friendly.",
    },
    {
      icon: <FaMoneyBillWave className="text-4xl text-purple-600" />,
      title: "Harga Terjangkau",
      description:
        "Harga sewa kamera yang kompetitif dengan berbagai pilihan paket sesuai kebutuhan Anda.",
    },
    {
      icon: <FaHeadset className="text-4xl text-orange-600" />,
      title: "Layanan Profesional",
      description:
        "Tim customer service siap membantu Anda kapan saja melalui chat, telepon, atau email.",
    },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 py-30">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Mengapa Memilih SobatKamera?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Kami berkomitmen memberikan pengalaman rental kamera terbaik dengan
            layanan profesional
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center"
            >
              <div className="mb-4 flex justify-center">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
