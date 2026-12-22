import "dotenv/config";
import fs from "node:fs";
import pool from "../config/postgres.js";

const migrate = async () => {
  try {
    const sql = fs.readFileSync(
      new URL("./001_init.sql", import.meta.url),
      "utf8",
    );

    await pool.query(sql);

    console.log("Database migration completed successfully");
  } catch (error) {
    console.error("Database migration failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

migrate();
