import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import "./AdminDashboard.css";

const CategoryChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    category: item._id,
    sales: item.sales,
  }));

  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <h2>🏆 Top Categories</h2>
          <p>Best Selling Categories</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="category" />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="sales"
            fill="#16a34a"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryChart;