const db = require("../config/db");

const TimeSlot = {
  getAll: async (day) => {
    let sql = "SELECT * FROM time_slots";
    const params = [];
    if (day) {
      sql += " WHERE day_of_week = ?";
      params.push(day);
    }
    sql += " ORDER BY day_of_week, start_time ASC";
    const [rows] = await db.query(sql, params);
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query("SELECT * FROM time_slots WHERE id = ?", [id]);
    return rows[0];
  },

  create: async (data) => {
    const [result] = await db.query(
      "INSERT INTO time_slots (day_of_week, start_time, end_time) VALUES (?, ?, ?)",
      [data.day_of_week, data.start_time, data.end_time]
    );
    return { id: result.insertId, ...data };
  },

  update: async (id, data) => {
    const [result] = await db.query(
      "UPDATE time_slots SET day_of_week = ?, start_time = ?, end_time = ? WHERE id = ?",
      [data.day_of_week, data.start_time, data.end_time, id]
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query("DELETE FROM time_slots WHERE id = ?", [id]);
    return result;
  },

  bulkCreate: async (slots) => {
    const sql = "INSERT IGNORE INTO time_slots (day_of_week, start_time, end_time) VALUES ?";
    const values = slots.map(s => [s.day_of_week, s.start_time, s.end_time]);
    const [result] = await db.query(sql, [values]);
    return result;
  }
};

module.exports = TimeSlot;