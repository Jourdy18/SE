import { useEffect, useState } from "react";
import axios from "axios";

export default function Admin() {
  const [bookings, setBookings] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");

  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username");

  const fetchData = async () => {
    const res = await axios.get("http://localhost:5000/admin/bookings", {
      headers: { role },
      params: { search, status, date }
    });

    setBookings(res.data);
  };

  useEffect(() => {
    fetchData();
  }, [search, status, date]);

  // 🔥 LOGOUT
  const logout = () => {
    if (!confirm("Yakin mau logout?")) return;

    localStorage.clear();
    window.location.href = "/";
  };

  const verifyPayment = async (id) => {
    await axios.put(
      `http://localhost:5000/admin/verify/${id}`,
      {},
      { headers: { role } }
    );

    fetchData();
  };

  const rejectBooking = async (id) => {
    const reason = prompt("Alasan penolakan?");
    if (!reason) return;

    await axios.put(
      `http://localhost:5000/admin/reject/${id}`,
      { reason },
      { headers: { role } }
    );

    fetchData();
  };

  const deleteBooking = async (id) => {
    if (!confirm("Yakin hapus booking?")) return;

    await axios.delete(
      `http://localhost:5000/admin/booking/${id}`,
      { headers: { role } }
    );

    fetchData();
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* 🔥 HEADER */}
      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">Admin Dashboard</h1>

        <div className="flex items-center gap-4">
          <span className="text-gray-700">
            👤 {username}
          </span>

          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>

      </div>

      {/* 🔥 FILTER */}
      <div className="flex gap-3 mb-6 flex-wrap">

        <input
          type="text"
          placeholder="Search username..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border p-2 rounded"
        />

        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="border p-2 rounded"
        />

      </div>

      {/* 🔥 LIST */}
      {bookings.length === 0 ? (
        <p className="text-gray-500 text-center">
          Tidak ada data booking
        </p>
      ) : (
        bookings.map(b => (
          <div key={b.id} className="bg-white p-5 mb-4 rounded-xl shadow">

            <p><b>User:</b> {b.username}</p>

            <p>
              <b>Tanggal:</b>{" "}
              {new Date(b.date).toLocaleDateString("id-ID")}
            </p>

            <p><b>Jam:</b> {b.time}</p>
            <p><b>Workout:</b> {b.workout}</p>

            <p>
              <b>Status:</b>{" "}
              <span className={`px-2 py-1 rounded text-white ${
                b.payment_status === "paid"
                  ? "bg-green-500"
                  : b.payment_status === "rejected"
                  ? "bg-red-500"
                  : b.payment_status === "cancelled"
                  ? "bg-gray-500"
                  : "bg-yellow-500"
              }`}>
                {b.payment_status}
              </span>
            </p>

            {/* 🔥 BUKTI TRANSFER */}
            {b.proof && (
              <div className="mt-3">
                <p className="text-sm text-gray-600 mb-1">
                  Bukti Transfer:
                </p>

                <img
                  src={`http://localhost:5000/uploads/${b.proof}`}
                  alt="bukti"
                  className="w-40 rounded border cursor-pointer hover:scale-105 transition"
                  onClick={() =>
                    window.open(`http://localhost:5000/uploads/${b.proof}`, "_blank")
                  }
                />
              </div>
            )}

            {/* 🔥 ACTION BUTTON */}
            {b.payment_status === "pending" && (
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => verifyPayment(b.id)}
                  className="bg-green-500 text-white px-3 py-1 rounded"
                >
                  Verify
                </button>

                <button
                  onClick={() => rejectBooking(b.id)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded"
                >
                  Reject
                </button>
              </div>
            )}

            <button
              onClick={() => deleteBooking(b.id)}
              className="bg-red-500 text-white px-3 py-1 rounded mt-3"
            >
              Delete
            </button>

          </div>
        ))
      )}

    </div>
  );
}