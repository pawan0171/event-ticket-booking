interface EventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  availableSeats: number;
}

interface ValidationResult {
  isValid: boolean;
  message: string;
}

export const validateEventInput = (
  event: EventInput
): ValidationResult => {
  if (!event.eventCode?.trim()) {
    return { isValid: false, message: "Event code is required" };
  }

  if (!event.name?.trim()) {
    return { isValid: false, message: "Event name is required" };
  }

  if (!event.venue?.trim()) {
    return { isValid: false, message: "Venue is required" };
  }

  if (!event.category?.trim()) {
    return { isValid: false, message: "Category is required" };
  }

  if (!event.dateTime || Number.isNaN(Date.parse(event.dateTime))) {
    return { isValid: false, message: "Valid event date is required" };
  }

  if (event.ticketPrice < 0 || !Number.isFinite(event.ticketPrice)) {
    return { isValid: false, message: "Ticket price cannot be negative" };
  }

  if (
    !Number.isInteger(event.availableSeats) ||
    event.availableSeats < 0
  ) {
    return {
      isValid: false,
      message: "Available seats must be a non-negative whole number"
    };
  }

  return { isValid: true, message: "Event details are valid" };
};