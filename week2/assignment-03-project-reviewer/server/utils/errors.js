export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(err, req, res, next) {
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.status === 502) {
    console.error(err.message);
    return res.status(502).json({ error: err.message });
  }
  console.error(err.name, err.message);
  res.status(500).json({ error: "Server error" });
}
