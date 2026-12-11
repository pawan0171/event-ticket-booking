
import { Request, Response } from "express";
import { registerUser, loginUser } from "../services/authService";

export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = await registerUser(req.body);

    res.status(201).json({
      message: "User registered successfully",
      user
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";

    if (
      message === "Name is required" ||
      message === "Email is required" ||
      message === "Invalid email format" ||
      message === "Password is required" ||
      message === "Password must be at least 8 characters"
    ) {
      res.status(400).json({ message });
      return;
    }

    if (message === "Email is already registered") {
      res.status(409).json({ message });
      return;
    }

    res.status(500).json({
      message: "Internal server error"
    });
  }
};

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = await loginUser(req.body);

    res.status(200).json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Login failed";

    if (
      message === "Email is required" ||
      message === "Password is required"
    ) {
      res.status(400).json({ message });
      return;
    }

    if (message === "Invalid email or password") {
      res.status(401).json({ message });
      return;
    }

    res.status(500).json({
      message: "Internal server error"
    });
  }
};
