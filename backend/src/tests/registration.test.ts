
import { validateRegistrationInput } from "../validators/registrationValidator";

describe("Registration Validation", () => {
  it("should reject registration when name is missing", () => {
    const result = validateRegistrationInput(
      "",
      "test@example.com",
      "Password123"
    );

    expect(result.isValid).toBe(false);
    expect(result.message).toBe("Name is required");
  });

  it("should reject registration when email is missing", () => {
    const result = validateRegistrationInput(
      "Puja",
      "",
      "Password123"
    );

    expect(result.isValid).toBe(false);
    expect(result.message).toBe("Email is required");
  });

  it("should reject registration when email format is invalid", () => {
    const result = validateRegistrationInput(
      "Puja",
      "invalid-email",
      "Password123"
    );

    expect(result.isValid).toBe(false);
    expect(result.message).toBe("Invalid email format");
  });

  it("should reject registration when password is missing", () => {
  const result = validateRegistrationInput(
    "Puja",
    "test@example.com",
    ""
  );

  expect(result.isValid).toBe(false);
  expect(result.message).toBe("Password is required");
});
it("should reject registration when password is less than 8 characters", () => {
  const result = validateRegistrationInput(
    "Puja",
    "test@example.com",
    "Pass12"
  );

  expect(result.isValid).toBe(false);
  expect(result.message).toBe("Password must be at least 8 characters");
});
it("should accept valid registration input", () => {
  const result = validateRegistrationInput(
    "Puja",
    "test@example.com",
    "Password123"
  );

  expect(result.isValid).toBe(true);
  expect(result.message).toBe("Registration input is valid");
});
});
