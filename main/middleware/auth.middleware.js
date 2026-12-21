import jwt from "jsonwebtoken";
import fs from "node:fs";

const publicKey = fs.readFileSync(
  new URL("../keys/public.pem", import.meta.url),
  "utf8",
);

export const authenticate = (req, res, next) => {
  const token = req.cookies.access_token;

  if (!token) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  try {
    const decoded = jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
      issuer: "users-service",
      audience: "microservice-app",
    });

    req.user = {
      id: decoded.sub,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      code:
        error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID_TOKEN",
      message: "Invalid or expired access token",
    });
  }
};
