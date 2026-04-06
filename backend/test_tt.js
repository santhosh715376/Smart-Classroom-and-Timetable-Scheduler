require('dotenv').config();
const db = require('./src/config/db');

async function test() {
  const [rows] = await db.query("SELECT * FROM timetable tt JOIN time_slots ts ON tt.time_slot_id = ts.id");
  console.log(rows);
  process.exit();
}
test();
