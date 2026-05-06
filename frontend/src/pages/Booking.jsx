import { useState } from "react";
import axios from "axios";

export default function Booking() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [workout, setWorkout] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [proof, setProof] = useState(null);

  const userId = localStorage.getItem("userId");

  const handleSubmit = async () => {
    if (!date || !time || !workout || !paymentMethod) {
      alert("Isi semua data!");
      return;
    }

    if (paymentMethod === "transfer" && !proof) {
      alert("Upload bukti transfer!");
      return;
    }

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("date", date);
    formData.append("time", time);
    formData.append("workout", workout);
    formData.append("payment_method", paymentMethod);

    if (proof) formData.append("proof", proof);

    try {
      const res = await axios.post(
        "http://localhost:5000/booking",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert(res.data.message);
      window.location.reload();
    } catch (err) {
      console.log(err);
      alert("Upload gagal");
    }
  };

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

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-4">

      <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-lg">

        <h2 className="text-xl font-bold mb-4 text-center">
          🏋️ Booking Latihan
        </h2>

        {/* DATE */}
        <div className="mb-3">
          <label className="text-sm font-semibold">Tanggal</label>
          <input
            type="date"
            onChange={e => setDate(e.target.value)}
            className="border p-2 w-full rounded mt-1 focus:ring-2 focus:ring-blue-400 outline-none"
          />
        </div>

        {/* TIME */}
        <div className="mb-3">
          <label className="text-sm font-semibold">Jam</label>
          <select
            onChange={e => setTime(e.target.value)}
            className="border p-2 w-full rounded mt-1 focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Pilih Jam</option>
            {timeSlots.map((t, i) => (
              <option key={i}>{t}</option>
            ))}
          </select>
        </div>

        {/* WORKOUT */}
        <div className="mb-3">
          <label className="text-sm font-semibold">Workout</label>
          <select
            onChange={e => setWorkout(e.target.value)}
            className="border p-2 w-full rounded mt-1"
          >
            <option value="">Pilih Workout</option>
            <option>Gym</option>
            <option>Yoga</option>
            <option>Cardio</option>
          </select>
        </div>

        {/* PAYMENT */}
        <div className="mb-3">
          <label className="text-sm font-semibold">Pembayaran</label>
          <select
            onChange={e => setPaymentMethod(e.target.value)}
            className="border p-2 w-full rounded mt-1"
          >
            <option value="">Pilih Metode</option>
            <option value="cash">Cash</option>
            <option value="transfer">Transfer</option>
          </select>
        </div>

        {/* UPLOAD */}
        {paymentMethod === "transfer" && (
          <div className="mb-3">
            <label className="text-sm font-semibold">
              Upload Bukti Transfer
            </label>
            <input
              type="file"
              onChange={e => setProof(e.target.files[0])}
              className="mt-1"
            />
          </div>
        )}

        {/* BUTTON */}
        <button
          onClick={handleSubmit}
          className="bg-blue-500 text-white w-full py-2 rounded-lg mt-3 hover:bg-blue-600 transition"
        >
          🚀 Booking Sekarang
        </button>

      </div>
    </div>
  );
}