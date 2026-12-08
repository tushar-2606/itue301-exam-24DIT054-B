const statusColors = {
  booked: "blue",
  "in-transit": "orange",
  "out-for-delivery": "purple",
  delivered: "green",
  cancelled: "grey",
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = statusColors[status] || "grey";

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <p className="eyebrow">Tracking ID</p>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-badge status-${badgeColor}`}>
          {status.replaceAll("-", " ")}
        </span>
      </div>

      <dl className="parcel-details">
        <div>
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>
            {serviceType}
            {serviceType === "express" && (
              <span className="express-tag">EXPRESS</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>

      {status === "booked" && (
        <button
          className="button button-danger button-small"
          onClick={() => onCancel(trackingId)}
        >
          Cancel parcel
        </button>
      )}
    </article>
  );
}

export default ParcelCard;
