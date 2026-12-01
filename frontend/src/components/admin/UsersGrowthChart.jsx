import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import "./AdminDashboard.css";

const UsersGrowthChart = ({ data = [] }) => {
  return (
    <div className="chart-card">

      <div className="chart-header">
        <div>
          <h2>👥 Users Growth</h2>
          <p>Monthly User Registrations</p>
        </div>
      </div>

      <ResponsiveContainer
        width="100%"
        height={320}
      >
        <LineChart data={data}>

          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="month" />

          <YAxis />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="users"
            stroke="#3b82f6"
            strokeWidth={3}
          />

        </LineChart>
      </ResponsiveContainer>

    </div>
  );
};

export default UsersGrowthChart;