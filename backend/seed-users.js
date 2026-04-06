/**
 * Seed script — creates default users for all three roles.
 * Run once: node seed-users.js
 *
 * Default credentials:
 *   admin   / admin123
 *   teacher / teacher123
 *   student / student123
 */

require("dotenv").config();
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "smart_timetable",
});

const USERS = [
  { name: "admin",   email: "admin@scheduler.local",   password: "admin123",   role: "admin"   },
  { name: "teacher", email: "teacher@scheduler.local", password: "teacher123", role: "teacher" },
  { name: "student", email: "student@scheduler.local", password: "student123", role: "student" },
];

(async () => {
  try {
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      try {
        await pool.query(
          "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
          [u.name, u.email, hash, u.role]
        );
        console.log(`✅  Created: ${u.name} (${u.role})`);
      } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
          console.log(`⚠️   Already exists: ${u.name} — skipping`);
        } else {
          throw err;
        }
      }
    }
    console.log("\n╔══════════════════════════════════════╗");
    console.log("║         Login Credentials           ║");
    console.log("╠══════════════════════════════════════╣");
    USERS.forEach((u) =>
      console.log(`║  ${u.role.padEnd(8)} │ ${u.name.padEnd(9)} │ ${u.password.padEnd(11)} ║`)
    );
    console.log("╚══════════════════════════════════════╝");
  } catch (err) {
    console.error("❌  Seed failed:", err.message);
  } finally {
    await pool.end();
  }
})();
