
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";

import {
  bookTickets,
  getMyBookings,
  cancelBooking
} from "../services/bookingService";

jest.mock("../services/bookingService", () => ({
  bookTickets: jest.fn(),
  getMyBookings: jest.fn(),
  cancelBooking: jest.fn()
}));

const createToken = (role: "user" | "admin" = "user") =>
  jwt.sign(
    { userId: "test-user-123", role },
    process.env.JWT_SECRET || "test-secret-key"
  );

const mockBooking = {
  _id: "booking123",
  user: "test-user-123",
  event: "event123",
  tickets: 2,
  totalPrice: 1000,
  status: "confirmed"
};

describe("Booking API Routes", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key";
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // BOOK TICKETS

  it("should reject booking without authentication", async () => {
    const response = await request(app)
      .post("/api/events/event123/book")
      .send({ quantity: 2 });

    expect(response.status).toBe(401);
  });

  it("should allow an authenticated user to book tickets", async () => {
    (bookTickets as jest.Mock).mockResolvedValue(mockBooking);

    const response = await request(app)
      .post("/api/events/event123/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ quantity: 2 });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Tickets booked successfully");

    expect(bookTickets).toHaveBeenCalledWith(
      "event123",
      "test-user-123",
      2
    );
  });

  it("should return 404 when the event does not exist", async () => {
    (bookTickets as jest.Mock).mockRejectedValue(
      new Error("Event not found")
    );

    const response = await request(app)
      .post("/api/events/missing-event/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ quantity: 2 });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Event not found");
  });

  it("should reject booking for a past event", async () => {
    (bookTickets as jest.Mock).mockRejectedValue(
      new Error("Past events cannot be booked")
    );

    const response = await request(app)
      .post("/api/events/event123/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ quantity: 2 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Past events cannot be booked");
  });

  it("should reject booking when seats are unavailable", async () => {
    (bookTickets as jest.Mock).mockRejectedValue(
      new Error("Not enough available seats")
    );

    const response = await request(app)
      .post("/api/events/event123/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ quantity: 20 });

    expect(response.status).toBe(400);
  });

  // MY BOOKINGS

  it("should reject viewing bookings without authentication", async () => {
    const response = await request(app)
      .get("/api/bookings/me");

    expect(response.status).toBe(401);
  });

  it("should return the authenticated user's bookings", async () => {
    (getMyBookings as jest.Mock).mockResolvedValue([mockBooking]);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${createToken()}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);

    expect(getMyBookings).toHaveBeenCalledWith("test-user-123");
  });

  // CANCEL BOOKING

  it("should reject cancellation without authentication", async () => {
    const response = await request(app)
      .post("/api/bookings/booking123/cancel");

    expect(response.status).toBe(401);
  });

  it("should allow a user to cancel their booking", async () => {
    (cancelBooking as jest.Mock).mockResolvedValue({
      ...mockBooking,
      status: "cancelled"
    });

    const response = await request(app)
      .post("/api/bookings/booking123/cancel")
      .set("Authorization", `Bearer ${createToken()}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Booking cancelled successfully");

    expect(cancelBooking).toHaveBeenCalledWith(
      "booking123",
      "test-user-123"
    );
  });

  it("should reject cancellation by another user", async () => {
    (cancelBooking as jest.Mock).mockRejectedValue(
      new Error("You are not allowed to cancel this booking")
    );

    const response = await request(app)
      .post("/api/bookings/booking123/cancel")
      .set("Authorization", `Bearer ${createToken()}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe(
      "You are not allowed to cancel this booking"
    );
  });

  it("should return 404 when the booking does not exist", async () => {
    (cancelBooking as jest.Mock).mockRejectedValue(
      new Error("Booking not found")
    );

    const response = await request(app)
      .post("/api/bookings/missing-booking/cancel")
      .set("Authorization", `Bearer ${createToken()}`);

    expect(response.status).toBe(404);
  });

  it("should reject cancellation when the booking is already cancelled", async () => {
    (cancelBooking as jest.Mock).mockRejectedValue(
      new Error("Booking is already cancelled")
    );

    const response = await request(app)
      .post("/api/bookings/booking123/cancel")
      .set("Authorization", `Bearer ${createToken()}`);

    expect(response.status).toBe(400);
  });
});
