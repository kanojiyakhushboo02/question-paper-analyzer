import multer from "multer";

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      const maxMb = Number(process.env.MAX_FILE_SIZE_MB) || 10;
      return res.status(400).json({
        message: `File is too large. Maximum allowed PDF size is ${maxMb} MB.`,
      });
    }
    return res.status(400).json({ message: err.message });
  }

  if (err.name === "ValidationError") {
    const firstMsg = Object.values(err.errors)[0]?.message || "Validation failed.";
    return res.status(400).json({ message: firstMsg });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource identifier." });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: "A record with this value already exists." });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error."
      : err.message || "Internal server error.";

  if (statusCode >= 500) {
    console.error("Unhandled backend error:", err);
  }

  res.status(statusCode).json({ message });
}
