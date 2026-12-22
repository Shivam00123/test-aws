import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import fs from "node:fs";
import redisClient from "../config/redis.js";

const privateKey =
  process.env.JWT_PRIVATE_KEY ||
  fs.readFileSync(new URL("../keys/private.pem", import.meta.url), "utf8");

const secureCookies = process.env.SECURE_COOKIES === "true";

export const generateAccessToken = (userId) => {
  return jwt.sign({ sub: String(userId) }, privateKey, {
    algorithm: "RS256",
    expiresIn: "15m",
    issuer: "users-service",
    audience: "microservice-app",
  });
};

export const generateRefreshToken = async (userId) => {
  const refreshToken = crypto.randomBytes(32).toString("base64url");

  const tokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await redisClient.set(`refresh:${tokenHash}`, String(userId), {
    EX: 7 * 24 * 60 * 60,
  });

  return refreshToken;
};

export const createLoginSession = async (res, userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = await generateRefreshToken(userId);

  res.cookie("access_token", accessToken, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
    path: "/",
  });

  res.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/users/auth",
  });
};

export const consumeRefreshToken = async (refreshToken) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const userId = await redisClient.getDel(`refresh:${tokenHash}`);

  return userId;
};

export const revokeRefreshToken = async (refreshToken) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await redisClient.del(`refresh:${tokenHash}`);
};
