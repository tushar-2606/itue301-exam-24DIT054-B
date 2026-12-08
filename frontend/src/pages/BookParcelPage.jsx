import { useState } from "react";

function BookParcelPage() {
  const [originHub, setOriginHub] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");
  const [successMessage, setSuccessMessage] = useState("");

  const multiplier = serviceType === "express" ? 1.5 : 1;
  const estimate = Math.round((50 + 20 * Number(weightKg)) * multiplier);

  function handleSubmit(event) {
    event.preventDefault();
    setSuccessMessage(
      `Demo booking created from ${originHub} to ${destinationCity}.`
    );
  }

  return (
    <main className="page-container content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Customer workspace</p>
          <h1>Book a parcel</h1>
          <p>Enter your shipment details to see an estimated delivery charge.</p>
        </div>
        <span className="heading-icon" aria-hidden="true">
          +
        </span>
      </div>

      <section className="panel booking-panel">
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="form-field">
              <span>Origin Hub</span>
              <input
                type="text"
                placeholder="e.g. Ahmedabad Hub"
                value={originHub}
                onChange={(event) => {
                  setOriginHub(event.target.value);
                  setSuccessMessage("");
                }}
                required
              />
            </label>

            <label className="form-field">
              <span>Destination City</span>
              <input
                type="text"
                placeholder="e.g. Surat"
                value={destinationCity}
                onChange={(event) => {
                  setDestinationCity(event.target.value);
                  setSuccessMessage("");
                }}
                required
              />
            </label>

            <label className="form-field">
              <span>Weight (kg)</span>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={weightKg}
                onChange={(event) => {
                  setWeightKg(event.target.value);
                  setSuccessMessage("");
                }}
                required
              />
            </label>

            <label className="form-field">
              <span>Service Type</span>
              <select
                value={serviceType}
                onChange={(event) => {
                  setServiceType(event.target.value);
                  setSuccessMessage("");
                }}
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </label>
          </div>

          <div className="estimate-box" aria-live="polite">
            <div>
              <p className="eyebrow">Estimated charge</p>
              <p className="estimate-caption">Calculated from your parcel details</p>
            </div>
            <strong>₹{estimate}</strong>
          </div>

          {successMessage && (
            <p className="success-message" role="status">{successMessage}</p>
          )}

          <button className="button button-primary" type="submit">
            Book Parcel
          </button>
        </form>
      </section>
    </main>
  );
}

export default BookParcelPage;
