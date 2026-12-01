import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
 Tooltip,
  CartesianGrid,
} from "recharts";

const RevenueTrend = ({ data }) => {
  return (
    <div className="chart-card">
      <h2>📈 Revenue Trend</h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="month" />

          <YAxis />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#0c831f"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueTrend;