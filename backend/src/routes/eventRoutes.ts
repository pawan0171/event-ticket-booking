
import express from "express";

import {
  create,
  getAll,
  search,
  update,
  remove,
  addSeats
} from "../controllers/eventController";

import { book } from "../controllers/bookingController";
import { authenticateToken } from "../middleware/authMiddleware";
import { authorizeAdmin } from "../middleware/adminMiddleware";

const router = express.Router();

// Public routes
router.get("/", getAll);
router.get("/search", search);

// Authenticated user route
router.post("/:id/book", authenticateToken, book);

// Admin-only routes
router.post("/", authenticateToken, authorizeAdmin, create);
router.put("/:id", authenticateToken, authorizeAdmin, update);
router.delete("/:id", authenticateToken, authorizeAdmin, remove);

router.post(
  "/:id/add-seats",
  authenticateToken,
  authorizeAdmin,
  addSeats
);

export default router;
