require('dotenv').config();
const db = require('./src/config/db');

async function test() {
  const [rows] = await db.query("SELECT CURRENT_TIME() as curr_time, DAYNAME(CURRENT_DATE()) as curr_day");
  console.log(rows[0]);
  process.exit();
}
test();
