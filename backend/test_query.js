require('dotenv').config();
const db = require('./src/config/db');

async function test() {
  try {
    let sql = `
      SELECT c.*, 
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM timetable tt 
            JOIN time_slots ts ON tt.time_slot_id = ts.id 
            WHERE tt.classroom_id = c.id 
              AND ts.day_of_week = DAYNAME(CURRENT_DATE())
              AND CURRENT_TIME() BETWEEN ts.start_time AND ts.end_time
          ) THEN 1 
          ELSE 0 
        END as is_occupied
      FROM classrooms c
    `;
    const [rows] = await db.query(sql);
    console.log("Success! Rows:", rows);
  } catch (err) {
    console.error("SQL Error:", err.message);
  } finally {
    process.exit();
  }
}
test();
