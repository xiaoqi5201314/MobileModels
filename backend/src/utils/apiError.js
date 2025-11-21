class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = Array.isArray(details) ? details : details ? [details] : undefined;
  }
}

module.exports = ApiError;
