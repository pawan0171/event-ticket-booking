
import { Request, Response } from "express";
import {
  bookTickets,
  getMyBookings,
  cancelBooking
} from "../services/bookingService";

export const book = async (req: Request, res: Response): Promise<void> => {
  const eventId = req.params.id;

  if (typeof eventId !== "string" || !eventId.trim()) {
    res.status(400).json({ message: "Valid event ID is required" });
    return;
  }

  try {
    const userId = res.locals.user.userId;
    const booking = await bookTickets(
      eventId,
      userId,
      req.body.quantity
    );

    res.status(201).json({
      message: "Tickets booked successfully",
      booking
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Booking failed";

    if (message === "Event not found") {
      res.status(404).json({ message });
      return;
    }

    if (message === "Past events cannot be booked") {
      res.status(400).json({ message });
      return;
    }

    res.status(400).json({ message });
  }
};

export const myBookings = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookings = await getMyBookings(res.locals.user.userId);
    res.status(200).json({ bookings });
  } catch {
    res.status(500).json({ message: "Could not retrieve bookings" });
  }
};

export const cancel = async (
  req: Request,
  res: Response
): Promise<void> => {
  const bookingId = req.params.id;

  if (typeof bookingId !== "string" || !bookingId.trim()) {
    res.status(400).json({ message: "Valid booking ID is required" });
    return;
  }

  try {
    const booking = await cancelBooking(
      bookingId,
      res.locals.user.userId
    );

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cancellation failed";

    if (message === "Booking not found" || message === "Event not found") {
      res.status(404).json({ message });
      return;
    }

    if (message === "You are not allowed to cancel this booking") {
      res.status(403).json({ message });
      return;
    }

    res.status(400).json({ message });
  }
};
