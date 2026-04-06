const db = require("../config/db");

const Teacher = {

  getAll: async (department) => {
    let sql = `
      SELECT t.*, u.email, u.email AS username, u.role,
             JSON_ARRAYAGG(
               JSON_OBJECT('id', s.id, 'name', s.name, 'code', s.code)
             ) AS subjects
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN teacher_subjects ts ON t.id = ts.teacher_id
      LEFT JOIN subjects s ON ts.subject_id = s.id
    `;
    const params = [];
    if (department) {
      sql += " WHERE t.department = ?";
      params.push(department);
    }
    sql += " GROUP BY t.id ORDER BY t.last_name ASC";
    const [rows] = await db.query(sql, params);


    return rows.map((r) => ({
      ...r,
      subjects: r.subjects.filter((s) => s.id !== null)
    }));
  },


  getById: async (id) => {
    const [rows] = await db.query(
      `SELECT t.*, u.email, u.email AS username, u.name, u.role 
       FROM teachers t 
       JOIN users u ON t.user_id = u.id 
       WHERE t.id = ?`,
      [id]
    );
    return rows[0];
  },


  create: async (data) => {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();


      const [userResult] = await conn.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'teacher')",
        [`${data.first_name} ${data.last_name}`, data.email, data.password]
      );


      const [teacherResult] = await conn.query(
        `INSERT INTO teachers (user_id, first_name, last_name, department, max_hours_per_week) 
         VALUES (?, ?, ?, ?, ?)`,
        [
        userResult.insertId,
        data.first_name,
        data.last_name,
        data.department,
        data.max_hours_per_week || 40]

      );

      await conn.commit();
      return { id: teacherResult.insertId, user_id: userResult.insertId };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },


  update: async (id, data) => {
    const [result] = await db.query(
      `UPDATE teachers 
       SET first_name = ?, last_name = ?, department = ?, max_hours_per_week = ? 
       WHERE id = ?`,
      [data.first_name, data.last_name, data.department, data.max_hours_per_week, id]
    );
    return result;
  },


  assignSubjects: async (teacherId, subjectIds) => {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();


      await conn.query("DELETE FROM teacher_subjects WHERE teacher_id = ?", [teacherId]);


      if (subjectIds.length > 0) {
        const values = subjectIds.map((sid) => [teacherId, sid]);
        await conn.query("INSERT INTO teacher_subjects (teacher_id, subject_id) VALUES ?", [values]);
      }

      await conn.commit();
      return true;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },


  delete: async (id) => {
    const [result] = await db.query("DELETE FROM teachers WHERE id = ?", [id]);
    return result;
  }
};

module.exports = Teacher;