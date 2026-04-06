const db = require('../config/db');

exports.getRoomUtilization = async (req, res, next) => {
  try {
    const { semester } = req.query;
    if (!semester) return res.status(400).json({ error: "Semester is required" });


    const [slots] = await db.query("SELECT COUNT(*) as total FROM time_slots");
    const totalSlots = slots[0].total;


    const [utilization] = await db.query(`
      SELECT 
        c.room_number,
        c.type,
        COUNT(tt.id) as occupied_slots,
        ROUND((COUNT(tt.id) / ? ) * 100, 2) as utilization_percentage
      FROM classrooms c
      LEFT JOIN timetable tt ON c.id = tt.classroom_id AND tt.semester = ?
      GROUP BY c.id
      ORDER BY utilization_percentage DESC
    `, [totalSlots, semester]);

    res.json({ success: true, data: utilization });
  } catch (err) {
    next(err);
  }
};

exports.getTeacherWorkload = async (req, res, next) => {
  try {
    const { semester } = req.query;
    if (!semester) return res.status(400).json({ error: "Semester is required" });


    const [workload] = await db.query(`
      SELECT 
        CONCAT(t.first_name, ' ', t.last_name) as teacher_name,
        t.max_hours_per_week,
        SUM(TIMESTAMPDIFF(MINUTE, ts.start_time, ts.end_time) / 60) as current_hours,
        ROUND((SUM(TIMESTAMPDIFF(MINUTE, ts.start_time, ts.end_time) / 60) / t.max_hours_per_week) * 100, 2) as load_percentage
      FROM teachers t
      JOIN timetable tt ON t.id = tt.teacher_id AND tt.semester = ?
      JOIN time_slots ts ON tt.time_slot_id = ts.id
      GROUP BY t.id
      ORDER BY load_percentage DESC
    `, [semester]);

    res.json({ success: true, data: workload });
  } catch (err) {
    next(err);
  }
};

exports.getFreeSlotAnalysis = async (req, res, next) => {
  try {
    const { semester } = req.query;
    if (!semester) return res.status(400).json({ error: "Semester is required" });


    const [freeSlots] = await db.query(`
      SELECT 
        ts.day_of_week,
        ts.start_time,
        ts.end_time,
        COUNT(c.id) as available_rooms_count
      FROM time_slots ts
      CROSS JOIN classrooms c
      WHERE NOT EXISTS (
        SELECT 1 FROM timetable tt 
        WHERE tt.time_slot_id = ts.id 
        AND tt.classroom_id = c.id 
        AND tt.semester = ?
      )
      GROUP BY ts.id
      ORDER BY ts.day_of_week, ts.start_time
    `, [semester]);

    res.json({ success: true, data: freeSlots });
  } catch (err) {
    next(err);
  }
};