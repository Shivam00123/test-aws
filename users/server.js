import dotenv from "dotenv";

dotenv.config();

import express from "express";
import cors from "cors";

const PORT = process.env.PORT;

const startServer = async () => {
  const app = express();

  app.use(cors());

  app.get("/api", (req, res) => {
    res.status(200).json({
      status: "success",
      data: "Hello FROM users",
    });
  });

  app.listen(PORT, () => {
    console.log(`Server started at PORT: ${PORT}`);
  });
};

startServer();
