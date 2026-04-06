const db = require("../config/db");

const Subject = {
  getAll: async () => {
    const [rows] = await db.query("SELECT * FROM subjects ORDER BY code ASC");
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query("SELECT * FROM subjects WHERE id = ?", [id]);
    return rows[0];
  },

  create: async (data) => {
    const [result] = await db.query(
      "INSERT INTO subjects (code, name, type, credits) VALUES (?, ?, ?, ?)",
      [data.code, data.name, data.type, data.credits]
    );
    return { id: result.insertId, ...data };
  },

  update: async (id, data) => {
    const [result] = await db.query(
      "UPDATE subjects SET code = ?, name = ?, type = ?, credits = ? WHERE id = ?",
      [data.code, data.name, data.type, data.credits, id]
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query("DELETE FROM subjects WHERE id = ?", [id]);
    return result;
  }
};

module.exports = Subject;