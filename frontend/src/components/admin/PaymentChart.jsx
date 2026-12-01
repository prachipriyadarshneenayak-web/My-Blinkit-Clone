import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import "./AdminDashboard.css";

const COLORS = ["#0c831f", "#f59e0b"];

const PaymentChart = ({ data = [] }) => {
  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <h2>Payment Methods</h2>
          <p>Orders by Payment Type</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            outerRadius={100}
            label
          >
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={COLORS[index % COLORS.length]}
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

export default PaymentChart;