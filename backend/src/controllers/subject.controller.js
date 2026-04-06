const Subject = require("../models/subject.model");


exports.getAllSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.getAll();
    res.json({ success: true, count: subjects.length, data: subjects });
  } catch (err) {
    next(err);
  }
};


exports.getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.getById(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }
    res.json({ success: true, data: subject });
  } catch (err) {
    next(err);
  }
};


exports.createSubject = async (req, res, next) => {
  try {
    const { code, name, type, credits } = req.body;

    if (!code || !name || !credits) {
      return res.status(400).json({
        success: false,
        message: "code, name, and credits are required"
      });
    }

    const result = await Subject.create(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Subject code already exists" });
    }
    next(err);
  }
};


exports.updateSubject = async (req, res, next) => {
  try {
    const result = await Subject.update(req.params.id, req.body);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }
    res.json({ success: true, message: "Subject updated" });
  } catch (err) {
    next(err);
  }
};


exports.deleteSubject = async (req, res, next) => {
  try {
    const result = await Subject.delete(req.params.id);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }
    res.json({ success: true, message: "Subject deleted" });
  } catch (err) {
    next(err);
  }
};