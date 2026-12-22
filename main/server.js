import "dotenv/config";

import express from "express";
import cors from "cors";
import { pbkdf2 } from "node:crypto";
import { promisify } from "node:util";
import { authenticate } from "./middleware/auth.middleware.js";

const PORT = process.env.PORT;
const pbkdf2Async = promisify(pbkdf2);

const startServer = async () => {
  const app = express();

  app.use(cors());

  // Temporary CPU load-testing endpoint
  app.get("/load-test", async (req, res) => {
    const testKey = process.env.LOAD_TEST_KEY;

    if (!testKey || req.get("x-load-test-key") !== testKey) {
      return res.sendStatus(403);
    }

    try {
      const start = Date.now();

      await pbkdf2Async("load-test", "test-salt", 500000, 64, "sha512");

      res.status(200).json({
        status: "success",
        duration: Date.now() - start,
        hostname: process.env.HOSTNAME,
      });
    } catch (error) {
      res.sendStatus(500);
    }
  });

  app.use(authenticate);

  app.get("/", (req, res) => {
    res.status(200).json({
      status: "success",
      data: "Hello FROM main",
    });
  });

  app.listen(PORT, () => {
    console.log(`Server started at PORT: ${PORT}`);
  });
};

startServer();
