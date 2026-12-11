
interface ValidationResult {
  isValid: boolean;
  message: string;
}

export const validateBookingInput = (
  quantity: number,
  availableSeats: number
): ValidationResult => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return {
      isValid: false,
      message: "Ticket quantity must be a whole number greater than zero"
    };
  }

  if (quantity > availableSeats) {
    return {
      isValid: false,
      message: "Not enough available seats"
    };
  }

  return {
    isValid: true,
    message: "Booking quantity is valid"
  };
};
