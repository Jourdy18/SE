import { useEffect, useState } from "react";
import axios from "axios";

export default function Schedule() {
  const [schedule, setSchedule] = useState([]);
  const userId = localStorage.getItem("userId");

  const dayName = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    axios.get(`http://localhost:5000/schedule/${userId}`)
      .then(res => setSchedule(res.data));
  }, []);

  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h2 className="font-bold mb-3 text-lg">Jadwal Latihan</h2>

      {schedule.length === 0 ? (
        <p className="text-gray-500 text-center">Belum ada jadwal</p>
      ) : (
        <div className="space-y-3">
          {schedule.map((item, i) => (
            <div
              key={i}
              className={`p-4 rounded-xl shadow-sm border transition ${
                item.date < today
                  ? "bg-gray-100 text-gray-500"
                  : "bg-red-100 border-red-300"
              }`}
            >
              <p className="font-semibold text-lg">
                {dayName[item.day]}
              </p>

              <p className="text-sm">
                {new Date(item.date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                })}
              </p>

              <p className="mt-1">⏰ {item.time}</p>
              <p>🏋️ {item.workout}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}