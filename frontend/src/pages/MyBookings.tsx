
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  MapPin,
  Ticket,
  Clock,
  ClipboardList,
  XCircle
} from "lucide-react";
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
  const [cancellingId, setCancellingId] = useState<string | null>(null);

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

    setMessage("");
    setError("");
    setCancellingId(bookingId);

    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      setMessage("Booking cancelled successfully.");
      await fetchBookings();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Cancellation failed");
      } else {
        setError("Cancellation failed");
      }
    } finally {
      setCancellingId(null);
    }
  };

  if (!user) {
    return (
      <main className="my-bookings-page">
        <section className="bookings-login-prompt">
          <Ticket size={40} />
          <h1>My Bookings</h1>
          <p>Please log in to view and manage your bookings.</p>
          <Link to="/login" className="bookings-primary-link">
            Login to Continue
          </Link>
        </section>
      </main>
    );
  }

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "cancelled"
  ).length;

  const totalTickets = bookings.reduce(
    (total, booking) => total + booking.tickets,
    0
  );

  return (
    <main className="my-bookings-page">

      <section className="my-bookings-hero">
        <div>
          <span className="bookings-eyebrow">YOUR EVENT JOURNEY</span>
          <h1>My Bookings</h1>
          <p>Keep track of your tickets and upcoming experiences.</p>
        </div>

        <Link to="/events" className="bookings-primary-link">
          Explore Events →
        </Link>
      </section>

      <section className="booking-stats">
        <article className="booking-stat-card">
          <div className="booking-stat-icon">
            <ClipboardList />
          </div>
          <div>
            <span>Total Bookings</span>
            <strong>{bookings.length}</strong>
          </div>
        </article>

        <article className="booking-stat-card">
          <div className="booking-stat-icon">
            <Ticket />
          </div>
          <div>
            <span>Confirmed Bookings</span>
            <strong>{confirmedCount}</strong>
          </div>
        </article>

        <article className="booking-stat-card">
          <div className="booking-stat-icon">
            <XCircle />
          </div>
          <div>
            <span>Cancelled Bookings</span>
            <strong>{cancelledCount}</strong>
          </div>
        </article>

        <article className="booking-stat-card">
          <div className="booking-stat-icon">
            <CalendarDays />
          </div>
          <div>
            <span>Total Tickets</span>
            <strong>{totalTickets}</strong>
          </div>
        </article>
      </section>

      {(message || error) && (
        <div className={error ? "booking-alert booking-error" : "booking-alert booking-success"}>
          <span>{error || message}</span>
          <button
            type="button"
            onClick={() => {
              setMessage("");
              setError("");
            }}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <section className="booking-history">
        <div className="booking-section-heading">
          <div>
            <span className="bookings-eyebrow">YOUR COLLECTION</span>
            <h2>Booking History</h2>
            <p>All your event reservations in one place.</p>
          </div>
          <span className="booking-total-label">
            {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
          </span>
        </div>

        {loading ? (
          <div className="booking-empty-state">
            <p>Loading your bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="booking-empty-state">
            <Ticket size={40} />
            <h3>No bookings yet</h3>
            <p>Your next great experience is waiting for you.</p>
            <Link to="/events" className="bookings-primary-link">
              Discover Events
            </Link>
          </div>
        ) : (
          <div className="booking-grid">
            {bookings.map((booking) => {
              const event = booking.event;

              const canCancel =
                booking.status === "confirmed" &&
                event !== null &&
                new Date(event.dateTime).getTime() > Date.now();

              return (
                <article className="my-booking-card" key={booking._id}>
                  <div className="my-booking-top">
                    <span className="booking-card-label">EVENT BOOKING</span>

                    <span className={`booking-status-badge ${booking.status}`}>
                      {booking.status}
                    </span>
                  </div>

                  <h3>{event?.name || "Event unavailable"}</h3>

                  {event ? (
                    <>
                      <span className="booking-event-code">
                        {event.eventCode}
                      </span>

                      <div className="booking-event-info">
                        <p>
                          <MapPin size={16} />
                          {event.venue}
                        </p>

                        <p>
                          <CalendarDays size={16} />
                          {new Date(event.dateTime).toLocaleDateString(
                            undefined,
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric"
                            }
                          )}
                        </p>

                        <p>
                          <Clock size={16} />
                          {new Date(event.dateTime).toLocaleTimeString(
                            undefined,
                            {
                              hour: "numeric",
                              minute: "2-digit"
                            }
                          )}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p className="booking-event-unavailable">
                      Event details are no longer available.
                    </p>
                  )}

                  <div className="booking-payment-details">
                    <div>
                      <span>Tickets</span>
                      <strong>{booking.tickets}</strong>
                    </div>

                    <div>
                      <span>Total Paid</span>
                      <strong>
                        ₹{booking.totalPrice.toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </div>

                  <div className="booking-date">
                    <span>Booked on</span>
                    <strong>
                      {new Date(booking.bookingDate).toLocaleDateString(
                        undefined,
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        }
                      )}
                    </strong>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      className="booking-cancel-action"
                      disabled={cancellingId === booking._id}
                      onClick={() => void handleCancel(booking._id)}
                    >
                      {cancellingId === booking._id
                        ? "Cancelling..."
                        : "Cancel Booking"}
                    </button>
                  )}

                  {booking.status === "cancelled" && (
                    <div className="booking-cancelled-note">
                      <XCircle size={16} />
                      This booking has been cancelled.
                    </div>
                  )}

                  {booking.status === "confirmed" && event &&
                    new Date(event.dateTime).getTime() <= Date.now() && (
                      <div className="booking-completed-note">
                        <CalendarDays size={16} />
                        This event has started.
                      </div>
                    )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default MyBookings;
