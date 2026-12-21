const allowedOrigins = new Set(["http://localhost:8080"]);

export const validateOrigin = (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;

  if (!origin || !allowedOrigins.has(origin)) {
    return res.status(403).json({
      message: "Invalid request origin",
    });
  }

  next();
};
