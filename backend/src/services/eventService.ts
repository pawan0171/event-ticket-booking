import Event from "../models/event";
import { validateEventInput } from "../validators/eventValidators";

interface EventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  availableSeats: number;
}

export const createEvent = async (input: EventInput) => {
  const validation = validateEventInput(input);

  if (!validation.isValid) {
    throw new Error(validation.message);
  }

  const eventCode = input.eventCode.trim().toUpperCase();

  const existingEvent = await Event.findOne({ eventCode });

  if (existingEvent) {
    throw new Error("Event code already exists");
  }

  return Event.create({
    ...input,
    eventCode,
    dateTime: new Date(input.dateTime)
  });
};

export const getAllEvents = async () => {
  return Event.find().sort({ dateTime: 1 });
};

export const searchEvents = async (searchTerm: string) => {
  return Event.find({
    $or: [
      { name: { $regex: searchTerm, $options: "i" } },
      { venue: { $regex: searchTerm, $options: "i" } },
      { category: { $regex: searchTerm, $options: "i" } },
      { eventCode: { $regex: searchTerm, $options: "i" } }
    ]
  }).sort({ dateTime: 1 });
};

export const updateEvent = async (id: string, input: Partial<EventInput>) => {
  if (Object.keys(input).length === 0) {
    throw new Error("At least one field is required to update");
  }

  if (input.eventCode) {
    input.eventCode = input.eventCode.trim().toUpperCase();
  }

  return Event.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true
  });
};

export const addSeatsToEvent = async (
  eventId: string,
  seats: number
) => {
  if (!Number.isInteger(seats) || seats <= 0) {
    throw new Error("Seats must be a positive whole number");
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { availableSeats: seats } },
    { new: true, runValidators: true }
  );

  if (!event) {
    throw new Error("Event not found");
  }

  return event;
};

export const deleteEvent = async (id: string) => {
  return Event.findByIdAndDelete(id);
};