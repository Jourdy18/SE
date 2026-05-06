import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import MyBookings from "./pages/MyBookings"; // 🔥 tambah
import Profile from "./pages/Profile";

export default function App() {
  const isLogin = localStorage.getItem("userId");
  const role = localStorage.getItem("role");

  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route
          path="/"
          element={
            isLogin
              ? role === "admin"
                ? <Navigate to="/admin" />
                : <Navigate to="/dashboard" />
              : <Login />
          }
        />

        {/* REGISTER */}
        <Route
          path="/register"
          element={isLogin ? <Navigate to="/" /> : <Register />}
        />

        {/* USER DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            isLogin && role !== "admin"
              ? <Dashboard />
              : <Navigate to="/" />
          }
        />

        {/* 🔥 MY BOOKINGS (USER LIHAT STATUS + ALASAN) */}
        <Route
          path="/my-bookings"
          element={
            isLogin && role !== "admin"
              ? <MyBookings />
              : <Navigate to="/" />
          }
        />
        
        <Route path="/profile" element={<Profile />} />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin"
          element={
            isLogin && role === "admin"
              ? <Admin />
              : <Navigate to="/" />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}