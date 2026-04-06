const Timetable = require("../models/timetable.model");
const TimetableGenerator = require("../services/timetableGenerator");

const DAY_ORDER = [
"Monday",
"Tuesday",
"Wednesday",
"Thursday",
"Friday",
"Saturday",
"Sunday"];

const ROOM_TYPES = ["lecture", "lab", "seminar"];

const parseIntegerSet = (value) => {
  if (!Array.isArray(value)) return new Set();
  return new Set(
    value.
    map((item) => Number(item)).
    filter((item) => Number.isFinite(item))
  );
};

const parseStringSet = (value, allowed) => {
  if (!Array.isArray(value)) return new Set();
  return new Set(
    value.
    map((item) => typeof item === "string" ? item.trim() : "").
    filter((item) => item && (!allowed || allowed.includes(item)))
  );
};

const normalizeGenerationOptions = (body = {}) => {
  const optionsSource = body.options && typeof body.options === "object" ?
  body.options :
  body;

  const studentGroup =
  typeof optionsSource.studentGroup === "string" && optionsSource.studentGroup.trim() ?
  optionsSource.studentGroup.trim() :
  "Group-A";

  const strictMode = Boolean(optionsSource.strictMode);
  const matchRoomTypeBySubject = optionsSource.matchRoomTypeBySubject !== false;

  const groupSizeRaw = Number(optionsSource.groupSize);
  const groupSize = Number.isFinite(groupSizeRaw) && groupSizeRaw > 0 ?
  Math.floor(groupSizeRaw) :
  null;

  const maxSlotsRaw = Number(optionsSource.maxSlotsPerSubject);
  const maxSlotsPerSubject = Number.isFinite(maxSlotsRaw) && maxSlotsRaw > 0 ?
  Math.floor(maxSlotsRaw) :
  null;

  return {
    studentGroup,
    groupSize,
    strictMode,
    matchRoomTypeBySubject,
    maxSlotsPerSubject,
    department: typeof optionsSource.department === "string" ? optionsSource.department.trim() : null,
    preferredDays: parseStringSet(optionsSource.preferredDays, DAY_ORDER),
    allowedRoomTypes: parseStringSet(optionsSource.allowedRoomTypes, ROOM_TYPES),
    selectedTeacherIds: parseIntegerSet(optionsSource.selectedTeacherIds),
    selectedSubjectIds: parseIntegerSet(optionsSource.selectedSubjectIds),
    compact: optionsSource.compact !== false,
    maximize: Boolean(optionsSource.maximize),
    maxPeriodsPerDay: Number(optionsSource.maxPeriodsPerDay) || 2
  };
};

const parseSubjectIds = (value) => {
  if (Array.isArray(value)) return value.filter((id) => id !== null && id !== undefined);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ?
      parsed.filter((id) => id !== null && id !== undefined) :
      [];
    } catch {
      return [];
    }
  }
  return [];
};

const buildFeasibilityDiagnostics = ({ teachers, classrooms, timeSlots, requirements }) => {
  const reasons = [];

  if (!teachers.length) {
    reasons.push("No teachers are configured.");
  }
  if (!classrooms.length) {
    reasons.push("No classrooms are configured.");
  }
  if (!timeSlots.length) {
    reasons.push("No time slots are configured.");
  }
  if (!requirements.length) {
    reasons.push("No teachable requirements were generated from teacher-subject mappings.");
  }

  const totalSlotsNeeded = requirements.reduce(
    (sum, req) => sum + (Number(req.slots_needed) || 0),
    0
  );
  const availableRoomSlots = classrooms.length * timeSlots.length;

  if (totalSlotsNeeded > availableRoomSlots) {
    reasons.push(
      `Insufficient room-slot capacity: need ${totalSlotsNeeded} total slots but only ${availableRoomSlots} are available (${classrooms.length} room(s) x ${timeSlots.length} time slot(s)).`
    );
  }

  const groupDemand = new Map();
  requirements.forEach((req) => {
    const key = req.student_group || "Default";
    groupDemand.set(key, (groupDemand.get(key) || 0) + (Number(req.slots_needed) || 0));
  });
  for (const [group, demand] of groupDemand.entries()) {
    if (demand > timeSlots.length) {
      reasons.push(
        `Student group \"${group}\" needs ${demand} slots, but only ${timeSlots.length} time slot(s) exist.`
      );
    }
  }

  const teacherDemand = new Map();
  requirements.forEach((req) => {
    teacherDemand.set(
      req.teacher_id,
      (teacherDemand.get(req.teacher_id) || 0) + (Number(req.slots_needed) || 0)
    );
  });

  const teacherLookup = new Map(teachers.map((t) => [t.id, t]));
  for (const [teacherId, demand] of teacherDemand.entries()) {
    const teacher = teacherLookup.get(teacherId);
    const teacherName = [teacher?.first_name, teacher?.last_name].
    filter(Boolean).
    join(" ") || `Teacher ${teacherId}`;

    if (demand > timeSlots.length) {
      reasons.push(
        `${teacherName} needs ${demand} slots, but only ${timeSlots.length} distinct time slot(s) exist.`
      );
    }

  }

  requirements.forEach((req) => {
    const eligibleRooms = classrooms.filter(
      (room) => Number(room.capacity) >= Number(req.group_size || 0)
    ).length;
    if (eligibleRooms === 0) {
      reasons.push(
        `No classroom can host ${req.subject_code || "subject"} for ${req.student_group || "group"} with group size ${req.group_size}.`
      );
    }
  });

  return {
    reasons: [...new Set(reasons)],
    metrics: {
      teachers: teachers.length,
      classrooms: classrooms.length,
      timeSlots: timeSlots.length,
      requirements: requirements.length,
      totalSlotsNeeded,
      availableRoomSlots
    }
  };
};

const runBestEffortGeneration = ({ teachers, subjects, classrooms, timeSlots, requirements, semester, occupied_slots }) => {
  const generator = new TimetableGenerator({
    teachers,
    subjects,
    rooms: classrooms,
    timeSlots,
    requirements: requirements.map((req) => ({ ...req, semester })),
    occupied_slots
  });
  return generator.generate();
};


exports.getTimetable = async (req, res, next) => {
  try {
    const { semester } = req.query;
    const timetable = await Timetable.getAll(semester);
    res.json({ success: true, count: timetable.length, data: timetable });
  } catch (err) {
    next(err);
  }
};


exports.getTeacherTimetable = async (req, res, next) => {
  try {
    const { semester } = req.query;
    if (!semester) {
      return res.status(400).json({ success: false, message: "semester is required" });
    }
    const timetable = await Timetable.getByTeacher(req.params.teacherId, semester);
    res.json({ success: true, count: timetable.length, data: timetable });
  } catch (err) {
    next(err);
  }
};


exports.getGroupTimetable = async (req, res, next) => {
  try {
    const { semester } = req.query;
    if (!semester) {
      return res.status(400).json({ success: false, message: "semester is required" });
    }
    const timetable = await Timetable.getByStudentGroup(req.params.group, semester);
    res.json({ success: true, count: timetable.length, data: timetable });
  } catch (err) {
    next(err);
  }
};


exports.generateTimetable = async (req, res, next) => {
  try {
    const { semester } = req.body;
    const options = normalizeGenerationOptions(req.body);

    if (!semester) {
      return res.status(400).json({ success: false, message: "semester is required" });
    }


    const db = require("../config/db");

    const [teachers] = await db.query(
      `SELECT t.id, t.first_name, t.last_name, t.department, t.max_hours_per_week,
              JSON_ARRAYAGG(ts.subject_id) AS subject_ids
       FROM teachers t
       LEFT JOIN teacher_subjects ts ON t.id = ts.teacher_id
       ${options.department ? "WHERE t.department = ?" : ""}
       GROUP BY t.id`,
      options.department ? [options.department] : []
    );

    const [subjectsRaw] = await db.query("SELECT * FROM subjects");
    const [classroomsRaw] = await db.query("SELECT * FROM classrooms");
    const [timeSlotsRaw] = await db.query("SELECT * FROM time_slots");
    const [constraints] = await db.query("SELECT * FROM constraints");

    const filteredTeachers = options.selectedTeacherIds.size ?
    teachers.filter((teacher) => options.selectedTeacherIds.has(teacher.id)) :
    teachers;

    const filteredSubjects = options.selectedSubjectIds.size ?
    subjectsRaw.filter((subject) => options.selectedSubjectIds.has(subject.id)) :
    subjectsRaw;

    const classrooms = options.allowedRoomTypes.size ?
    classroomsRaw.filter((room) => options.allowedRoomTypes.has(room.type)) :
    classroomsRaw;

    const timeSlots = options.preferredDays.size ?
    timeSlotsRaw.filter((slot) => options.preferredDays.has(slot.day_of_week)) :
    timeSlotsRaw;


    const requirements = [];
    const maxRoomCapacity = classrooms.reduce(
      (max, room) => Math.max(max, Number(room.capacity) || 0),
      0
    );
    const defaultGroupSize = options.groupSize || (maxRoomCapacity > 0 ? Math.min(30, maxRoomCapacity) : 30);
    const filteredSubjectMap = new Map(filteredSubjects.map((subject) => [subject.id, subject]));

    filteredTeachers.forEach((t) => {
      const teacherSubjectIds = parseSubjectIds(t.subject_ids);
      teacherSubjectIds.forEach((subId) => {
        const sub = filteredSubjectMap.get(subId);
        if (sub) {
          const requestedSlots = Number(sub.credits) || 3;
          let slotsNeeded = options.maxSlotsPerSubject ?
          Math.min(requestedSlots, options.maxSlotsPerSubject) :
          requestedSlots;

          // If maximize is enabled, we'll scale this up after gathering all requirements for the group
          
          requirements.push({
            teacher_id: t.id,
            subject_id: sub.id,
            subject_code: sub.code,
            student_group: options.studentGroup,
            slots_needed: slotsNeeded,
            base_slots: slotsNeeded, // store original for reference
            group_size: defaultGroupSize,
            required_room_type: options.matchRoomTypeBySubject ? sub.type : null,
            semester
          });
        }
      });
    });

    if (requirements.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No schedulable teacher-subject assignments found for the selected customization options."
      });
    }

    // Apply maximize logic: increase slots_needed to fill the week if space allows
    if (options.maximize) {
      const weeklySlotsAvailable = timeSlots.length; // Max slots per group
      const currentTotalNeeded = requirements.reduce((sum, r) => sum + r.slots_needed, 0);
      
      if (currentTotalNeeded < weeklySlotsAvailable) {
        const extra = weeklySlotsAvailable - currentTotalNeeded;
        // Distribute extra slots among requirements
        for (let i = 0; i < extra; i++) {
          requirements[i % requirements.length].slots_needed++;
        }
      }
    }

    const diagnostics = buildFeasibilityDiagnostics({
      teachers: filteredTeachers,
      classrooms,
      timeSlots,
      requirements
    });

    if (diagnostics.reasons.length > 0 && options.strictMode) {
      return res.status(422).json({
        success: false,
        message: "Schedule is infeasible with current strict customization settings",
        details: {
          reasons: diagnostics.reasons,
          metrics: diagnostics.metrics,
          options: {
            ...options,
            preferredDays: Array.from(options.preferredDays),
            allowedRoomTypes: Array.from(options.allowedRoomTypes),
            selectedTeacherIds: Array.from(options.selectedTeacherIds),
            selectedSubjectIds: Array.from(options.selectedSubjectIds)
          }
        }
      });
    }


    if (diagnostics.reasons.length > 0) {
      const bestEffort = runBestEffortGeneration({
        teachers: filteredTeachers,
        subjects: filteredSubjects,
        classrooms,
        timeSlots,
        requirements,
        semester,
        occupied_slots: otherBookings.map(b => ({
          time_slot_id: b.time_slot_id,
          classroom_id: b.classroom_id,
          teacher_id: b.teacher_id,
          student_group: b.student_group
        }))
      });

      if (!bestEffort.assignments.length) {
        return res.status(422).json({
          success: false,
          message: "Schedule is infeasible with current data",
          details: {
            reasons: diagnostics.reasons,
            metrics: diagnostics.metrics,
            unassigned: bestEffort.unassigned
          }
        });
      }

      if (options.department) {
        await Timetable.deleteByDepartment(options.department, semester);
      } else {
        await Timetable.deleteBySemester(semester);
      }
      await Timetable.bulkCreate(bestEffort.assignments);

      return res.status(201).json({
        success: true,
        partial: true,
        message: `Generated partial timetable (${bestEffort.assignments.length}/${diagnostics.metrics.totalSlotsNeeded} slots) because strict constraints are infeasible.`,
        warnings: diagnostics.reasons,
        generationOptions: {
          ...options,
          preferredDays: Array.from(options.preferredDays),
          allowedRoomTypes: Array.from(options.allowedRoomTypes),
          selectedTeacherIds: Array.from(options.selectedTeacherIds),
          selectedSubjectIds: Array.from(options.selectedSubjectIds)
        },
        unassigned: bestEffort.unassigned,
        data: bestEffort.assignments
      });
    }


    const [otherBookings] = options.department ? 
      await db.query(
        "SELECT * FROM timetable WHERE semester = ? AND teacher_id NOT IN (SELECT id FROM teachers WHERE department = ?)",
        [semester, options.department]
      ) : [[], []];

    const AI_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const aiResponse = await fetch(`${AI_URL}/solve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        semester,
        teachers: filteredTeachers,
        time_slots: timeSlots,
        classrooms,
        requirements,
        constraints,
        compact: options.compact,
        max_slots_per_day: options.maxPeriodsPerDay,
        occupied_slots: otherBookings.map(b => ({
          time_slot_id: b.time_slot_id,
          classroom_id: b.classroom_id,
          teacher_id: b.teacher_id,
          student_group: b.student_group
        }))
      })
    });

    if (!aiResponse.ok) {
      let errBody = {};
      try {
        errBody = await aiResponse.json();
      } catch {
        errBody = { message: "AI service returned a non-JSON error response" };
      }

      if (options.strictMode) {
        return res.status(422).json({
          success: false,
          message: "AI solver could not satisfy strict customization settings",
          details: {
            ...errBody,
            reasons: diagnostics.reasons,
            metrics: diagnostics.metrics
          }
        });
      }

      const bestEffort = runBestEffortGeneration({
        teachers: filteredTeachers,
        subjects: filteredSubjects,
        classrooms,
        timeSlots,
        requirements,
        semester,
        occupied_slots: otherBookings.map(b => ({
          time_slot_id: b.time_slot_id,
          classroom_id: b.classroom_id,
          teacher_id: b.teacher_id,
          student_group: b.student_group
        }))
      });

      if (!bestEffort.assignments.length) {
        return res.status(422).json({
          success: false,
          message: "AI solver could not find a feasible schedule",
          details: {
            ...errBody,
            metrics: diagnostics.metrics
          }
        });
      }

      await Timetable.deleteBySemester(semester);
      await Timetable.bulkCreate(bestEffort.assignments);

      return res.status(201).json({
        success: true,
        partial: true,
        message: `AI solver could not satisfy all hard constraints. Generated partial timetable (${bestEffort.assignments.length}/${diagnostics.metrics.totalSlotsNeeded} slots).`,
        warnings: [errBody.message || "AI solver could not satisfy all constraints"],
        generationOptions: {
          ...options,
          preferredDays: Array.from(options.preferredDays),
          allowedRoomTypes: Array.from(options.allowedRoomTypes),
          selectedTeacherIds: Array.from(options.selectedTeacherIds),
          selectedSubjectIds: Array.from(options.selectedSubjectIds)
        },
        unassigned: bestEffort.unassigned,
        data: bestEffort.assignments
      });
    }

    const { schedule } = await aiResponse.json();


    if (options.department) {
      await Timetable.deleteByDepartment(options.department, semester);
    } else {
      await Timetable.deleteBySemester(semester);
    }
    const insertResult = await Timetable.bulkCreate(schedule);

    res.status(201).json({
      success: true,
      message: `Timetable generated with ${insertResult.affectedRows} slots`,
      generationOptions: {
        ...options,
        preferredDays: Array.from(options.preferredDays),
        allowedRoomTypes: Array.from(options.allowedRoomTypes),
        selectedTeacherIds: Array.from(options.selectedTeacherIds),
        selectedSubjectIds: Array.from(options.selectedSubjectIds)
      },
      data: schedule
    });
  } catch (err) {
    next(err);
  }
};


exports.clearTimetable = async (req, res, next) => {
  try {
    const result = await Timetable.deleteBySemester(req.params.semester);
    res.json({
      success: true,
      message: `Cleared ${result.affectedRows} timetable entries for ${req.params.semester}`
    });
  } catch (err) {
    next(err);
  }
};