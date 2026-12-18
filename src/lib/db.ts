import mysql from "mysql2/promise";

declare global {
  var __aksaraPool: mysql.Pool | undefined;
}

function createPool() {
  return mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "aksara_db",
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  });
}

export const pool = globalThis.__aksaraPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalThis.__aksaraPool = pool;
}
