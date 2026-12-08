import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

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

function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState("");
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubError, setHubError] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");
  const [bookingError, setBookingError] = useState("");
  const [bookingResult, setBookingResult] = useState(null);
  const [isBooking, setIsBooking] = useState(false);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const multiplier = serviceType === "express" ? 1.5 : 1;
  const estimate = Math.round((50 + 20 * Number(weightKg)) * multiplier);

  useEffect(() => {
    if (!token) {
      return;
    }

    const controller = new AbortController();

    async function loadHubs() {
      setHubsLoading(true);
      setHubError("");

      if (!apiBaseUrl) {
        setHubError("Hub service is not configured. Please contact support.");
        setHubsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${apiBaseUrl}/hubs`, {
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
          throw new Error(result?.message || "Unable to load operational hubs.");
        }

        if (!Array.isArray(result.data?.hubs)) {
          throw new Error("The server returned an invalid hub list.");
        }

        setHubs(result.data.hubs.filter((hub) => hub?.isOperational === true));
      } catch (error) {
        if (error.name !== "AbortError") {
          setHubError(
            getReadableError(error, "Unable to load operational hubs.")
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();

    return () => controller.abort();
  }, [token, logout, navigate]);

  function clearBookingFeedback() {
    setBookingError("");
    setBookingResult(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isBooking) {
      return;
    }

    clearBookingFeedback();

    if (!token) {
      logout();
      navigate("/", { replace: true });
      return;
    }

    const numericWeight = Number(weightKg);

    if (!originHubId) {
      setBookingError("Select an operational origin hub.");
      return;
    }

    if (!destinationCity.trim()) {
      setBookingError("Enter a destination city.");
      return;
    }

    if (
      !Number.isFinite(numericWeight) ||
      numericWeight < 0.1 ||
      numericWeight > 30
    ) {
      setBookingError("Weight must be between 0.1 kg and 30 kg.");
      return;
    }

    if (!["standard", "express"].includes(serviceType)) {
      setBookingError("Select a valid service type.");
      return;
    }

    if (!apiBaseUrl) {
      setBookingError("Booking service is not configured. Please contact support.");
      return;
    }

    setIsBooking(true);

    try {
      const response = await fetch(`${apiBaseUrl}/parcels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        }),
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
        throw new Error(result?.message || "Unable to book the parcel.");
      }

      const trackingId = result.data?.trackingId;

      if (typeof trackingId !== "string" || !trackingId) {
        throw new Error("The server did not return a parcel tracking ID.");
      }

      setBookingResult({
        trackingId,
        charge: result.data?.parcel?.charge,
      });
    } catch (error) {
      setBookingError(getReadableError(error, "Unable to book the parcel."));
    } finally {
      setIsBooking(false);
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
          <h1>Book a parcel</h1>
          <p>Enter your shipment details to see an estimated delivery charge.</p>
        </div>
        <span className="heading-icon" aria-hidden="true">
          +
        </span>
      </div>

      <section className="panel booking-panel">
        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <label className="form-field">
              <span>Origin Hub</span>
              <select
                value={originHubId}
                onChange={(event) => {
                  setOriginHubId(event.target.value);
                  clearBookingFeedback();
                }}
                disabled={hubsLoading || hubs.length === 0 || isBooking}
                required
              >
                <option value="">
                  {hubsLoading
                    ? "Loading operational hubs..."
                    : "Select an operational hub"}
                </option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Destination City</span>
              <input
                type="text"
                placeholder="e.g. Surat"
                value={destinationCity}
                onChange={(event) => {
                  setDestinationCity(event.target.value);
                  clearBookingFeedback();
                }}
                required
              />
            </label>

            <label className="form-field">
              <span>Weight (kg)</span>
              <input
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(event) => {
                  setWeightKg(event.target.value);
                  clearBookingFeedback();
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
                  clearBookingFeedback();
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

          {hubsLoading && (
            <p role="status">Loading operational hubs...</p>
          )}

          {hubError && <p className="form-error" role="alert">{hubError}</p>}

          {!hubsLoading && !hubError && hubs.length === 0 && (
            <p role="status">No operational hubs are available right now.</p>
          )}

          {bookingError && (
            <p className="form-error" role="alert">{bookingError}</p>
          )}

          {bookingResult && (
            <p className="success-message" role="status">
              Parcel booked successfully. Tracking ID:{" "}
              <strong>{bookingResult.trackingId}</strong>
              {typeof bookingResult.charge === "number" &&
                ` · Confirmed charge: ₹${bookingResult.charge}`}
            </p>
          )}

          <button
            className="button button-primary"
            type="submit"
            disabled={isBooking || hubsLoading || hubs.length === 0}
          >
            {isBooking ? "Booking..." : "Book Parcel"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default BookParcelPage;
