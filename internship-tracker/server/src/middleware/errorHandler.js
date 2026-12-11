// 404 for any route that doesn't exist.
export function notFound(req, res, next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler: every thrown or next(err) error ends up here,
// so all API errors share one JSON shape: { error, details? }.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Invalid MongoDB ObjectId, e.g. /api/applications/abc
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid id format" });
  }
  // Mongoose schema validation failed
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ error: "Validation failed", details });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? "Something went wrong on the server" : err.message });
}
