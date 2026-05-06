import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="flex justify-between items-center bg-white p-4 shadow rounded">
      <h2 className="font-bold text-lg">Dashboard</h2>

      <div className="flex items-center gap-3">

        {/* 🔥 MENU USER */}
        {role !== "admin" && (
          <button
            onClick={() => navigate("/my-bookings")}
            className="bg-blue-500 text-white px-3 py-1 rounded"
          >
            Booking Saya
          </button>
        )}

        <button
          onClick={() => window.location.href = "/profile"}
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          Profile
        </button>

        <button
          onClick={logout}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>
    </div>
  );
}