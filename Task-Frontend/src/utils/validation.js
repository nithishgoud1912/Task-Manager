/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate username (3-30 chars, alphanumeric + underscore)
 * @param {string} username
 * @returns {boolean}
 */
export const isValidUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
  return usernameRegex.test(username);
};

/**
 * Validate password (min 8 chars)
 * @param {string} password
 * @returns {boolean}
 */
export const isValidPassword = (password) => {
  return password && password.length >= 8;
};

/**
 * Validate full name (2-50 chars)
 * @param {string} fullName
 * @returns {boolean}
 */
export const isValidFullName = (fullName) => {
  return fullName && fullName.length >= 2 && fullName.length <= 50;
};

/**
 * Validate date is in the future
 * @param {string} dateString - ISO 8601 date string
 * @returns {boolean}
 */
export const isFutureDate = (dateString) => {
  if (!dateString) return false;
  const date = new Date(dateString);
  const now = new Date();
  return date > now;
};

/**
 * Format date to ISO 8601
 * @param {Date|string} date
 * @returns {string}
 */
export const toISO8601 = (date) => {
  if (!date) return "";
  return new Date(date).toISOString();
};

/**
 * Format date for display
 * @param {string} dateString - ISO 8601 date string
 * @returns {string}
 */
export const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Format date for input field (YYYY-MM-DD)
 * @param {string} dateString - ISO 8601 date string
 * @returns {string}
 */
export const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toISOString().split("T")[0];
};

/**
 * Get minimum date for date input (tomorrow)
 * @returns {string} - YYYY-MM-DD format
 */
export const getMinDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
};

/**
 * Validate form data
 * @param {Object} data - Form data
 * @param {Object} rules - Validation rules
 * @returns {Object} - Errors object
 */
export const validateForm = (data, rules) => {
  const errors = {};

  Object.keys(rules).forEach((field) => {
    const rule = rules[field];
    const value = data[field];

    if (rule.required && !value) {
      errors[field] = `${rule.label || field} is required`;
    } else if (value) {
      if (rule.email && !isValidEmail(value)) {
        errors[field] = "Invalid email format";
      }
      if (rule.username && !isValidUsername(value)) {
        errors[field] =
          "Username must be 3-30 characters (alphanumeric and underscore only)";
      }
      if (rule.password && !isValidPassword(value)) {
        errors[field] = "Password must be at least 8 characters";
      }
      if (rule.fullName && !isValidFullName(value)) {
        errors[field] = "Full name must be 2-50 characters";
      }
      if (rule.futureDate && !isFutureDate(value)) {
        errors[field] = "Date must be in the future";
      }
      if (rule.minLength && value.length < rule.minLength) {
        errors[field] = `Must be at least ${rule.minLength} characters`;
      }
      if (rule.maxLength && value.length > rule.maxLength) {
        errors[field] = `Must be at most ${rule.maxLength} characters`;
      }
    }
  });

  return errors;
};
