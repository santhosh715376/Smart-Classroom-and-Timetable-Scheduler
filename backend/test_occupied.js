require('dotenv').config();
const db = require('./src/config/db');

async function test() {
  let sql = `
      SELECT c.*, 
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM timetable tt 
            WHERE tt.classroom_id = c.id 
          ) THEN 1 
          ELSE 0 
        END as is_occupied
      FROM classrooms c
    `;
    const [rows] = await db.query(sql);
    const occupied = rows.filter(r => r.is_occupied === 1);
    console.log("Occupied Classrooms:", occupied.length, "out of", rows.length);
    process.exit();
}
test();
