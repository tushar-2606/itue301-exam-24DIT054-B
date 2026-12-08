import { useState } from "react";
import ParcelCard from "../components/ParcelCard";

const sampleParcels = [
  {
    trackingId: "SP-20481",
    destinationCity: "Surat",
    weightKg: 2,
    serviceType: "express",
    status: "booked",
    charge: 135,
  },
  {
    trackingId: "SP-20472",
    destinationCity: "Vadodara",
    weightKg: 4.5,
    serviceType: "standard",
    status: "in-transit",
    charge: 140,
  },
  {
    trackingId: "SP-20465",
    destinationCity: "Rajkot",
    weightKg: 1.5,
    serviceType: "standard",
    status: "delivered",
    charge: 80,
  },
  {
    trackingId: "SP-20458",
    destinationCity: "Bhavnagar",
    weightKg: 3,
    serviceType: "express",
    status: "out-for-delivery",
    charge: 165,
  },
  {
    trackingId: "SP-20439",
    destinationCity: "Anand",
    weightKg: 1,
    serviceType: "standard",
    status: "cancelled",
    charge: 70,
  },
];

function MyParcelsPage() {
  const [parcels, setParcels] = useState(sampleParcels);

  function handleCancel(trackingId) {
    setParcels((currentParcels) =>
      currentParcels.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: "cancelled" }
          : parcel
      )
    );
  }

  return (
    <main className="page-container content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Customer workspace</p>
          <h1>My parcels</h1>
          <p>Review your sample shipments and their latest status.</p>
        </div>
        <span className="parcel-count">{parcels.length} parcels</span>
      </div>

      <section className="parcel-grid" aria-label="Your parcels">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            {...parcel}
            onCancel={handleCancel}
          />
        ))}
      </section>
    </main>
  );
}

export default MyParcelsPage;
