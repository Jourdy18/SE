import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {
    if (!username || !email || !password) {
      alert("Isi semua data!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/register", {
        username,
        email,
        password
      });

      alert(res.data.message);
      navigate("/");

    } catch (err) {
      console.log(err);
      alert("Register gagal");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">

      <div className="bg-white p-8 rounded-xl shadow w-80">
        <h2 className="text-xl font-bold mb-4 text-center">Register</h2>

        <input
          type="text"
          placeholder="Username"
          onChange={e => setUsername(e.target.value)}
          className="border p-2 w-full mb-3 rounded"
        />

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
          onClick={handleRegister}
          className="bg-blue-500 text-white w-full py-2 rounded"
        >
          Register
        </button>

        <p className="text-sm mt-3 text-center">
          Sudah punya akun?{" "}
          <Link to="/" className="text-blue-500">
            Login
          </Link>
        </p>
      </div>

    </div>
  );
}