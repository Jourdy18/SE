import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Isi semua data!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/login", {
        email,
        password
      });

      if (!res.data.userId) {
        alert(res.data.message);
        return;
      }

      localStorage.setItem("userId", res.data.userId);
      localStorage.setItem("username", res.data.username);
      localStorage.setItem("role", res.data.role);

      alert("Login berhasil");

      window.location.href = "/dashboard";

    } catch (err) {
      console.log(err);
      alert("Login gagal");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">

      <div className="bg-white p-8 rounded-xl shadow w-80">
        <h2 className="text-xl font-bold mb-4 text-center">Login</h2>

        <input
          type="email"
          placeholder="Email"
          onChange={e => setEmail(e.target.value)}
          className="border p-2 w-full mb-3 rounded"
        />

        <input
          type="password"
          placeholder="Password"
          onChange={e => setPassword(e.target.value)}
          className="border p-2 w-full mb-3 rounded"
        />

        <button
          onClick={handleLogin}
          className="bg-green-500 text-white w-full py-2 rounded"
        >
          Login
        </button>

        <p className="text-sm mt-3 text-center">
          Belum punya akun?{" "}
          <Link to="/register" className="text-blue-500">
            Register
          </Link>
        </p>
      </div>

    </div>
  );
}