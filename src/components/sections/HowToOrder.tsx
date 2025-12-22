import { FaCamera } from "react-icons/fa";

export default function HowToOrder() {
    const tutorials = [
        {
            icon: <FaCamera className="text-4xl text-blue-600" />,
            title: "Pilih Kamera",
            description: "Pilih kamera yang sesuai dengan kebutuhan Anda dari katalog kami."
        },
        {
            icon: <FaCamera className="text-4xl text-blue-600" />,
            title: "Pilih Kamera",
            description: "Pilih kamera yang sesuai dengan kebutuhan Anda dari katalog kami."
        },
        {
            icon: <FaCamera className="text-4xl text-blue-600" />,
            title: "Pilih Kamera",
            description: "Pilih kamera yang sesuai dengan kebutuhan Anda dari katalog kami."
        },
        {
            icon: <FaCamera className="text-4xl text-blue-600" />,
            title: "Pilih Kamera",
            description: "Pilih kamera yang sesuai dengan kebutuhan Anda dari katalog kami."
        },

    ]
    return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Bagaimana cara memesan di SobatKamera?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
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