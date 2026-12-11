
import { validateBookingInput } from "../validators/bookingValidator";

describe("Booking Validation", () => {
  it("should accept a valid ticket quantity", () => {
    const result = validateBookingInput(2, 10);
    expect(result.isValid).toBe(true);
  });

  it("should reject zero tickets", () => {
    const result = validateBookingInput(0, 10);
    expect(result.isValid).toBe(false);
  });

  it("should reject negative ticket quantity", () => {
    const result = validateBookingInput(-2, 10);
    expect(result.isValid).toBe(false);
  });

  it("should reject decimal ticket quantity", () => {
    const result = validateBookingInput(1.5, 10);
    expect(result.isValid).toBe(false);
  });

  it("should reject quantity greater than available seats", () => {
    const result = validateBookingInput(11, 10);
    expect(result.isValid).toBe(false);
  });

  it("should reject booking when no seats are available", () => {
    const result = validateBookingInput(1, 0);
    expect(result.isValid).toBe(false);
  });
});
