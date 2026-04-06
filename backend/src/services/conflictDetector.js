









class ConflictDetector {
  static detect(assignments) {
    const conflicts = [];


    const teacherMap = new Map();
    const roomMap = new Map();
    const groupMap = new Map();

    assignments.forEach((assignment, index) => {
      const { teacher_id, classroom_id, time_slot_id, student_group } = assignment;

      const tKey = `${teacher_id}_${time_slot_id}`;
      const rKey = `${classroom_id}_${time_slot_id}`;
      const gKey = `${student_group}_${time_slot_id}`;


      if (teacherMap.has(tKey)) {
        conflicts.push({
          type: 'Teacher Overlap',
          key: tKey,
          message: `Teacher ${teacher_id} is double-booked at slot ${time_slot_id}`,
          indices: [teacherMap.get(tKey).index, index]
        });
      } else {
        teacherMap.set(tKey, { ...assignment, index });
      }


      if (roomMap.has(rKey)) {
        conflicts.push({
          type: 'Room Overlap',
          key: rKey,
          message: `Room ${classroom_id} is double-booked at slot ${time_slot_id}`,
          indices: [roomMap.get(rKey).index, index]
        });
      } else {
        roomMap.set(rKey, { ...assignment, index });
      }


      if (groupMap.has(gKey)) {
        conflicts.push({
          type: 'Group Overlap',
          key: gKey,
          message: `Student Group ${student_group} has multiple classes at slot ${time_slot_id}`,
          indices: [groupMap.get(gKey).index, index]
        });
      } else {
        groupMap.set(gKey, { ...assignment, index });
      }
    });

    return {
      hasConflicts: conflicts.length > 0,
      conflicts
    };
  }
}

module.exports = ConflictDetector;