
import mongoose from "mongoose";
import Booking from "../models/booking";
import Event from "../models/event";
import {
  bookTickets,
  cancelBooking,
  getMyBookings
} from "../services/bookingService";

jest.mock("../models/booking", () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findById: jest.fn(),
    findOneAndUpdate: jest.fn(),
    find: jest.fn()
  }
}));

jest.mock("../models/event", () => ({
  __esModule: true,
  default: {
    findById: jest.fn(),
    findOneAndUpdate: jest.fn(),
    updateOne: jest.fn()
  }
}));

const futureDate = new Date("2027-01-15T18:00:00.000Z");

const mockEvent = {
  _id: "event123",
  dateTime: futureDate,
  ticketPrice: 500,
  availableSeats: 10
};

const mockBooking = {
  _id: "booking123",
  user: { toString: () => "user123" },
  event: "event123",
  tickets: 2,
  totalPrice: 1000,
  status: "confirmed"
};

const createMockSession = () => {
  const session = {
    withTransaction: jest.fn(async (callback: () => Promise<unknown>) =>
      callback()
    ),
    endSession: jest.fn().mockResolvedValue(undefined)
  };

  jest.spyOn(mongoose, "startSession").mockResolvedValue(session as any);

  return session;
};

describe("Booking Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // BOOKING TESTS

  it("should book tickets and calculate the total price", async () => {
    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);

    (Event.findOneAndUpdate as jest.Mock).mockResolvedValue({
      ...mockEvent,
      availableSeats: 8
    });

    (Booking.create as jest.Mock).mockResolvedValue(mockBooking);

    const result = await bookTickets("event123", "user123", 2);

    expect(Event.findOneAndUpdate).toHaveBeenCalled();
    expect(Booking.create).toHaveBeenCalledWith(
      expect.objectContaining({
        user: "user123",
        event: "event123",
        tickets: 2,
        totalPrice: 1000,
        status: "confirmed"
      })
    );

    expect(result).toEqual(mockBooking);
  });

  it("should reject booking for a past event", async () => {
    (Event.findById as jest.Mock).mockResolvedValue({
      ...mockEvent,
      dateTime: new Date("2020-01-01")
    });

    await expect(
      bookTickets("event123", "user123", 2)
    ).rejects.toThrow("Past events cannot be booked");

    expect(Booking.create).not.toHaveBeenCalled();
  });

  it("should reject booking when requested tickets exceed available seats", async () => {
    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);

    await expect(
      bookTickets("event123", "user123", 20)
    ).rejects.toThrow("Not enough available seats");

    expect(Event.findOneAndUpdate).not.toHaveBeenCalled();
    expect(Booking.create).not.toHaveBeenCalled();
  });

  it("should reject booking if seats become unavailable during the booking process", async () => {
    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);
    (Event.findOneAndUpdate as jest.Mock).mockResolvedValue(null);

    await expect(
      bookTickets("event123", "user123", 2)
    ).rejects.toThrow(
      "Not enough available seats or event has started"
    );

    expect(Booking.create).not.toHaveBeenCalled();
  });

  it("should restore seats if booking creation fails", async () => {
    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);
    (Event.findOneAndUpdate as jest.Mock).mockResolvedValue(mockEvent);
    (Booking.create as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(
      bookTickets("event123", "user123", 2)
    ).rejects.toThrow("Database error");

    expect(Event.updateOne).toHaveBeenCalledWith(
      { _id: "event123" },
      { $inc: { availableSeats: 2 } }
    );
  });

  // CANCELLATION TESTS

  it("should reject cancellation by another user", async () => {
    (Booking.findById as jest.Mock).mockResolvedValue(mockBooking);

    await expect(
      cancelBooking("booking123", "another-user")
    ).rejects.toThrow(
      "You are not allowed to cancel this booking"
    );

    expect(Booking.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("should reject cancellation when booking does not exist", async () => {
    (Booking.findById as jest.Mock).mockResolvedValue(null);

    await expect(
      cancelBooking("booking123", "user123")
    ).rejects.toThrow("Booking not found");
  });

  it("should reject cancellation when already cancelled", async () => {
    (Booking.findById as jest.Mock).mockResolvedValue({
      ...mockBooking,
      status: "cancelled"
    });

    await expect(
      cancelBooking("booking123", "user123")
    ).rejects.toThrow("Booking is already cancelled");
  });

  it("should reject cancellation after the event starts", async () => {
    (Booking.findById as jest.Mock).mockResolvedValue(mockBooking);

    (Event.findById as jest.Mock).mockResolvedValue({
      ...mockEvent,
      dateTime: new Date("2020-01-01")
    });

    await expect(
      cancelBooking("booking123", "user123")
    ).rejects.toThrow(
      "Bookings cannot be cancelled after the event starts"
    );

    expect(Booking.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("should cancel a booking and restore seats in a transaction", async () => {
    const session = createMockSession();

    (Booking.findById as jest.Mock).mockResolvedValue(mockBooking);
    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);

    (Booking.findOneAndUpdate as jest.Mock).mockResolvedValue({
      ...mockBooking,
      status: "cancelled"
    });

    (Event.updateOne as jest.Mock).mockResolvedValue({
      matchedCount: 1,
      modifiedCount: 1
    });

    const result = await cancelBooking("booking123", "user123");

    expect(session.withTransaction).toHaveBeenCalled();

    expect(Booking.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: "booking123",
        user: "user123",
        status: "confirmed"
      },
      { $set: { status: "cancelled" } },
      { new: true, session }
    );

    expect(Event.updateOne).toHaveBeenCalledWith(
      {
        _id: "event123",
        dateTime: { $gt: expect.any(Date) }
      },
      { $inc: { availableSeats: 2 } },
      { session }
    );

    expect(session.endSession).toHaveBeenCalled();
    expect(result.status).toBe("cancelled");
  });

  it("should reject a second concurrent cancellation", async () => {
    createMockSession();

    (Booking.findById as jest.Mock).mockResolvedValue(mockBooking);
    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);
    (Booking.findOneAndUpdate as jest.Mock).mockResolvedValue(null);

    await expect(
      cancelBooking("booking123", "user123")
    ).rejects.toThrow("Booking is already cancelled");

    expect(Event.updateOne).not.toHaveBeenCalled();
  });

  it("should fail cancellation if restoring event seats fails", async () => {
    createMockSession();

    (Booking.findById as jest.Mock).mockResolvedValue(mockBooking);
    (Event.findById as jest.Mock).mockResolvedValue(mockEvent);

    (Booking.findOneAndUpdate as jest.Mock).mockResolvedValue({
      ...mockBooking,
      status: "cancelled"
    });

    (Event.updateOne as jest.Mock).mockResolvedValue({
      matchedCount: 0,
      modifiedCount: 0
    });

    await expect(
      cancelBooking("booking123", "user123")
    ).rejects.toThrow(
      "Event could not be updated during cancellation"
    );
  });

  // MY BOOKINGS TEST

  it("should retrieve the current user's bookings", async () => {
    const sort = jest.fn().mockResolvedValue([mockBooking]);
    const populate = jest.fn().mockReturnValue({ sort });

    (Booking.find as jest.Mock).mockReturnValue({ populate });

    const result = await getMyBookings("user123");

    expect(Booking.find).toHaveBeenCalledWith({
      user: "user123"
    });

    expect(populate).toHaveBeenCalledWith("event");
    expect(result).toEqual([mockBooking]);
  });
});
