
import { useEffect, useState } from "react";
import axios from "axios";
import api from "../services/api";
import type { Event } from "../types/event";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

function Events() {
  const { user } = useAuth();

  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");

  const fetchEvents = async (searchTerm = "") => {
    try {
      setLoading(true);
      const endpoint = searchTerm
        ? `/events/search?q=${encodeURIComponent(searchTerm)}`
        : "/events";

      const response = await api.get<{ events: Event[] }>(endpoint);
      setEvents(response.data.events);
      setError("");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Could not load events");
      } else {
        setError("Could not load events");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchEvents();
  }, []);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void fetchEvents(search.trim());
  };

  const handleBooking = async (eventId: string) => {
    if (!user) {
      setMessage("Please log in before booking tickets.");
      return;
    }

    const quantity = quantities[eventId] || 1;

    try {
      await api.post(`/events/${eventId}/book`, { quantity });
      setMessage("Tickets booked successfully!");
      await fetchEvents(search.trim());
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "Booking failed");
      } else {
        setMessage("Booking failed");
      }
    }
  };

  const updateQuantity = (eventId: string, value: number) => {
    setQuantities((previous) => ({
      ...previous,
      [eventId]: value
    }));
  };

  return (
    <main className="events-container">
      <header className="events-header">
        <div>
          <h1>Discover Events</h1>
          <p>Find your next experience.</p>
        </div>

        <nav>
          {user ? (
            <>
              <span>Hi, {user.name}</span>
              <Link to="/bookings">My Bookings</Link>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search by event, venue, category or code"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
        <button
          type="button"
          onClick={() => {
            setSearch("");
            void fetchEvents();
          }}
        >
          Clear
        </button>
      </form>

      {message && <p className="notice">{message}</p>}
      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading events...</p>
      ) : events.length === 0 ? (
        <p>No events found.</p>
      ) : (
        <section className="event-grid">
          {events.map((event) => {
            const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
            const quantity = quantities[event._id] || 1;
            const canBook = !hasStarted && event.availableSeats > 0;

            return (
              <article className="event-card" key={event._id}>
                <span className="event-category">{event.category}</span>
                <h2>{event.name}</h2>
                <p><strong>Event Code:</strong> {event.eventCode}</p>
                <p><strong>Venue:</strong> {event.venue}</p>
                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(event.dateTime).toLocaleString()}
                </p>
                <p><strong>Ticket Price:</strong> ₹{event.ticketPrice}</p>
                <p><strong>Available Seats:</strong> {event.availableSeats}</p>

                {canBook ? (
                  <>
                    <label htmlFor={`quantity-${event._id}`}>
                      Tickets
                    </label>
                    <input
                      id={`quantity-${event._id}`}
                      type="number"
                      min="1"
                      max={event.availableSeats}
                      value={quantity}
                      onChange={(e) =>
                        updateQuantity(event._id, Number(e.target.value))
                      }
                    />
                    <button
                      type="button"
                      disabled={
                        !Number.isInteger(quantity) ||
                        quantity < 1 ||
                        quantity > event.availableSeats
                      }
                      onClick={() => void handleBooking(event._id)}
                    >
                      Book Tickets
                    </button>
                  </>
                ) : (
                  <button type="button" disabled>
                    {hasStarted ? "Event Started" : "Sold Out"}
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

export default Events;
