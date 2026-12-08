import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");
const parcelStatuses = [
  { value: "all", label: "All statuses" },
  { value: "booked", label: "Booked" },
  { value: "in-transit", label: "In transit" },
  { value: "out-for-delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

async function readResponseJson(response) {
  try {
    return await response.json();
  } catch {
    throw new Error("The server returned an invalid response. Please try again.");
  }
}

function getReadableError(error, fallbackMessage) {
  if (error instanceof TypeError) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  return error instanceof Error && error.message
    ? error.message
    : fallbackMessage;
}

function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");
  const [cancellingTrackingId, setCancellingTrackingId] = useState("");
  const cancellingParcelId = useRef(null);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const filteredParcels =
    statusFilter === "all"
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  useEffect(() => {
    if (!token) {
      return;
    }

    const controller = new AbortController();

    async function loadParcels() {
      setIsLoading(true);
      setLoadError("");

      if (!apiBaseUrl) {
        setLoadError("Parcel service is not configured. Please contact support.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${apiBaseUrl}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        const result = await readResponseJson(response);

        if (
          !response.ok ||
          !result ||
          typeof result !== "object" ||
          result.success !== true
        ) {
          throw new Error(result?.message || "Unable to load your parcels.");
        }

        if (!Array.isArray(result.data?.parcels)) {
          throw new Error("The server returned an invalid parcel list.");
        }

        setParcels(result.data.parcels);
      } catch (error) {
        if (error.name !== "AbortError") {
          setLoadError(getReadableError(error, "Unable to load your parcels."));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadParcels();

    return () => controller.abort();
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    if (cancellingParcelId.current) {
      return;
    }

    const parcel = parcels.find((item) => item.trackingId === trackingId);

    if (!parcel) {
      setCancelError("This parcel could not be found in your list.");
      setCancelSuccess("");
      return;
    }

    if (parcel.status !== "booked") {
      setCancelError("Only booked parcels can be cancelled.");
      setCancelSuccess("");
      return;
    }

    if (!parcel._id) {
      setCancelError("This parcel is missing its ID and cannot be cancelled.");
      setCancelSuccess("");
      return;
    }

    if (!token) {
      logout();
      navigate("/", { replace: true });
      return;
    }

    if (!apiBaseUrl) {
      setCancelError("Parcel service is not configured. Please contact support.");
      setCancelSuccess("");
      return;
    }

    cancellingParcelId.current = parcel._id;
    setCancellingTrackingId(trackingId);
    setCancelError("");
    setCancelSuccess("");

    try {
      const response = await fetch(
        `${apiBaseUrl}/parcels/${encodeURIComponent(parcel._id)}/cancel`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const result = await readResponseJson(response);

      if (
        !response.ok ||
        !result ||
        typeof result !== "object" ||
        result.success !== true
      ) {
        throw new Error(result?.message || "Unable to cancel this parcel.");
      }

      const updatedParcel = result.data?.parcel;

      if (!updatedParcel?._id) {
        throw new Error("The server did not return the updated parcel.");
      }

      setParcels((currentParcels) =>
        currentParcels.map((currentParcel) =>
          currentParcel._id === updatedParcel._id
            ? { ...currentParcel, ...updatedParcel }
            : currentParcel
        )
      );
      setCancelSuccess(
        result.message || `Parcel ${trackingId} was cancelled successfully.`
      );
    } catch (error) {
      setCancelError(getReadableError(error, "Unable to cancel this parcel."));
    } finally {
      cancellingParcelId.current = null;
      setCancellingTrackingId("");
    }
  }

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="page-container content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Customer workspace</p>
          <h1>My parcels</h1>
          <p>Review your shipments and their latest status.</p>
        </div>
        <span className="parcel-count">{parcels.length} parcels</span>
      </div>

      <label className="parcels-filter form-field">
        <span>Filter by status</span>
        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setCancelSuccess("");
            setCancelError("");
          }}
          disabled={isLoading || parcels.length === 0}
        >
          {parcelStatuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>

      {isLoading && <p role="status">Loading your parcels...</p>}
      {loadError && <p className="form-error" role="alert">{loadError}</p>}
      {cancelError && <p className="form-error" role="alert">{cancelError}</p>}
      {cancelSuccess && (
        <p className="success-message" role="status">{cancelSuccess}</p>
      )}
      {cancellingTrackingId && (
        <p role="status">Cancelling parcel {cancellingTrackingId}...</p>
      )}

      {!isLoading && !loadError && parcels.length === 0 && (
        <p role="status">You have no parcels yet.</p>
      )}

      {!isLoading &&
        !loadError &&
        parcels.length > 0 &&
        filteredParcels.length === 0 && (
          <p role="status">No parcels match this status filter.</p>
        )}

      {!isLoading && !loadError && filteredParcels.length > 0 && (
        <section className="parcel-grid" aria-label="Your parcels">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
}

export default MyParcelsPage;
