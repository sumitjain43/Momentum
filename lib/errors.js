export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function apiError(error) {
  const status = error.statusCode || 500;
  const message = status === 500 && process.env.NODE_ENV === "production" ? "Something went wrong." : error.message;
  return Response.json(
    {
      success: false,
      message,
      errors: error.details ? [error.details] : []
    },
    { status }
  );
}
