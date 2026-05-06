import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [edit, setEdit] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState(null);

  const fetchProfile = () => {
    axios
      .get(`http://localhost:5000/profile/${userId}`)
      .then(res => {
        setUser(res.data);
        setUsername(res.data.username || "");
        setEmail(res.data.email || "");
      });
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdate = async () => {
    const formData = new FormData();
    formData.append("username", username);
    formData.append("email", email);
    if (photo) formData.append("photo", photo);

    const res = await axios.put(
      `http://localhost:5000/update-profile/${userId}`,
      formData
    );

    alert(res.data.message);
    setEdit(false);
    fetchProfile();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-gray-200 flex flex-col items-center p-6">

      {/* 🔙 BACK BUTTON */}
      <button
        onClick={() => navigate("/dashboard")}
        className="self-start mb-4 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
      >
        ⬅ Kembali
      </button>

      {/* CARD */}
      <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl text-center">

        {/* FOTO */}
        <div className="relative w-fit mx-auto">

          <img
            src={
              user.profile_picture
                ? `http://localhost:5000/uploads/${user.profile_picture}`
                : "https://i.pravatar.cc/150"
            }
            alt="profile"
            className="w-32 h-32 rounded-full object-cover border-4 border-blue-400 shadow"
          />

          {/* EDIT BUTTON */}
          <button
            onClick={() => setEdit(!edit)}
            className="absolute bottom-0 right-0 bg-blue-500 text-white text-xs px-3 py-1 rounded-full shadow hover:bg-blue-600 transition"
          >
            Edit
          </button>
        </div>

        {/* DATA */}
        <div className="mt-5">

          {edit ? (
            <>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Username"
                className="border p-2 w-full mb-2 rounded-lg"
              />

              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email"
                className="border p-2 w-full mb-2 rounded-lg"
              />

              <input
                type="file"
                onChange={e => setPhoto(e.target.files[0])}
                className="mb-3"
              />

              <button
                onClick={handleUpdate}
                className="bg-green-500 text-white w-full py-2 rounded-lg hover:bg-green-600 transition"
              >
                💾 Simpan
              </button>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-800">
                {user.username || "Belum ada nama"}
              </h2>

              <p className="text-gray-500 mt-1">
                {user.email || "Belum ada email"}
              </p>
            </>
          )}

        </div>

      </div>

    </div>
  );
}