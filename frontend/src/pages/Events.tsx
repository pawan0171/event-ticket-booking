
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { CalendarDays, MapPin, Search, Ticket, Clock } from "lucide-react";
import api from "../services/api";
import type { Event } from "../types/event";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

function Events() {
  const { user } = useAuth();

  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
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

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(events.map((event) => event.category))).sort()],
    [events]
  );

  const filteredEvents = useMemo(
    () =>
      activeCategory === "All"
        ? events
        : events.filter((event) => event.category === activeCategory),
    [events, activeCategory]
  );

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
    <main className="discovery-page">
      <section className="discovery-hero">
        <div>
          <span className="hero-label">FIND YOUR NEXT EXPERIENCE</span>
          <h1>Discover something<br />worth remembering.</h1>
          <p>Explore events, find your people, and make your next plan.</p>
        </div>
        <div className="discovery-hero-mark" aria-hidden="true">✳</div>
      </section>

      <section className="discovery-toolbar">
        <div className="discovery-heading">
          <div>
            <span className="section-eyebrow">THE EVENT COLLECTION</span>
            <h2>Explore events</h2>
          </div>
          <span className="event-count">
            {events.length} {events.length === 1 ? "event" : "events"}
          </span>
        </div>

        <form className="discovery-search" onSubmit={handleSearch}>
          <Search size={20} />
          <input
            type="search"
            placeholder="Search events, venues, categories or codes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
          {search && (
            <button
              className="clear-search"
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
                void fetchEvents();
              }}
            >
              Clear
            </button>
          )}
        </form>

        <div className="category-filter" aria-label="Filter events by category">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={activeCategory === category ? "category-chip active" : "category-chip"}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {message && (
        <div className="discovery-message" role="status">
          {message}
          {!user && <Link to="/login"> Log in</Link>}
          <button type="button" onClick={() => setMessage("")} aria-label="Dismiss message">×</button>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="discovery-empty">Loading events...</p>
      ) : filteredEvents.length === 0 ? (
        <div className="discovery-empty">
          <Ticket size={34} />
          <h3>No events found</h3>
          <p>Try another search or choose a different category.</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setActiveCategory("All");
              void fetchEvents();
            }}
          >
            View all events
          </button>
        </div>
      ) : (
        <section className="discovery-grid">
          {filteredEvents.map((event) => {
            const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
            const quantity = quantities[event._id] || 1;
            const canBook = !hasStarted && event.availableSeats > 0;

            return (
              <article className="discovery-card" key={event._id}>
                <div className="event-card-top">
                  <span className="event-category">{event.category}</span>
                  <span className={event.availableSeats > 0 ? "seats-label" : "seats-label sold"}>
                    {event.availableSeats > 0
                      ? `${event.availableSeats} seats left`
                      : "Sold out"}
                  </span>
                </div>

                <h3>{event.name}</h3>
                <span className="event-code">{event.eventCode}</span>

                <div className="event-details">
                  <p><MapPin size={16} /> {event.venue}</p>
                  <p>
                    <CalendarDays size={16} />
                    {new Date(event.dateTime).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </p>
                  <p>
                    <Clock size={16} />
                    {new Date(event.dateTime).toLocaleTimeString(undefined, {
                      hour: "numeric",
                      minute: "2-digit"
                    })}
                  </p>
                </div>

                <div className="event-card-bottom">
                  <div className="event-price">
                    <span>Ticket price</span>
                    <strong>₹{event.ticketPrice.toLocaleString("en-IN")}</strong>
                  </div>

                  {canBook ? (
                    <div className="event-booking">
                      <label htmlFor={`quantity-${event._id}`}>Tickets</label>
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
                        Book tickets
                      </button>
                    </div>
                  ) : (
                    <button className="unavailable-button" type="button" disabled>
                      {hasStarted ? "Event started" : "Sold out"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default Events;
