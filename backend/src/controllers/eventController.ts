import { Request, Response } from "express";
import {
  createEvent,
  getAllEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeatsToEvent
} from "../services/eventService";

export const create = async (req: Request, res: Response): Promise<void> => {
  try {
    const event = await createEvent(req.body);
    res.status(201).json({ message: "Event created successfully", event });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Event creation failed";
    const status = message.includes("already exists") ? 409 : 400;
    res.status(status).json({ message });
  }
};

export const getAll = async (_req: Request, res: Response): Promise<void> => {
  const events = await getAllEvents();
  res.status(200).json({ events });
};

export const search = async (req: Request, res: Response): Promise<void> => {
  const searchTerm = String(req.query.q || "");
  const events = await searchEvents(searchTerm);
  res.status(200).json({ events });
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    res.status(400).json({ message: "Valid event ID is required" });
    return;
  }

  try {
    const event = await updateEvent(id, req.body);

    if (!event) {
      res.status(404).json({ message: "Event not found" });
      return;
    }

    res.status(200).json({ message: "Event updated successfully", event });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Event update failed";
    res.status(400).json({ message });
  }
};


export const addSeats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== "string" || !eventId.trim()) {
      res.status(400).json({ message: "Valid event ID is required" });
      return;
    }

    const event = await addSeatsToEvent(
      eventId,
      Number(req.body.seats)
    );

    res.status(200).json({
      message: "Seats added successfully",
      event
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not add seats";

    res.status(message === "Event not found" ? 404 : 400).json({ message });
  }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    res.status(400).json({ message: "Valid event ID is required" });
    return;
  }

  const event = await deleteEvent(id);

  if (!event) {
    res.status(404).json({ message: "Event not found" });
    return;
  }

  res.status(200).json({ message: "Event deleted successfully" });
};
