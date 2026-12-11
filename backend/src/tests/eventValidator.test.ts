
import { validateEventInput } from "../validators/eventValidators";

describe("Event Validation", () => {
  const validEvent = {
    eventCode: "EVT001",
    name: "Music Concert",
    venue: "Ahmedabad",
    category: "Music",
    dateTime: "2027-01-15T18:00:00.000Z",
    ticketPrice: 500,
    availableSeats: 100
  };

  it("should accept valid event details", () => {
    const result = validateEventInput(validEvent);
    expect(result.isValid).toBe(true);
  });

  it("should reject missing event name", () => {
    const result = validateEventInput({
      ...validEvent,
      name: ""
    });
    expect(result.isValid).toBe(false);
  });

  it("should reject invalid ticket price", () => {
    const result = validateEventInput({
      ...validEvent,
      ticketPrice: -100
    });
    expect(result.isValid).toBe(false);
  });

  it("should reject negative available seats", () => {
    const result = validateEventInput({
      ...validEvent,
      availableSeats: -5
    });
    expect(result.isValid).toBe(false);
  });

  it("should reject non-integer available seats", () => {
    const result = validateEventInput({
      ...validEvent,
      availableSeats: 10.5
    });
    expect(result.isValid).toBe(false);
  });

  it("should reject invalid event date", () => {
    const result = validateEventInput({
      ...validEvent,
      dateTime: "invalid-date"
    });
    expect(result.isValid).toBe(false);
  });
});
