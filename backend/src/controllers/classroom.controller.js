const Classroom = require("../models/classroom.model");


exports.getAllClassrooms = async (req, res, next) => {
  try {
    const { type } = req.query;
    const classrooms = await Classroom.getAll(type);
    res.json({ success: true, count: classrooms.length, data: classrooms });
  } catch (err) {
    next(err);
  }
};


exports.getClassroomById = async (req, res, next) => {
  try {
    const classroom = await Classroom.getById(req.params.id);
    if (!classroom) {
      return res.status(404).json({ success: false, message: "Classroom not found" });
    }
    res.json({ success: true, data: classroom });
  } catch (err) {
    next(err);
  }
};


exports.createClassroom = async (req, res, next) => {
  try {
    const { room_number, capacity, type } = req.body;

    if (!room_number || !capacity) {
      return res.status(400).json({
        success: false,
        message: "room_number and capacity are required"
      });
    }

    const result = await Classroom.create(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Room number already exists" });
    }
    next(err);
  }
};


exports.updateClassroom = async (req, res, next) => {
  try {
    const result = await Classroom.update(req.params.id, req.body);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Classroom not found" });
    }
    res.json({ success: true, message: "Classroom updated" });
  } catch (err) {
    next(err);
  }
};


exports.deleteClassroom = async (req, res, next) => {
  try {
    const result = await Classroom.delete(req.params.id);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Classroom not found" });
    }
    res.json({ success: true, message: "Classroom deleted" });
  } catch (err) {
    next(err);
  }
};