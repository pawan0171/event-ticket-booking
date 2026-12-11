
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";
import {
  getAllEvents,
  createEvent,
  addSeatsToEvent
} from "../services/eventService";

jest.mock("../services/eventService", () => ({
  getAllEvents: jest.fn(),
  createEvent: jest.fn(),
  searchEvents: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
  addSeatsToEvent: jest.fn()
}));

const createToken = (role: "user" | "admin") =>
  jwt.sign(
    { userId: "test-user-123", role },
    process.env.JWT_SECRET || "test-secret-key"
  );

describe("Event API Routes", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key";
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return all events", async () => {
    (getAllEvents as jest.Mock).mockResolvedValue([
      { eventCode: "EVT001", name: "Music Concert" }
    ]);

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  it("should reject event creation without a token", async () => {
    const response = await request(app)
      .post("/api/events")
      .send({ name: "Music Concert" });

    expect(response.status).toBe(401);
  });

  it("should reject event creation by a normal user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${createToken("user")}`)
      .send({ name: "Music Concert" });

    expect(response.status).toBe(403);
  });

  it("should allow an admin to create an event", async () => {
    (createEvent as jest.Mock).mockResolvedValue({
      eventCode: "EVT001",
      name: "Music Concert"
    });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({
        eventCode: "EVT001",
        name: "Music Concert",
        venue: "Ahmedabad",
        category: "Music",
        dateTime: "2027-01-15T18:00:00.000Z",
        ticketPrice: 500,
        availableSeats: 100
      });

    expect(response.status).toBe(201);
    expect(createEvent).toHaveBeenCalled();
  });

  it("should allow an admin to add seats", async () => {
    (addSeatsToEvent as jest.Mock).mockResolvedValue({
      _id: "event123",
      availableSeats: 150
    });

    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(addSeatsToEvent).toHaveBeenCalledWith("event123", 50);
  });
});
