import jwt from "jsonwebtoken";
import request from "supertest";
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware";
const app = express();

app.get("/protected", authenticateToken, (req, res) => {
  res.status(200).json({
    message: "Access granted",
    user: res.locals.user
  });
});

describe("Authentication Middleware", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-jwt-secret";
  });

  it("should reject requests when token is missing", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Access token is required");
  });

  it("should reject requests when token is invalid", async () => {
  const response = await request(app)
    .get("/protected")
    .set("Authorization", "Bearer invalid-token");

  expect(response.status).toBe(403);
  expect(response.body.message).toBe("Invalid or expired token");
});

it("should allow requests with a valid token", async () => {
  process.env.JWT_SECRET = "test-secret-key";

  const token = jwt.sign(
    { userId: "user123", role: "user" },
    process.env.JWT_SECRET
  );

  const response = await request(app)
    .get("/protected")
    .set("Authorization", `Bearer ${token}`);

  expect(response.status).toBe(200);
  expect(response.body.message).toBe("Access granted");
  expect(response.body.user).toBeDefined();
});
});
