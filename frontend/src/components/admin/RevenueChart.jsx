import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import "./AdminDashboard.css";

const RevenueChart = ({ data = [] }) => {
  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <h2>Revenue Overview</h2>
          <p>Sales Performance</p>
        </div>

        <button className="chart-btn">
          This Year
        </button>
      </div>

      <ResponsiveContainer width="100%" height={340}>
        <AreaChart data={data}>
          <defs>
            <linearGradient
              id="colorRevenue"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor="#0c831f"
                stopOpacity={0.4}
              />

              <stop
                offset="95%"
                stopColor="#0c831f"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

          <CartesianGrid stroke="#374151" strokeDasharray="3 3"/>

          <XAxis
            dataKey="month"
            tick={{ fill: "#666", fontSize: 16 }}
            axisLine={{ stroke: "#ccc" }}
            tickLine={false}
          />

          <YAxis
            tick={{ fill: "#666", fontSize: 16 }}
            axisLine={{ stroke: "#ccc" }}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              background: "#fff",
              border: "1px solid #ddd",
              borderRadius: "10px",
              color: "#333",
            }}
            labelStyle={{
              color: "#333",
            }}
          />
          
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#0c831f"
            fill="url(#colorRevenue)"
            strokeWidth={3}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;