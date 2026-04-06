
-- 1. Users
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'teacher', 'student') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Teachers
CREATE TABLE teachers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    department VARCHAR(100),
    max_hours_per_week INT DEFAULT 40,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Subjects
CREATE TABLE subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    type ENUM('lecture', 'lab', 'seminar', 'theory cum lab') NOT NULL DEFAULT 'lecture',
    credits INT NOT NULL
);

-- 4. Teacher_Subjects (Many-to-Many linking)
CREATE TABLE teacher_subjects (
    teacher_id INT,
    subject_id INT,
    PRIMARY KEY (teacher_id, subject_id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

-- 5. Classrooms
CREATE TABLE classrooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    capacity INT NOT NULL,
    type ENUM('lecture', 'lab', 'seminar', 'theory cum lab') NOT NULL DEFAULT 'lecture'
);

-- 6. TimeSlots
CREATE TABLE time_slots (
    id INT PRIMARY KEY AUTO_INCREMENT,
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    UNIQUE (day_of_week, start_time, end_time)
);

-- 7. Timetable (The Final Schedule)
CREATE TABLE timetable (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    subject_id INT NOT NULL,
    classroom_id INT NOT NULL,
    time_slot_id INT NOT NULL,
    student_group VARCHAR(50) NOT NULL,
    semester VARCHAR(20) NOT NULL,
    
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
    FOREIGN KEY (time_slot_id) REFERENCES time_slots(id) ON DELETE CASCADE,
    
    -- Absolute SQL-Level constraints preventing double-bookings
    UNIQUE (classroom_id, time_slot_id, semester),
    UNIQUE (teacher_id, time_slot_id, semester),
    UNIQUE (student_group, time_slot_id, semester)
);

-- 8. Constraints (AI Solver Configuration)
CREATE TABLE constraints (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NULL,
    classroom_id INT NULL,
    rule_type VARCHAR(50) NOT NULL,
    rule_value JSON NOT NULL,
    is_hard_constraint BOOLEAN DEFAULT TRUE,
    
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE
);
