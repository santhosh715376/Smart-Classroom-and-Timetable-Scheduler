const TimetableGenerator = require('../src/services/timetableGenerator');


const sampleData = {
  teachers: [
  { id: 1, name: 'Dr. Alice Smith', department: 'CS' },
  { id: 2, name: 'Prof. Bob Jones', department: 'Math' }],

  subjects: [
  { id: 1, name: 'Data Structures', code: 'CS101', credits: 4 },
  { id: 2, name: 'Calculus I', code: 'MA101', credits: 4 }],

  rooms: [
  { id: 1, room_number: '101', type: 'Lecture', capacity: 60 },
  { id: 2, room_number: '102', type: 'Lecture', capacity: 40 }],

  timeSlots: [
  { id: 1, day_of_week: 'Monday', start_time: '09:00:00', end_time: '10:00:00' },
  { id: 2, day_of_week: 'Monday', start_time: '10:00:00', end_time: '11:00:00' },
  { id: 3, day_of_week: 'Tuesday', start_time: '09:00:00', end_time: '10:00:00' },
  { id: 4, day_of_week: 'Tuesday', start_time: '10:00:00', end_time: '11:00:00' }],

  requirements: [
  { student_group: 'CS-A', subject_id: 1, teacher_id: 1, slots_needed: 2, semester: 'Spring 2026' },
  { student_group: 'CS-B', subject_id: 1, teacher_id: 1, slots_needed: 2, semester: 'Spring 2026' },
  { student_group: 'MA-A', subject_id: 2, teacher_id: 2, slots_needed: 2, semester: 'Spring 2026' }]

};


const generator = new TimetableGenerator(sampleData);


const result = generator.generate();


console.log('--- Algorithm Logic Summary ---');
console.log('1. Define availability for Teachers, Rooms, and Student Groups.');
console.log('2. Iterate through requirements (Group-Subject-Teacher-Slots).');
console.log('3. Assign the first available (TimeSlot, Room) where all three are free.');
console.log('-------------------------------\n');

if (result.success) {
  console.log('SUCCESS: Timetable generated successfully!\n');
  console.log('Generated Assignments:');
  console.table(result.assignments.map((a) => ({
    Group: a.student_group,
    TeacherID: a.teacher_id,
    SubjectID: a.subject_id,
    RoomID: a.classroom_id,
    SlotID: a.time_slot_id
  })));
} else {
  console.log('FAILED: Unable to assign all slots.');
  console.log('Unassigned slots:', result.unassigned);
}