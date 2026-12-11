import request from "supertest";
import app from "../app";
import { registerUser, loginUser } from "../services/authService";
jest.mock("../services/authService", () => ({
  registerUser: jest.fn(),
  loginUser: jest.fn()
}));

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should register a user successfully and return status 201", async () => {
    (registerUser as jest.Mock).mockResolvedValue({
      id: "user123",
      name: "Puja",
      email: "test@example.com",
      role: "user"
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Puja",
        email: "test@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("User registered successfully");
    expect(response.body.user.email).toBe("test@example.com");
    expect(response.body.user).not.toHaveProperty("password");
  });

  it("should return 400 when registration input is invalid", async () => {
  (registerUser as jest.Mock).mockRejectedValue(
    new Error("Name is required")
  );

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "",
      email: "test@example.com",
      password: "Password123"
    });

  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Name is required");
});

it("should return 409 when email is already registered", async () => {
  (registerUser as jest.Mock).mockRejectedValue(
    new Error("Email is already registered")
  );

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Puja",
      email: "test@example.com",
      password: "Password123"
    });

  expect(response.status).toBe(409);
  expect(response.body.message).toBe("Email is already registered");
});
it("should return 500 when an unexpected error occurs", async () => {
  (registerUser as jest.Mock).mockRejectedValue(
    new Error("Database connection failed")
  );

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Puja",
      email: "test@example.com",
      password: "Password123"
    });

  expect(response.status).toBe(500);
  expect(response.body.message).toBe("Internal server error");
  expect(response.body.message).not.toContain("Database connection failed");
});

it("should return 200 when login is successful", async () => {
  (loginUser as jest.Mock).mockResolvedValue({
    token: "mocked-jwt-token",
    user: {
      id: "user123",
      name: "Test User",
      email: "test@example.com",
      role: "user"
    }
  });

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "Password123"
    });

  expect(response.status).toBe(200);
  expect(response.body.token).toBe("mocked-jwt-token");
  expect(response.body.user.email).toBe("test@example.com");
});

it("should return 401 when login credentials are invalid", async () => {
  (loginUser as jest.Mock).mockRejectedValue(
    new Error("Invalid email or password")
  );

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: "WrongPassword123"
    });

  expect(response.status).toBe(401);
  expect(response.body.message).toBe("Invalid email or password");
});
it("should return 400 when login email is missing", async () => {
  (loginUser as jest.Mock).mockRejectedValue(
    new Error("Email is required")
  );

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "",
      password: "Password123"
    });

  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Email is required");
});
it("should return 400 when login password is missing", async () => {
  (loginUser as jest.Mock).mockRejectedValue(
    new Error("Password is required")
  );

  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "test@example.com",
      password: ""
    });

  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Password is required");
});
});

