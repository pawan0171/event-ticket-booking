
import mongoose from "mongoose";
import Booking from "../models/booking";
import Event from "../models/event";
import { validateBookingInput } from "../validators/bookingValidator";

export const bookTickets = async (
  eventId: string,
  userId: string,
  quantity: number
) => {
  const event = await Event.findById(eventId);

  if (!event) {
    throw new Error("Event not found");
  }

  if (new Date(event.dateTime).getTime() <= Date.now()) {
    throw new Error("Past events cannot be booked");
  }

  const validation = validateBookingInput(quantity, event.availableSeats);

  if (!validation.isValid) {
    throw new Error(validation.message);
  }

  // Atomically deduct seats so concurrent bookings cannot oversell.
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: new Date() },
      availableSeats: { $gte: quantity }
    },
    { $inc: { availableSeats: -quantity } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new Error("Not enough available seats or event has started");
  }

  const totalPrice = updatedEvent.ticketPrice * quantity;

  try {
    return await Booking.create({
      user: userId,
      event: eventId,
      tickets: quantity,
      totalPrice,
      bookingDate: new Date(),
      status: "confirmed"
    });
  } catch (error) {
    // Restore seats if creating the booking fails.
    await Event.updateOne(
      { _id: eventId },
      { $inc: { availableSeats: quantity } }
    );

    throw error;
  }
};

export const getMyBookings = async (userId: string) => {
  return Booking.find({ user: userId })
    .populate("event")
    .sort({ bookingDate: -1 });
};

export const cancelBooking = async (
  bookingId: string,
  userId: string
) => {
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw new Error("Booking not found");
  }

  if (booking.user.toString() !== userId) {
    throw new Error("You are not allowed to cancel this booking");
  }

  if (booking.status === "cancelled") {
    throw new Error("Booking is already cancelled");
  }

  const event = await Event.findById(booking.event);

  if (!event) {
    throw new Error("Event not found");
  }

  if (new Date(event.dateTime).getTime() <= Date.now()) {
    throw new Error("Bookings cannot be cancelled after the event starts");
  }

  const session = await mongoose.startSession();

  try {
    const cancelledBooking = await session.withTransaction(async () => {
      // Only one concurrent cancellation can change confirmed to cancelled.
      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          user: userId,
          status: "confirmed"
        },
        { $set: { status: "cancelled" } },
        { new: true, session }
      );

      if (!updatedBooking) {
        throw new Error("Booking is already cancelled");
      }

      // Restore seats only if the event has not started.
      const seatUpdate = await Event.updateOne(
        {
          _id: booking.event,
          dateTime: { $gt: new Date() }
        },
        { $inc: { availableSeats: booking.tickets } },
        { session }
      );

      if (seatUpdate.matchedCount === 0) {
        throw new Error("Event could not be updated during cancellation");
      }

      return updatedBooking;
    });

    if (!cancelledBooking) {
      throw new Error("Booking cancellation was not completed");
    }

    return cancelledBooking;
  } finally {
    await session.endSession();
  }
};
