const TimeSlot = require("../models/timeslot.model");


exports.getAllTimeSlots = async (req, res, next) => {
  try {
    const { day } = req.query;
    const slots = await TimeSlot.getAll(day);
    res.json({ success: true, count: slots.length, data: slots });
  } catch (err) {
    next(err);
  }
};


exports.getTimeSlotById = async (req, res, next) => {
  try {
    const slot = await TimeSlot.getById(req.params.id);
    if (!slot) {
      return res.status(404).json({ success: false, message: "Time slot not found" });
    }
    res.json({ success: true, data: slot });
  } catch (err) {
    next(err);
  }
};


exports.createTimeSlot = async (req, res, next) => {
  try {
    const { day_of_week, start_time, end_time } = req.body;

    if (!day_of_week || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        message: "day_of_week, start_time, and end_time are required"
      });
    }

    const result = await TimeSlot.create(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.
      status(409).
      json({ success: false, message: "This time slot already exists" });
    }
    next(err);
  }
};


exports.updateTimeSlot = async (req, res, next) => {
  try {
    const result = await TimeSlot.update(req.params.id, req.body);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Time slot not found" });
    }
    res.json({ success: true, message: "Time slot updated" });
  } catch (err) {
    next(err);
  }
};


exports.deleteTimeSlot = async (req, res, next) => {
  try {
    const result = await TimeSlot.delete(req.params.id);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Time slot not found" });
    }
    res.json({ success: true, message: "Time slot deleted" });
  } catch (err) {
    next(err);
  }
};

exports.bulkCreateTimeSlots = async (req, res, next) => {
  try {
    const { slots } = req.body;
    if (!slots || !Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({ success: false, message: "Array of slots is required" });
    }
    const result = await TimeSlot.bulkCreate(slots);
    res.json({ success: true, message: `Created slots, affected rows: ${result.affectedRows}` });
  } catch (err) {
    next(err);
  }
};