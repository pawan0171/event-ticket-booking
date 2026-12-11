
export interface Booking {
  _id: string;
  tickets: number;
  totalPrice: number;
  bookingDate: string;
  status: "confirmed" | "cancelled";
  event: {
    _id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
  } | null;
}
