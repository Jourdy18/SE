import Navbar from "../components/Navbar";
import Booking from "../pages/Booking";
import Recommend from "../components/Recommend";
import Stats from "../components/Stats";
import Schedule from "../components/Schedule";

export default function Dashboard() {
  return (
    <div className="bg-gray-100 min-h-screen">

      {/* NAVBAR */}
      <div className="p-6">
        <Navbar />
      </div>

      {/* CONTENT */}
      <div className="px-6 pb-6">

        {/* STATS */}
        <div className="mb-6">
          <Stats />
        </div>

        {/* LAYOUT */}
        <div className="grid md:grid-cols-3 gap-6">

          {/* 🔵 KIRI */}
          <div className="md:col-span-2">
            <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition">
              <Booking />
            </div>
          </div>

          {/* 🟣 KANAN */}
          <div className="space-y-6">

            <div className="bg-white p-5 rounded-2xl shadow-md hover:shadow-lg transition">
              <Recommend />
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-md hover:shadow-lg transition">
              <Schedule />
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}