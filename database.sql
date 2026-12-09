CREATE DATABASE IF NOT EXISTS edumanage_db;
USE edumanage_db;

-- 1. Users Table (Admin, Teacher, Student)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) DEFAULT NULL,
    role ENUM('admin', 'teacher', 'student') NOT NULL,
    phone_or_id VARCHAR(50),
    class_name VARCHAR(50) DEFAULT NULL,
    section VARCHAR(20) DEFAULT NULL,
    roll_no VARCHAR(20) DEFAULT NULL,
    guardian_name VARCHAR(100) DEFAULT NULL,
    assigned_subject VARCHAR(100) DEFAULT NULL,
    is_password_set BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Classes & Sections
CREATE TABLE classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_name VARCHAR(50) NOT NULL,
    section VARCHAR(20) NOT NULL,
    class_teacher VARCHAR(100)
);

-- 3. Subjects
CREATE TABLE subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject_name VARCHAR(100) NOT NULL,
    class_name VARCHAR(50) NOT NULL,
    teacher_name VARCHAR(100)
);

-- 4. Attendance
CREATE TABLE attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    student_name VARCHAR(100),
    class_name VARCHAR(50),
    section VARCHAR(20),
    att_date DATE NOT NULL,
    status ENUM('Present', 'Absent', 'Late') DEFAULT 'Present'
);

-- 5. Examinations
CREATE TABLE exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exam_name VARCHAR(100) NOT NULL,
    class_name VARCHAR(50) NOT NULL,
    exam_date DATE NOT NULL
);

-- 6. Results (Teacher Entry -> Admin Approve)
CREATE TABLE results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    student_name VARCHAR(100),
    roll_no VARCHAR(20),
    class_name VARCHAR(50),
    section VARCHAR(20),
    exam_name VARCHAR(100),
    subject_name VARCHAR(100),
    marks INT NOT NULL,
    grade VARCHAR(10),
    gpa DECIMAL(3,2),
    status ENUM('Pending', 'Published') DEFAULT 'Pending'
);

-- 7. Fees & Payments
CREATE TABLE fees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    student_name VARCHAR(100),
    class_name VARCHAR(50),
    title VARCHAR(100),
    amount DECIMAL(10,2),
    status ENUM('Paid', 'Unpaid') DEFAULT 'Unpaid',
    paid_date DATE DEFAULT NULL
);

-- 8. Notices & Assignments
CREATE TABLE notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    type ENUM('Notice', 'Assignment') DEFAULT 'Notice',
    target_class VARCHAR(50) DEFAULT 'All',
    posted_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Default Admin Account (Email: admin@edumanage.com | Pass: admin123)
INSERT INTO users (name, email, password, role, phone_or_id, is_password_set)
VALUES ('Admin User', 'admin@edumanage.com', 'admin123', 'admin', 'ADM-001', TRUE);

-- Sample Class & Exam
INSERT INTO classes (class_name, section, class_teacher) VALUES ('Class 6', 'A', 'Rahim Uddin');
INSERT INTO exams (exam_name, class_name, exam_date) VALUES ('Half Yearly Examination', 'Class 6', '2026-12-20');