import pg from "pg";
import fs from "node:fs";

const { Pool } = pg;

const pool = new Pool({
  host: process.env.PG_HOST,
  port: Number(process.env.PG_PORT),
  database: process.env.PG_DATABASE,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,

  ssl:
    process.env.PG_SSL === "true"
      ? {
          rejectUnauthorized: true,
          ca: fs.readFileSync(
            new URL("./global-bundle.pem", import.meta.url),
            "utf8",
          ),
        }
      : false,

  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
  console.error("PostgreSQL pool error:", err);
});

export default pool;
