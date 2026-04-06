const db = require("../config/db");

const Timetable = {

  getAll: async (semester) => {
    let sql = `
      SELECT 
        tt.id,
        tt.student_group,
        tt.semester,
        CONCAT(t.first_name, ' ', t.last_name) AS teacher_name,
        t.department AS teacher_department,
        s.code   AS subject_code,
        s.name   AS subject_name,
        c.room_number,
        c.type   AS room_type,
        ts.day_of_week,
        ts.start_time,
        ts.end_time
      FROM timetable tt
      JOIN teachers   t  ON tt.teacher_id   = t.id
      JOIN subjects   s  ON tt.subject_id   = s.id
      JOIN classrooms c  ON tt.classroom_id = c.id
      JOIN time_slots ts ON tt.time_slot_id = ts.id
    `;
    const params = [];
    if (semester) {
      sql += " WHERE tt.semester = ?";
      params.push(semester);
    }
    sql += " ORDER BY ts.day_of_week, ts.start_time, tt.student_group";
    const [rows] = await db.query(sql, params);
    return rows;
  },


  getByTeacher: async (teacherId, semester) => {
    const [rows] = await db.query(
      `SELECT tt.*, s.name AS subject_name, c.room_number, 
              ts.day_of_week, ts.start_time, ts.end_time
       FROM timetable tt
       JOIN subjects s   ON tt.subject_id   = s.id
       JOIN classrooms c ON tt.classroom_id = c.id
       JOIN time_slots ts ON tt.time_slot_id = ts.id
       WHERE tt.teacher_id = ? AND tt.semester = ?
       ORDER BY ts.day_of_week, ts.start_time`,
      [teacherId, semester]
    );
    return rows;
  },


  getByStudentGroup: async (group, semester) => {
    const [rows] = await db.query(
      `SELECT tt.*, CONCAT(t.first_name, ' ', t.last_name) AS teacher_name,
              s.name AS subject_name, c.room_number,
              ts.day_of_week, ts.start_time, ts.end_time
       FROM timetable tt
       JOIN teachers t   ON tt.teacher_id   = t.id
       JOIN subjects s   ON tt.subject_id   = s.id
       JOIN classrooms c ON tt.classroom_id = c.id
       JOIN time_slots ts ON tt.time_slot_id = ts.id
       WHERE tt.student_group = ? AND tt.semester = ?
       ORDER BY ts.day_of_week, ts.start_time`,
      [group, semester]
    );
    return rows;
  },


  bulkCreate: async (entries) => {
    if (!entries.length) return { affectedRows: 0 };

    const values = entries.map((e) => [
    e.teacher_id,
    e.subject_id,
    e.classroom_id,
    e.time_slot_id,
    e.student_group,
    e.semester]
    );

    const [result] = await db.query(
      `INSERT INTO timetable 
       (teacher_id, subject_id, classroom_id, time_slot_id, student_group, semester) 
       VALUES ?`,
      [values]
    );
    return result;
  },


  deleteBySemester: async (semester) => {
    const [result] = await db.query(
      "DELETE FROM timetable WHERE semester = ?",
      [semester]
    );
    return result;
  },

  deleteByDepartment: async (dept, semester) => {
    const [result] = await db.query(
      "DELETE FROM timetable WHERE semester = ? AND teacher_id IN (SELECT id FROM teachers WHERE department = ?)",
      [semester, dept]
    );
    return result;
  }
};

module.exports = Timetable;