
interface ValidationResult {
  isValid: boolean;
  message: string;
}

export const validateRegistrationInput = (
  name: string,
  email: string,
  password: string
): ValidationResult => {
  if (!name || !name.trim()) {
    return {
      isValid: false,
      message: "Name is required"
    };
  }

  if (!email || !email.trim()) {
    return {
      isValid: false,
      message: "Email is required"
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return {
      isValid: false,
      message: "Invalid email format"
    };
  }

  if (!password || !password.trim()) {
  return {
    isValid: false,
    message: "Password is required"
  };
}
if (password.length < 8) {
  return {
    isValid: false,
    message: "Password must be at least 8 characters"
  };
}
  return {
    isValid: true,
    message: "Registration input is valid"
  };
};
