
import Event from "../models/event";
import { addSeatsToEvent } from "../services/eventService";

jest.mock("../models/event", () => ({
  __esModule: true,
  default: {
    findByIdAndUpdate: jest.fn()
  }
}));

describe("Add Seats to Event", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should add seats to an existing event", async () => {
    (Event.findByIdAndUpdate as jest.Mock).mockResolvedValue({
      _id: "event123",
      availableSeats: 150
    });

    const result = await addSeatsToEvent("event123", 50);

    expect(Event.findByIdAndUpdate).toHaveBeenCalledWith(
      "event123",
      { $inc: { availableSeats: 50 } },
      { new: true, runValidators: true }
    );
    expect(result.availableSeats).toBe(150);
  });

  it("should reject zero seats", async () => {
    await expect(addSeatsToEvent("event123", 0))
      .rejects.toThrow("Seats must be a positive whole number");
  });

  it("should reject decimal seats", async () => {
    await expect(addSeatsToEvent("event123", 2.5))
      .rejects.toThrow("Seats must be a positive whole number");
  });

  it("should reject negative seats", async () => {
    await expect(addSeatsToEvent("event123", -5))
      .rejects.toThrow("Seats must be a positive whole number");
  });

  it("should reject when the event does not exist", async () => {
    (Event.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

    await expect(addSeatsToEvent("missing123", 10))
      .rejects.toThrow("Event not found");
  });
});
