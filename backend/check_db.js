require("dotenv").config();
const db = require("./src/config/db");
async function check() {
  const [rows] = await db.query("SELECT * FROM timetable");
  console.log("Total rows in timetable:", rows.length);
  if (rows.length > 0) {
    console.log("First row semester:", rows[0].semester);
  }
  process.exit(0);
}
check();
