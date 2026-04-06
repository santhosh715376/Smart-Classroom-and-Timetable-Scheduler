const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const Timetable = require('../models/timetable.model');


exports.exportExcel = async (req, res, next) => {
  try {
    const { semester } = req.query;
    if (!semester) return res.status(400).json({ error: "Semester is required" });

    const data = await Timetable.getAll(semester);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(`Timetable-${semester}`);


    sheet.columns = [
    { header: 'Day', key: 'day_of_week', width: 12 },
    { header: 'Time', key: 'time_range', width: 25 },
    { header: 'Group', key: 'student_group', width: 15 },
    { header: 'Subject', key: 'subject_name', width: 30 },
    { header: 'Teacher', key: 'teacher_name', width: 25 },
    { header: 'Room', key: 'room_number', width: 15 }];



    data.forEach((item) => {
      sheet.addRow({
        day_of_week: item.day_of_week,
        time_range: `${item.start_time} - ${item.end_time}`,
        student_group: item.student_group,
        subject_name: item.subject_name,
        teacher_name: item.teacher_name,
        room_number: item.room_number
      });
    });


    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };


    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Timetable-${semester}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();

  } catch (err) {
    next(err);
  }
};


exports.exportPDF = async (req, res, next) => {
  try {
    const { semester } = req.query;
    if (!semester) return res.status(400).json({ error: "Semester is required" });

    const data = await Timetable.getAll(semester);

    const doc = new PDFDocument({ layout: 'landscape', margin: 30 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Timetable-${semester}.pdf`);
    doc.pipe(res);


    doc.fontSize(20).text(`Timetable Report - ${semester}`, { align: "center" });
    doc.moveDown();


    const drawRow = (y, day, time, group, subject, teacher, room) => {
      doc.fontSize(10);
      doc.text(day, 40, y);
      doc.text(time, 100, y);
      doc.text(group, 220, y);
      doc.text(subject, 300, y);
      doc.text(teacher, 480, y);
      doc.text(room, 650, y);
    };

    let currentY = doc.y;
    doc.rect(doc.x, currentY - 5, 750, 20).fill("#f0f0f0").stroke();
    doc.fillColor("#000000");
    drawRow(currentY, "Day", "Time Slot", "Group", "Subject", "Teacher", "Room");
    currentY += 25;


    data.forEach((item, index) => {
      if (currentY > 500) {
        doc.addPage({ layout: 'landscape' });
        currentY = 50;
      }
      drawRow(currentY, item.day_of_week, `${item.start_time}-${item.end_time}`, item.student_group, item.subject_name, item.teacher_name, item.room_number);
      currentY += 20;
    });

    doc.end();

  } catch (err) {
    next(err);
  }
};