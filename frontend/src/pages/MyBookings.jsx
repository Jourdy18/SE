import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function MyBookings() {
  const [upcoming, setUpcoming] = useState([]);
  const [past, setPast] = useState([]);

  const [editId, setEditId] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const timeSlots = [
    "07:00 - 08:00",
    "08:00 - 09:00",
    "09:00 - 10:00",
    "10:00 - 11:00",
    "11:00 - 12:00",
    "13:00 - 14:00",
    "14:00 - 15:00",
    "15:00 - 16:00",
    "16:00 - 17:00",
    "17:00 - 18:00",
    "18:00 - 19:00",
    "19:00 - 20:00",
    "20:00 - 21:00"
  ];

  // ================= FETCH =================
  const fetchData = () => {
    axios
      .get(`http://localhost:5000/my-bookings/${userId}`)
      .then(res => {
        setUpcoming(res.data.upcoming || []);
        setPast(res.data.past || []);
      })
      .catch(err => console.log(err));
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ================= CANCEL =================
  const cancelBooking = async (id) => {
    if (!window.confirm("Yakin batalkan booking ini?")) return;

    try {
      await axios.put(`http://localhost:5000/booking/cancel/${id}`);
      fetchData();
    } catch (err) {
      alert("Gagal cancel booking");
    }
  };

  // ================= OPEN EDIT =================
  const openEdit = (b) => {
    setEditId(b.id);
    setNewDate(b.date);
    setNewTime(b.time);
  };

  // ================= SAVE EDIT =================
  const saveEdit = async () => {
    if (!newDate || !newTime) {
      alert("Isi tanggal & jam!");
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/booking/reschedule/${editId}`,
        { date: newDate, time: newTime }
      );

      setEditId(null);
      fetchData();
    } catch (err) {
      alert("Gagal reschedule");
    }
  };

  // ================= CARD =================
  const renderCard = (b) => (
    <div key={b.id} className="bg-white p-4 rounded shadow mb-3">

      <p>
        <b>
          {new Date(b.date).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
          })}
        </b> • {b.time}
      </p>

      <p>🏋️ Workout: {b.workout}</p>

      <p>
        Status:{" "}
        <span
          className={
            b.payment_status === "paid"
              ? "text-green-600 font-bold"
              : b.payment_status === "rejected"
              ? "text-red-600 font-bold"
              : b.payment_status === "cancelled"
              ? "text-gray-500 font-bold"
              : "text-yellow-600 font-bold"
          }
        >
          {b.payment_status === "pending" && "⏳ Pending"}
          {b.payment_status === "paid" && "✅ Diterima"}
          {b.payment_status === "rejected" && "❌ Ditolak"}
          {b.payment_status === "cancelled" && "🚫 Dibatalkan"}
        </span>
      </p>

      {/* 🔥 ALASAN REJECT */}
      {b.payment_status === "rejected" && b.reason && (
        <div className="bg-red-50 border-l-4 border-red-500 p-3 mt-2 rounded text-red-700">
          ❌ <b>Alasan ditolak:</b> {b.reason}
        </div>
      )}

      {/* BUTTON */}
      {b.payment_status === "pending" && (
        <div className="flex gap-2 mt-3">

          <button
            onClick={() => openEdit(b)}
            className="bg-blue-500 text-white px-3 py-1 rounded"
          >
            Reschedule
          </button>

          <button
            onClick={() => cancelBooking(b.id)}
            className="bg-red-500 text-white px-3 py-1 rounded"
          >
            Cancel
          </button>

        </div>
      )}

    </div>
  );

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* HEADER */}
      <div className="flex justify-between mb-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          ⬅ Kembali
        </button>

        <h1 className="text-2xl font-bold">Booking Saya</h1>

        <div></div>
      </div>

      {/* UPCOMING */}
      <h2 className="text-xl font-bold text-green-600 mb-2">
        🔥 Upcoming Booking
      </h2>

      {upcoming.length === 0 ? (
        <p className="text-gray-500 mb-6">Tidak ada jadwal</p>
      ) : (
        upcoming.map(renderCard)
      )}

      {/* HISTORY */}
      <h2 className="text-xl font-bold text-gray-700 mt-6 mb-2">
        📜 Riwayat Booking
      </h2>

      {past.length === 0 ? (
        <p className="text-gray-500">Belum ada riwayat</p>
      ) : (
        past.map(renderCard)
      )}

      {/* MODAL */}
      {editId && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">

          <div className="bg-white p-5 rounded w-80">
            <h3 className="font-bold mb-2">Reschedule</h3>

            <input
              type="date"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
              className="border p-2 w-full mb-2"
            />

            <select
              value={newTime}
              onChange={e => setNewTime(e.target.value)}
              className="border p-2 w-full mb-2"
            >
              <option value="">Pilih Jam</option>
              {timeSlots.map(t => (
                <option key={t}>{t}</option>
              ))}
            </select>

            <div className="flex justify-between">
              <button
                onClick={() => setEditId(null)}
                className="bg-gray-400 text-white px-3 py-1 rounded"
              >
                Batal
              </button>

              <button
                onClick={saveEdit}
                className="bg-green-500 text-white px-3 py-1 rounded"
              >
                Simpan
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}