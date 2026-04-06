const db = require("../config/db");
const bcrypt = require("bcryptjs");

const User = {
  /** Find user by email or username — supports both fields */
  findByEmail: async (identifier) => {
    const [rows] = await db.query(
      "SELECT id, name, email, password, role FROM users WHERE email = ? OR name = ?",
      [identifier, identifier]
    );
    return rows[0];
  },

  create: async (data) => {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const uname = data.name || data.username || data.email;
    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [uname, data.email || uname, hashedPassword, data.role]
    );
    return { id: result.insertId, name: uname, email: data.email || uname, role: data.role };
  },

  comparePassword: async (candidatePassword, hash) => {
    return await bcrypt.compare(candidatePassword, hash);
  }
};

module.exports = User;