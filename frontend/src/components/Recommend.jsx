import { useEffect, useState } from "react";
import axios from "axios";

export default function Recommend() {
  const [days, setDays] = useState([]);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    axios
      .get(`http://localhost:5000/recommend/${userId}`)
      .then(res => setDays(res.data.recommendedDays));
  }, []);

  const dayName = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];

  return (
    <div className="bg-white p-5 rounded-2xl shadow-md">

      <h2 className="text-lg font-bold mb-4">
        💡 Rekomendasi Hari Latihan
      </h2>

      {days.length === 0 ? (
        <p className="text-gray-500 text-center">
          Belum ada rekomendasi
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">

          {days.map(d => (
            <div
              key={d}
              className="bg-blue-100 text-blue-700 font-semibold text-center py-3 rounded-xl hover:bg-blue-200 transition"
            >
              📅 {dayName[d]}
            </div>
          ))}

        </div>
      )}

    </div>
  );
}