import dotenv from "dotenv";

dotenv.config();

import express from "express";
import cors from "cors";
import { authenticate } from "./middleware/auth.middleware.js";

const PORT = process.env.PORT;

const startServer = async () => {
  const app = express();

  app.use(cors());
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
