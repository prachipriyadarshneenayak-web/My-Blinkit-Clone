import "./OrderTimeline.css";

const OrderTimeline = ({ status }) => {

  const steps = [
    {
      title:"Pending",
      icon:"🕒"
      },
    {
      title: "Confirmed",
      icon: "📦",
    },
    {
      title: "Packed",
      icon: "📦",
    },
    {
      title: "Out For Delivery",
      icon: "🚚",
    },
    {
      title: "Delivered",
      icon: "🏠",
    },
  ];

  const statusIndex = steps.findIndex(
    (step) => step.title === status
  );

  return (
    <div className="timeline-container">
      {steps.map((step, index) => (
        <div className="timeline-step" key={step.title} >
          <div className={ index <= statusIndex ? "circle active" : "circle" } >
            {step.icon}
          </div>

          <p className={ index <= statusIndex ? "active-text" : "" } >
            {step.title}
          </p>

          {index !== steps.length - 1 && (
            <div className={ index < statusIndex ? "line active-line" : "line" } />
          )}

        </div>
      ))}
    </div>
  );
};

export default OrderTimeline;