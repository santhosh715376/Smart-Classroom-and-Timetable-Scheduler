require('dotenv').config();
const db = require('./src/config/db');

async function test() {
  const [rows] = await db.query("SELECT * FROM timetable");
  console.log("Timetable rows:", rows.length);
  process.exit();
}
test();
