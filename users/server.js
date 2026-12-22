import "dotenv/config";

import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import redisClient from "./config/redis.js";
import cookieParser from "cookie-parser";
import { OAuth2Client } from "google-auth-library";
import pool from "./config/postgres.js";
import { findOrCreateGoogleUser } from "./services/auth.service.js";
import {
  consumeRefreshToken,
  createLoginSession,
  revokeRefreshToken,
} from "./services/token.service.js";

const PORT = process.env.PORT;

const secureCookies = process.env.SECURE_COOKIES === "true";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const startServer = async () => {
  const app = express();

  await redisClient.connect();
  app.use(cookieParser());

  console.log("Redis connected successfully");

  await pool.query("SELECT 1");
  console.log("PostgreSQL connected successfully");

  app.use(cors());

  app.get("/", (req, res) => {
    res.status(200).json({
      status: "success",
      data: "Hello FROM users",
    });
  });

  app.get("/auth/google", async (req, res) => {
    const state = crypto.randomBytes(32).toString("hex");
    const nonce = crypto.randomBytes(32).toString("hex");

    const codeVerifier = crypto.randomBytes(32).toString("base64url");

    const codeChallenge = crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");

    const sessionId = crypto.randomBytes(32).toString("hex");

    // Store OAuth transaction in Redis
    await redisClient.set(
      `oauth:google:${state}`,
      JSON.stringify({
        nonce,
        codeVerifier,
        sessionId,
      }),
      { EX: 300 },
    );

    // Associate transaction with the browser
    res.cookie("oauth_session", sessionId, {
      httpOnly: true,
      secure: secureCookies,
      sameSite: "lax",
      maxAge: 5 * 60 * 1000,
      path: "/api/users/auth/google",
    });

    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    });

    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  });

  app.get("/auth/google/callback", async (req, res) => {
    try {
      const { code, state, error } = req.query;
      const sessionId = req.cookies.oauth_session;

      if (
        error ||
        typeof code !== "string" ||
        typeof state !== "string" ||
        !sessionId
      ) {
        return res.status(400).json({
          message: "Invalid OAuth request",
        });
      }

      const redisKey = `oauth:google:${state}`;

      // Retrieve OAuth transaction
      const storedData = await redisClient.get(redisKey);

      if (!storedData) {
        return res.status(400).json({
          message: "OAuth session expired or invalid",
        });
      }

      const {
        nonce,
        codeVerifier,
        sessionId: storedSessionId,
      } = JSON.parse(storedData);

      // Verify browser session
      if (sessionId !== storedSessionId) {
        return res.status(403).json({
          message: "Invalid OAuth session",
        });
      }

      // Atomically consume the transaction
      const consumed = await redisClient.getDel(redisKey);

      if (!consumed) {
        return res.status(400).json({
          message: "OAuth session already used",
        });
      }

      res.clearCookie("oauth_session", {
        httpOnly: true,
        secure: secureCookies,
        sameSite: "lax",
        path: "/api/users/auth/google",
      });

      // Exchange authorization code for tokens
      const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: process.env.GOOGLE_REDIRECT_URI,
          grant_type: "authorization_code",
          code_verifier: codeVerifier,
        }),
      });

      const tokens = await response.json();

      if (!response.ok) {
        console.error("Google token exchange failed:", {
          status: response.status,
          error: tokens.error,
          description: tokens.error_description,
        });

        return res.status(400).json({
          message: "Token exchange failed",
        });
      }

      // Verify Google's ID token
      const ticket = await googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();

      // Verify the original nonce stored in Redis
      if (!payload || payload.nonce !== nonce) {
        return res.status(401).json({
          message: "Invalid nonce",
        });
      }

      const googleUser = {
        googleId: payload.sub,
        email: payload.email,
        emailVerified: payload.email_verified,
        name: payload.name,
        picture: payload.picture,
      };

      const user = await findOrCreateGoogleUser(googleUser);

      await createLoginSession(res, user.id);

      return res.redirect("/");
    } catch (error) {
      console.error("OAuth callback failed:", error);
      console.error("Cause:", error.cause);

      return res.status(500).json({
        message: "Google authentication failed",
      });
    }
  });

  app.post("/auth/refresh", async (req, res) => {
    try {
      const refreshToken = req.cookies.refresh_token;

      if (!refreshToken) {
        return res.status(401).json({
          message: "Refresh token required",
        });
      }

      const userId = await consumeRefreshToken(refreshToken);

      if (!userId) {
        return res.status(401).json({
          message: "Invalid or expired refresh token",
        });
      }

      await createLoginSession(res, userId);

      return res.status(200).json({
        status: "success",
        message: "Tokens refreshed successfully",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Token refresh failed",
      });
    }
  });

  app.post("/auth/logout", async (req, res) => {
    try {
      const refreshToken = req.cookies.refresh_token;

      if (refreshToken) {
        await revokeRefreshToken(refreshToken);
      }

      res.clearCookie("access_token", {
        httpOnly: true,
        secure: secureCookies,
        sameSite: "lax",
        path: "/",
      });

      res.clearCookie("refresh_token", {
        httpOnly: true,
        secure: secureCookies,
        sameSite: "lax",
        path: "/api/users/auth",
      });

      return res.status(200).json({
        status: "success",
        message: "Logged out successfully",
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Logout failed",
      });
    }
  });

  app.listen(PORT, () => {
    console.log(`Server started at PORT: ${PORT}`);
  });
};

startServer();
