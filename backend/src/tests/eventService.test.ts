
import Event from "../models/event";
import {
  createEvent,
  getAllEvents,
  searchEvents,
  updateEvent,
  deleteEvent
} from "../services/eventService";

jest.mock("../models/event", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn(),
    find: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn()
  }
}));

const validEvent = {
  eventCode: "EVT001",
  name: "Music Concert",
  venue: "Ahmedabad",
  category: "Music",
  dateTime: "2027-01-15T18:00:00.000Z",
  ticketPrice: 500,
  availableSeats: 100
};

describe("Event Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create an event with valid details", async () => {
    (Event.findOne as jest.Mock).mockResolvedValue(null);
    (Event.create as jest.Mock).mockResolvedValue(validEvent);

    const result = await createEvent(validEvent);

    expect(Event.findOne).toHaveBeenCalledWith({ eventCode: "EVT001" });
    expect(Event.create).toHaveBeenCalled();
    expect(result).toEqual(validEvent);
  });

  it("should reject duplicate event codes", async () => {
    (Event.findOne as jest.Mock).mockResolvedValue(validEvent);

    await expect(createEvent(validEvent)).rejects.toThrow(
      "Event code already exists"
    );

    expect(Event.create).not.toHaveBeenCalled();
  });

  it("should reject invalid event details", async () => {
    await expect(
      createEvent({ ...validEvent, name: "" })
    ).rejects.toThrow("Event name is required");

    expect(Event.create).not.toHaveBeenCalled();
  });

  it("should return all events sorted by date", async () => {
    const events = [validEvent];
    const sort = jest.fn().mockResolvedValue(events);
    (Event.find as jest.Mock).mockReturnValue({ sort });

    const result = await getAllEvents();

    expect(Event.find).toHaveBeenCalled();
    expect(sort).toHaveBeenCalledWith({ dateTime: 1 });
    expect(result).toEqual(events);
  });

  it("should search events by name, venue, category or event code", async () => {
    const events = [validEvent];
    const sort = jest.fn().mockResolvedValue(events);
    (Event.find as jest.Mock).mockReturnValue({ sort });

    const result = await searchEvents("music");

    expect(Event.find).toHaveBeenCalledWith({
      $or: [
        { name: { $regex: "music", $options: "i" } },
        { venue: { $regex: "music", $options: "i" } },
        { category: { $regex: "music", $options: "i" } },
        { eventCode: { $regex: "music", $options: "i" } }
      ]
    });
    expect(result).toEqual(events);
  });

  it("should update an event", async () => {
    (Event.findByIdAndUpdate as jest.Mock).mockResolvedValue(validEvent);

    const result = await updateEvent("event123", {
      name: "Updated Concert"
    });

    expect(Event.findByIdAndUpdate).toHaveBeenCalledWith(
      "event123",
      { name: "Updated Concert" },
      { new: true, runValidators: true }
    );
    expect(result).toEqual(validEvent);
  });

  it("should reject an empty update", async () => {
    await expect(updateEvent("event123", {})).rejects.toThrow(
      "At least one field is required to update"
    );
  });

  it("should delete an event", async () => {
    (Event.findByIdAndDelete as jest.Mock).mockResolvedValue(validEvent);

    const result = await deleteEvent("event123");

    expect(Event.findByIdAndDelete).toHaveBeenCalledWith("event123");
    expect(result).toEqual(validEvent);
  });
});
