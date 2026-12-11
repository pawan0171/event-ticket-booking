
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import api from "../services/api";
import type { Booking } from "../types/booking";
import { useAuth } from "../context/AuthContext";

function MyBookings() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get<{ bookings: Booking[] }>("/bookings/me");
      setBookings(response.data.bookings);
      setError("");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Could not load bookings");
      } else {
        setError("Could not load bookings");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void fetchBookings();
    } else {
      setLoading(false);
    }
  }, [user, fetchBookings]);

  const handleCancel = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      setMessage("Booking cancelled successfully.");
      await fetchBookings();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Cancellation failed");
      } else {
        setMessage("Cancellation failed");
      }
    }
  };

  if (!user) {
    return (
      <main className="bookings-container">
        <h1>My Bookings</h1>
        <p>Please <Link to="/login">login</Link> to view your bookings.</p>
      </main>
    );
  }

  return (
    <main className="bookings-container">
      <header className="bookings-header">
        <h1>My Bookings</h1>
        <Link to="/events">Browse Events</Link>
      </header>

      {message && <p className="notice">{message}</p>}
      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <p>You haven't booked any tickets yet.</p>
      ) : (
        <section className="booking-list">
          {bookings.map((booking) => {
            const event = booking.event;
            const canCancel =
              booking.status === "confirmed" &&
              event !== null &&
              new Date(event.dateTime).getTime() > Date.now();

            return (
              <article className="booking-card" key={booking._id}>
                <div className="booking-card-header">
                  <h2>{event?.name || "Event unavailable"}</h2>
                  <span className={`booking-status ${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                {event && (
                  <>
                    <p><strong>Event Code:</strong> {event.eventCode}</p>
                    <p><strong>Venue:</strong> {event.venue}</p>
                    <p><strong>Category:</strong> {event.category}</p>
                    <p>
                      <strong>Event Date:</strong>{" "}
                      {new Date(event.dateTime).toLocaleString()}
                    </p>
                  </>
                )}

                <p><strong>Tickets:</strong> {booking.tickets}</p>
                <p><strong>Total Paid:</strong> ₹{booking.totalPrice}</p>
                <p>
                  <strong>Booking Date:</strong>{" "}
                  {new Date(booking.bookingDate).toLocaleString()}
                </p>

                {canCancel && (
                  <button
                    className="cancel-button"
                    onClick={() => void handleCancel(booking._id)}
                  >
                    Cancel Booking
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default MyBookings;
