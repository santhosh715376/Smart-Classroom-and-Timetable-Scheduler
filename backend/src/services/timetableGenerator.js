














class TimetableGenerator {
  constructor(data) {
    this.teachers = data.teachers;
    this.subjects = data.subjects;
    this.rooms = data.rooms;
    this.timeSlots = data.timeSlots;
    this.requirements = data.requirements;

    this.teacherAvailability = new Set();
    this.groupAvailability = new Set();
    this.roomAvailability = new Set();

    this.timetable = [];

    // Honor already occupied slots from other departments/selections
    (data.occupied_slots || []).forEach(occ => {
      if (occ.teacher_id && occ.time_slot_id) this.teacherAvailability.add(`${occ.teacher_id}_${occ.time_slot_id}`);
      if (occ.student_group && occ.time_slot_id) this.groupAvailability.add(`${occ.student_group}_${occ.time_slot_id}`);
      if (occ.classroom_id && occ.time_slot_id) this.roomAvailability.add(`${occ.classroom_id}_${occ.time_slot_id}`);
    });
  }

  generate() {
    this.timetable = [];
    // Resetting only temporary sets, keep initial availability
    // Note: In current simple impl, we should don't clear them at start of generate() 
    // if constructor already populated them. 
    // Actually, constructor runs every time anyway from controller.
    
    const result = {
      success: true,
      assignments: [],
      unassigned: []
    };


    for (const req of this.requirements) {
      const { student_group, subject_id, teacher_id, slots_needed, semester } = req;

      for (let i = 0; i < slots_needed; i++) {
        let assigned = false;


        for (const slot of this.timeSlots) {
          if (assigned) break;

          const teacherKey = `${teacher_id}_${slot.id}`;
          const groupKey = `${student_group}_${slot.id}`;


          if (this.teacherAvailability.has(teacherKey) || this.groupAvailability.has(groupKey)) {
            continue;
          }


          for (const room of this.rooms) {
            if ((Number(req.group_size) || 0) > 0 && Number(room.capacity || 0) < Number(req.group_size)) {
              continue;
            }
            if (req.required_room_type && room.type && room.type !== req.required_room_type) {
              continue;
            }

            const roomKey = `${room.id}_${slot.id}`;
            if (this.roomAvailability.has(roomKey)) {
              continue;
            }


            this.teacherAvailability.add(teacherKey);
            this.groupAvailability.add(groupKey);
            this.roomAvailability.add(roomKey);

            this.timetable.push({
              teacher_id,
              subject_id,
              classroom_id: room.id,
              time_slot_id: slot.id,
              student_group,
              semester
            });

            assigned = true;
            break;
          }
        }

        if (!assigned) {
          result.success = false;
          result.unassigned.push({
            student_group,
            subject_id,
            teacher_id,
            slot_index: i
          });
        }
      }
    }

    result.assignments = this.timetable;
    return result;
  }
}

module.exports = TimetableGenerator;