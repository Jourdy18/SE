const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = "fitness_secret";

// ================= DATABASE =================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "fitness_app"
});

db.connect(err => {
  if (err) console.log(err);
  else console.log("MySQL Connected!");
});

// ================= AUTO CREATE FOLDER =================
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// ================= UPLOAD =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });

app.use("/uploads", express.static("uploads"));

// ================= TEST =================
app.get("/", (req, res) => {
  res.send("API Jalan");
});

// ================= REGISTER =================
app.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.json({ message: "Isi semua data" });
  }

  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, 'user')",
    [username, email, hash],
    err => {
      if (err) {
        console.log(err);
        return res.json({ message: "Email sudah digunakan" });
      }

      res.json({ message: "Register berhasil" });
    }
  );
});

// ================= LOGIN (EMAIL) =================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {

      if (!results || results.length === 0) {
        return res.json({ message: "Email tidak ditemukan" });
      }

      const user = results[0];

      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.json({ message: "Password salah" });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        SECRET_KEY
      );

      res.json({
        message: "Login berhasil",
        token,
        userId: user.id,
        username: user.username,
        role: user.role
      });
    }
  );
});

// ================= BOOKING =================
app.post("/booking", upload.single("proof"), (req, res) => {

  const { userId, date, time, workout, payment_method } = req.body;
  const proof = req.file ? req.file.filename : null;

  if (!userId || !date || !time || !workout || !payment_method) {
    return res.json({ message: "Data tidak lengkap" });
  }

  db.query(
    `INSERT INTO bookings 
    (user_id, date, time, workout, payment_method, payment_status, proof)
    VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
    [userId, date, time, workout, payment_method, proof],
    err => {
      if (err) return res.json({ message: "Gagal booking" });

      res.json({
        message: "Booking berhasil, menunggu verifikasi"
      });
    }
  );
});

// ================= USER LIHAT BOOKING (FIX) =================
app.get("/my-bookings/:userId", (req, res) => {
  const userId = req.params.userId;
  const now = new Date();

  db.query(
    `SELECT *,
      CONCAT(DATE_FORMAT(date, '%Y-%m-%d'), 'T',
             SUBSTRING_INDEX(time, ' - ', 1)) AS start_at
     FROM bookings
     WHERE user_id = ?
     ORDER BY date DESC`,
    [userId],
    (err, rows) => {
      if (err) return res.json(err);

      const upcoming = [];
      const past = [];

      rows.forEach(b => {
        const startTime = new Date(b.start_at);

        const item = {
          ...b,
          isPast: startTime <= now
        };

        if (item.isPast) {
          past.push(item);
        } else {
          upcoming.push(item);
        }
      });

      res.json({
        upcoming,
        past
      });
    }
  );
});

// ================= 🔥 STATS PER BULAN + REAL TIME =================
app.get("/stats/:userId", (req, res) => {
  const userId = req.params.userId;

  const now = new Date(); // 🔥 waktu real sekarang

  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, "0");

  db.query(
    `SELECT *,
      CONCAT(DATE_FORMAT(date, '%Y-%m-%d'), 'T',
             SUBSTRING_INDEX(time, ' - ', 1)) AS start_at
     FROM bookings
     WHERE user_id = ?
       AND payment_status = 'paid'
       AND DATE_FORMAT(date, '%Y') = ?
       AND DATE_FORMAT(date, '%m') = ?`,
    [userId, year, month],
    (err, rows) => {
      if (err) return res.json(err);

      let totalWorkout = 0;
      const daily = {};

      rows.forEach(r => {
        const startTime = new Date(r.start_at); // 🔥 convert ke Date object

        if (startTime <= now) {
          totalWorkout++;

          const day = new Date(r.date).getDate();
          daily[day] = (daily[day] || 0) + 1;
        }
      });

      const chartData = Object.keys(daily).map(d => ({
        day: Number(d),
        total: daily[d]
      }));

      const progress = Math.min((totalWorkout / 12) * 100, 100);

      res.json({
        totalWorkout,
        progress: Math.round(progress),
        chartData
      });
    }
  );
});

// ================= RECOMMEND =================
app.get("/recommend/:userId", (req, res) => {
  const userId = req.params.userId;

  db.query(
    `SELECT DAYOFWEEK(date) as day, COUNT(*) as total
     FROM bookings
     WHERE user_id = ? AND payment_status = 'paid'
     GROUP BY day
     ORDER BY total DESC
     LIMIT 3`,
    [userId],
    (err, result) => {
      if (err) return res.json(err);

      const recommendedDays = result.map(r => r.day - 1);

      res.json({ recommendedDays });
    }
  );
});

// ================= 🔥 SCHEDULE REAL TIME =================
app.get("/schedule/:userId", (req, res) => {
  const userId = req.params.userId;

  const now = new Date(); // 🔥 waktu sekarang

  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, "0");

  db.query(
    `SELECT *,
      CONCAT(DATE_FORMAT(date, '%Y-%m-%d'), 'T',
             SUBSTRING_INDEX(time, ' - ', 1)) AS start_at
     FROM bookings
     WHERE user_id = ?
       AND payment_status = 'paid'
       AND DATE_FORMAT(date, '%Y') = ?
       AND DATE_FORMAT(date, '%m') = ?`,
    [userId, year, month],
    (err, rows) => {
      if (err) return res.json(err);

      const upcoming = [];
      const past = [];

      rows.forEach(r => {
        const startTime = new Date(r.start_at); // 🔥 FIX utama

        const item = {
          day: new Date(r.date).getDay(),
          date: r.date,
          time: r.time,
          workout: r.workout,
          isPast: startTime <= now
        };

        if (item.isPast) {
          past.push(item);
        } else {
          upcoming.push(item);
        }
      });

      // 🔥 yang belum lewat di atas
      const finalData = [...upcoming, ...past];

      res.json(finalData);
    }
  );
});

// ================= CANCEL BOOKING =================
app.put("/booking/cancel/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "UPDATE bookings SET payment_status='cancelled' WHERE id=?",
    [id],
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ message: "Gagal cancel booking" });
      }

      res.json({ message: "Booking berhasil dibatalkan" });
    }
  );
});

// ================= RESCHEDULE BOOKING =================
app.put("/booking/reschedule/:id", (req, res) => {
  const id = req.params.id;
  const { date, time } = req.body;

  if (!date || !time) {
    return res.json({ message: "Tanggal dan jam wajib diisi" });
  }

  db.query(
    "UPDATE bookings SET date=?, time=? WHERE id=?",
    [date, time, id],
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ message: "Gagal ubah jadwal" });
      }

      res.json({ message: "Jadwal berhasil diubah" });
    }
  );
});

// ================= UPDATE PROFILE =================
app.put("/update-profile/:id", upload.single("photo"), (req, res) => {
  const userId = req.params.id;
  const { username, email } = req.body;

  const photo = req.file ? req.file.filename : null;

  if (photo) {
    db.query(
      "UPDATE users SET username=?, email=?, profile_picture=? WHERE id=?",
      [username, email, photo, userId],
      err => {
        if (err) return res.json({ message: "Gagal update" });

        res.json({
          message: "Profile berhasil diupdate",
          photo
        });
      }
    );
  } else {
    db.query(
      "UPDATE users SET username=?, email=? WHERE id=?",
      [username, email, userId],
      err => {
        if (err) return res.json({ message: "Gagal update" });

        res.json({ message: "Profile berhasil diupdate" });
      }
    );
  }
});

// ================= GET PROFILE =================
app.get("/profile/:id", (req, res) => {
  db.query(
    "SELECT id, username, email, profile_picture FROM users WHERE id=?",
    [req.params.id],
    (err, result) => {
      if (err) return res.json(err);
      res.json(result[0]);
    }
  );
});

// ================= ADMIN =================
const verifyAdmin = (req, res, next) => {
  if (req.headers.role !== "admin")
    return res.status(403).json({ message: "Akses ditolak" });

  next();
};

// ================= ADMIN BOOKINGS (FILTER + USERNAME) =================
app.get("/admin/bookings", verifyAdmin, (req, res) => {
  const { search = "", status = "", date = "" } = req.query;

  let query = `
    SELECT bookings.*, users.username
    FROM bookings
    JOIN users ON bookings.user_id = users.id
    WHERE 1=1
  `;

  const params = [];

  // 🔍 SEARCH USERNAME
  if (search) {
    query += " AND users.username LIKE ?";
    params.push(`%${search}%`);
  }

  // 📊 FILTER STATUS
  if (status) {
    query += " AND bookings.payment_status = ?";
    params.push(status);
  }

  // 📅 FILTER TANGGAL
  if (date) {
    query += " AND bookings.date = ?";
    params.push(date);
  }

  query += " ORDER BY bookings.id DESC";

  db.query(query, params, (err, result) => {
    if (err) return res.json(err);
    res.json(result);
  });
});

// ================= VERIFY =================
app.put("/admin/verify/:id", verifyAdmin, (req, res) => {
  db.query(
    "UPDATE bookings SET payment_status='paid' WHERE id=?",
    [req.params.id],
    () => res.json({ message: "Pembayaran diterima" })
  );
});

// ================= REJECT =================
app.put("/admin/reject/:id", verifyAdmin, (req, res) => {
  const { reason } = req.body;

  db.query(
    "UPDATE bookings SET payment_status='rejected', reason=? WHERE id=?",
    [reason || "Ditolak admin", req.params.id],
    () => res.json({ message: "Booking ditolak" })
  );
});

// ================= DELETE =================
app.delete("/admin/booking/:id", verifyAdmin, (req, res) => {
  db.query(
    "DELETE FROM bookings WHERE id=?",
    [req.params.id],
    () => res.json({ message: "Booking dihapus" })
  );
});

app.listen(5000, () =>
  console.log("Server jalan di http://localhost:5000")
);