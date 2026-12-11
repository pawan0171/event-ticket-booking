
import request from "supertest";
import express from "express";
import { authorizeAdmin } from "../middleware/adminMiddleware";

const app = express();

app.get("/admin", (req, res, next) => {
  res.locals.user = req.headers["x-user-role"]
    ? { role: req.headers["x-user-role"] }
    : undefined;
  next();
}, authorizeAdmin, (_req, res) => {
  res.status(200).json({ message: "Admin access granted" });
});

describe("Admin Authorization Middleware", () => {
  it("should reject normal users", async () => {
    const response = await request(app)
      .get("/admin")
      .set("x-user-role", "user");

    expect(response.status).toBe(403);
  });

  it("should allow admin users", async () => {
    const response = await request(app)
      .get("/admin")
      .set("x-user-role", "admin");

    expect(response.status).toBe(200);
  });

  it("should reject requests without a user", async () => {
    const response = await request(app).get("/admin");

    expect(response.status).toBe(403);
  });
});
