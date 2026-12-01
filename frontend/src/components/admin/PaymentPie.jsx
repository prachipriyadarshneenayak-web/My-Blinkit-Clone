import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import "./AdminDashboard.css";

const COLORS = [
  "#0c831f",
  "#f59e0b",
  "#3b82f6",
  "#ef4444",
];

const PaymentPie = ({ data = [] }) => {
  const chartData = data;

  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <h2>💳 Payment Distribution</h2>
          <p>Payment Methods Used</p>
        </div>
      </div>

      <ResponsiveContainer
        width="100%"
        height={320}
      >
        <PieChart>

          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            outerRadius={110}
            label
          >
            {chartData.map((entry, index) => (
              <Cell
                key={index}
                fill={
                  COLORS[index % COLORS.length]
                }
              />
            ))}
          </Pie>

          <Tooltip />

          <Legend />

        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PaymentPie;