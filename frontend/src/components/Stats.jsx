import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

export default function Stats() {
  const [stats, setStats] = useState({
    totalWorkout: 0,
    progress: 0,
    chartData: []
  });

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    axios
      .get(`http://localhost:5000/stats/${userId}`)
      .then(res => setStats(res.data));
  }, []);

  return (
    <div className="space-y-6">

      {/* 🔥 CARD STATS */}
      <div className="grid md:grid-cols-3 gap-4">

        <div className="bg-blue-500 text-white p-4 rounded-xl shadow">
          <h3>Total Workout</h3>
          <p className="text-2xl font-bold">{stats.totalWorkout}</p>
        </div>

        <div className="bg-green-500 text-white p-4 rounded-xl shadow">
          <h3>Progress Bulan Ini</h3>
          <p className="text-2xl font-bold">{stats.progress}%</p>
        </div>

        <div className="bg-purple-500 text-white p-4 rounded-xl shadow">
          <h3>Target</h3>
          <p className="text-2xl font-bold">12</p>
        </div>

      </div>

      {/* 🔥 CHART */}
      <div className="bg-white p-5 rounded-xl shadow">
        <h2 className="font-bold mb-4 text-lg">
          📊 Grafik Workout Bulan Ini
        </h2>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={stats.chartData}>
            
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="day"
              tickFormatter={(d) => `${d}`}
            />

            <YAxis allowDecimals={false} />

            <Tooltip
              formatter={(value) => [`${value} workout`, "Total"]}
              labelFormatter={(label) => `Tanggal ${label}`}
            />

            <Line
              type="monotone"
              dataKey="total"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}