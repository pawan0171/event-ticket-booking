
import express from "express";
import {
  myBookings,
  cancel
} from "../controllers/bookingController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/me", authenticateToken, myBookings);
router.post("/:id/cancel", authenticateToken, cancel);

export default router;
