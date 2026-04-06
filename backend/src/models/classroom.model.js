const db = require("../config/db");

const Classroom = {
  getAll: async (type) => {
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
    const params = [];
    if (type) {
      sql += " WHERE c.type = ?";
      params.push(type);
    }
    sql += " ORDER BY c.room_number ASC";
    const [rows] = await db.query(sql, params);
    return rows;
  },

  getById: async (id) => {
    let sql = `
      SELECT c.*, 
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM timetable tt 
            WHERE tt.classroom_id = c.id 
          ) THEN 1 
          ELSE 0 
        END as is_occupied
      FROM classrooms c WHERE c.id = ?
    `;
    const [rows] = await db.query(sql, [id]);
    return rows[0];
  },

  create: async (data) => {
    const [result] = await db.query(
      "INSERT INTO classrooms (room_number, capacity, type) VALUES (?, ?, ?)",
      [data.room_number, data.capacity, data.type]
    );
    return { id: result.insertId, ...data };
  },

  update: async (id, data) => {
    const [result] = await db.query(
      "UPDATE classrooms SET room_number = ?, capacity = ?, type = ? WHERE id = ?",
      [data.room_number, data.capacity, data.type, id]
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query("DELETE FROM classrooms WHERE id = ?", [id]);
    return result;
  }
};

module.exports = Classroom;