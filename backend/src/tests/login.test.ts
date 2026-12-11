
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user";
import { loginUser } from "../services/authService";

jest.mock("../models/user", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn()
  }
}));

jest.mock("bcrypt", () => ({
  compare: jest.fn()
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn()
}));

describe("Login Service", () => {
 beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = "test-secret-key";
});

  it("should log in a user with valid credentials", async () => {
    (User.findOne as jest.Mock).mockResolvedValue({
      _id: "user123",
      name: "Puja",
      email: "test@example.com",
      password: "hashedPassword123",
      role: "user"
    });

    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (jwt.sign as jest.Mock).mockReturnValue("mocked-jwt-token");

    const result = await loginUser({
      email: "test@example.com",
      password: "Password123"
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: "test@example.com"
    });

    expect(bcrypt.compare).toHaveBeenCalledWith(
      "Password123",
      "hashedPassword123"
    );

    expect(result.token).toBe("mocked-jwt-token");
    expect(result.user.email).toBe("test@example.com");
    expect(result.user).not.toHaveProperty("password");
  });
  it("should reject login when password is incorrect", async () => {
  (User.findOne as jest.Mock).mockResolvedValue({
    _id: "user123",
    name: "Puja",
    email: "test@example.com",
    password: "hashedPassword123",
    role: "user"
  });

  (bcrypt.compare as jest.Mock).mockResolvedValue(false);

  await expect(
    loginUser({
      email: "test@example.com",
      password: "WrongPassword123"
    })
  ).rejects.toThrow("Invalid email or password");

  expect(jwt.sign).not.toHaveBeenCalled();
});

it("should reject login when user does not exist", async () => {
  (User.findOne as jest.Mock).mockResolvedValue(null);

  await expect(
    loginUser({
      email: "unknown@example.com",
      password: "Password123"
    })
  ).rejects.toThrow("Invalid email or password");

  expect(bcrypt.compare).not.toHaveBeenCalled();
  expect(jwt.sign).not.toHaveBeenCalled();
});

it("should reject login when email is missing", async () => {
  await expect(
    loginUser({
      email: "",
      password: "Password123"
    })
  ).rejects.toThrow("Email is required");

  expect(User.findOne).not.toHaveBeenCalled();
});

it("should reject login when password is missing", async () => {
  await expect(
    loginUser({
      email: "test@example.com",
      password: ""
    })
  ).rejects.toThrow("Password is required");

  expect(User.findOne).not.toHaveBeenCalled();
});
});
