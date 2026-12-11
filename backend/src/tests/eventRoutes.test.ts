
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app";

import {
  getAllEvents,
  createEvent,
  searchEvents,
  updateEvent,
  deleteEvent,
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

const eventData = {
  eventCode: "EVT001",
  name: "Music Concert",
  venue: "Ahmedabad",
  category: "Music",
  dateTime: "2027-01-15T18:00:00.000Z",
  ticketPrice: 500,
  availableSeats: 100
};

describe("Event API Routes", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key";
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // PUBLIC EVENT ROUTES

  it("should return all events", async () => {
    (getAllEvents as jest.Mock).mockResolvedValue([
      { eventCode: "EVT001", name: "Music Concert" }
    ]);

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(getAllEvents).toHaveBeenCalled();
  });

  it("should search events", async () => {
    (searchEvents as jest.Mock).mockResolvedValue([
      { eventCode: "EVT001", name: "Music Concert" }
    ]);

    const response = await request(app)
      .get("/api/events/search")
      .query({ q: "Music" });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(searchEvents).toHaveBeenCalledWith("Music");
  });

  // AUTHENTICATION TESTS

  it("should reject event creation without a token", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(eventData);

    expect(response.status).toBe(401);
  });

  it("should reject an invalid token", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer invalid-token")
      .send(eventData);

    expect(response.status).toBe(403);
  });

  // ADMIN EVENT CREATION

  it("should reject event creation by a normal user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${createToken("user")}`)
      .send(eventData);

    expect(response.status).toBe(403);
  });

  it("should allow an admin to create an event", async () => {
    (createEvent as jest.Mock).mockResolvedValue(eventData);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send(eventData);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Event created successfully");
    expect(createEvent).toHaveBeenCalledWith(eventData);
  });

  it("should return conflict for duplicate event codes", async () => {
    (createEvent as jest.Mock).mockRejectedValue(
      new Error("Event code already exists")
    );

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send(eventData);

    expect(response.status).toBe(409);
  });

  // EVENT UPDATE

  it("should allow an admin to update an event", async () => {
    (updateEvent as jest.Mock).mockResolvedValue({
      ...eventData,
      name: "Updated Concert"
    });

    const response = await request(app)
      .put("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ name: "Updated Concert" });

    expect(response.status).toBe(200);
    expect(response.body.event.name).toBe("Updated Concert");
    expect(updateEvent).toHaveBeenCalledWith(
      "event123",
      { name: "Updated Concert" }
    );
  });

  it("should reject event updates by a normal user", async () => {
    const response = await request(app)
      .put("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("user")}`)
      .send({ name: "Updated Concert" });

    expect(response.status).toBe(403);
  });

  it("should return 404 when updating a missing event", async () => {
    (updateEvent as jest.Mock).mockResolvedValue(null);

    const response = await request(app)
      .put("/api/events/missing-event")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ name: "Updated Concert" });

    expect(response.status).toBe(404);
  });

  // EVENT DELETION

  it("should allow an admin to delete an event", async () => {
    (deleteEvent as jest.Mock).mockResolvedValue(eventData);

    const response = await request(app)
      .delete("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("admin")}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Event deleted successfully");
    expect(deleteEvent).toHaveBeenCalledWith("event123");
  });

  it("should reject event deletion by a normal user", async () => {
    const response = await request(app)
      .delete("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("user")}`);

    expect(response.status).toBe(403);
  });

  it("should return 404 when deleting a missing event", async () => {
    (deleteEvent as jest.Mock).mockResolvedValue(null);

    const response = await request(app)
      .delete("/api/events/missing-event")
      .set("Authorization", `Bearer ${createToken("admin")}`);

    expect(response.status).toBe(404);
  });

  // ADD SEATS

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

  it("should reject adding seats by a normal user", async () => {
    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .set("Authorization", `Bearer ${createToken("user")}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
  });

  it("should return 404 when adding seats to a missing event", async () => {
    (addSeatsToEvent as jest.Mock).mockRejectedValue(
      new Error("Event not found")
    );

    const response = await request(app)
      .post("/api/events/missing-event/add-seats")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ seats: 50 });

    expect(response.status).toBe(404);
  });
});
