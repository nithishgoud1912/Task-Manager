/**
 * Parse API error response and extract error messages
 * @param {Error} error - Axios error object
 * @returns {Object} - Parsed error with message and field errors
 */
export const parseApiError = (error) => {
  if (!error.response) {
    return {
      message: "Network error. Please check your connection.",
      fieldErrors: {},
      statusCode: 0,
    };
  }

  const { data, status } = error.response;

  const result = {
    message: data?.message || "An error occurred",
    fieldErrors: {},
    statusCode: status,
  };

  // Parse field-specific errors (422 validation errors)
  if (data?.errors && Array.isArray(data.errors)) {
    data.errors.forEach((err) => {
      if (typeof err === "object") {
        Object.keys(err).forEach((field) => {
          result.fieldErrors[field] = err[field];
        });
      }
    });
  }

  return result;
};

/**
 * Display user-friendly error message based on status code
 * @param {number} statusCode - HTTP status code
 * @returns {string} - User-friendly message
 */
export const getErrorMessage = (statusCode) => {
  const messages = {
    400: "Invalid request. Please check your input.",
    401: "You are not authenticated. Please log in.",
    403: "You do not have permission to perform this action.",
    404: "The requested resource was not found.",
    422: "Validation error. Please check the form fields.",
    500: "Server error. Please try again later.",
  };

  return messages[statusCode] || "An unexpected error occurred.";
};

/**
 * Format error for toast notification
 * @param {Error} error - Axios error object
 * @returns {string} - Formatted error message
 */
export const formatErrorForToast = (error) => {
  const parsed = parseApiError(error);

  if (Object.keys(parsed.fieldErrors).length > 0) {
    const firstError = Object.values(parsed.fieldErrors)[0];
    return firstError;
  }

  return parsed.message;
};
