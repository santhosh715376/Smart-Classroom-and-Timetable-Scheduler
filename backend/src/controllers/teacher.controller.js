const Teacher = require("../models/teacher.model");


exports.getAllTeachers = async (req, res, next) => {
  try {
    const { department } = req.query;
    const teachers = await Teacher.getAll(department);
    res.json({ success: true, count: teachers.length, data: teachers });
  } catch (err) {
    next(err);
  }
};


exports.getTeacherById = async (req, res, next) => {
  try {
    const teacher = await Teacher.getById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};


exports.createTeacher = async (req, res, next) => {
  try {
    const { first_name, last_name, department, max_hours_per_week } = req.body;
    const email = req.body.email || req.body.username;
    const password = req.body.password || req.body.password_hash;

    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({
        success: false,
        message: "email (or username), password, first_name and last_name are required"
      });
    }

    req.body.email = email;
    req.body.password = password;

    const result = await Teacher.create(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Email already exists" });
    }
    next(err);
  }
};


exports.updateTeacher = async (req, res, next) => {
  try {
    const result = await Teacher.update(req.params.id, req.body);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }
    res.json({ success: true, message: "Teacher updated" });
  } catch (err) {
    next(err);
  }
};


exports.assignSubjects = async (req, res, next) => {
  try {
    const { subjectIds } = req.body;
    await Teacher.assignSubjects(req.params.id, subjectIds || []);
    res.json({ success: true, message: "Teacher subjects assigned" });
  } catch (err) {
    next(err);
  }
};

exports.deleteTeacher = async (req, res, next) => {
  try {
    const result = await Teacher.delete(req.params.id);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }
    res.json({ success: true, message: "Teacher deleted" });
  } catch (err) {
    next(err);
  }
};