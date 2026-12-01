import "./AnalyticsCard.css";

const AnalyticsCard = ({ title, value }) => {
  return (
    <div className="analytics-card">

      <h3>{title}</h3>

      <h2>{value}</h2>

    </div>
  );
};

export default AnalyticsCard;