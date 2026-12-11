
import bcrypt from "bcrypt";
import User from "../models/user";
import { registerUser } from "../services/authService";

jest.mock("../models/user", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn()
  }
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn()
}));

describe("Registration Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should register a new user successfully", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null);

    (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword123");

    (User.create as jest.Mock).mockResolvedValue({
      _id: "user123",
      name: "Puja",
      email: "test@example.com",
      password: "hashedPassword123",
      role: "user"
    });

    const result = await registerUser({
      name: "Puja",
      email: "test@example.com",
      password: "Password123"
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: "test@example.com"
    });

    expect(bcrypt.hash).toHaveBeenCalledWith("Password123", 10);

    expect(User.create).toHaveBeenCalledWith({
      name: "Puja",
      email: "test@example.com",
      password: "hashedPassword123"
    });

    expect(result).toEqual({
      id: "user123",
      name: "Puja",
      email: "test@example.com",
      role: "user"
    });

    expect(result).not.toHaveProperty("password");
  });

  it("should reject registration when email already exists", async () => {
  (User.findOne as jest.Mock).mockResolvedValue({
    _id: "existing123",
    email: "test@example.com"
  });

  await expect(
    registerUser({
      name: "Puja",
      email: "test@example.com",
      password: "Password123"
    })
  ).rejects.toThrow("Email is already registered");

  expect(User.create).not.toHaveBeenCalled();
  expect(bcrypt.hash).not.toHaveBeenCalled();
});

it("should reject registration when input is invalid", async () => {
  await expect(
    registerUser({
      name: "",
      email: "test@example.com",
      password: "Password123"
    })
  ).rejects.toThrow("Name is required");

  expect(User.findOne).not.toHaveBeenCalled();
  expect(User.create).not.toHaveBeenCalled();
  expect(bcrypt.hash).not.toHaveBeenCalled();
});

it("should reject registration when password hashing fails", async () => {
  (User.findOne as jest.Mock).mockResolvedValue(null);

  (bcrypt.hash as jest.Mock).mockRejectedValue(
    new Error("Password hashing failed")
  );

  await expect(
    registerUser({
      name: "Puja",
      email: "test@example.com",
      password: "Password123"
    })
  ).rejects.toThrow("Password hashing failed");

  expect(User.create).not.toHaveBeenCalled();
});
});
