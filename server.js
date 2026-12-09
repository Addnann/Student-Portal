require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// MySQL Connection Pool
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

db.getConnection((err, conn) => {
    if (err) console.error('MySQL Connection Failed:', err.message);
    else {
        console.log('Connected to MySQL Database!');
        conn.release();
    }
});

// Grade & GPA Calculator Helper
function calculateGradeGPA(marks) {
    if (marks >= 80) return { grade: 'A+', gpa: 5.00 };
    if (marks >= 70) return { grade: 'A', gpa: 4.00 };
    if (marks >= 60) return { grade: 'A-', gpa: 3.50 };
    if (marks >= 50) return { grade: 'B', gpa: 3.00 };
    if (marks >= 40) return { grade: 'C', gpa: 2.00 };
    if (marks >= 33) return { grade: 'D', gpa: 1.00 };
    return { grade: 'F', gpa: 0.00 };
}

// ================= AUTHENTICATION APIs =================

// Login
app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body;
    db.query('SELECT * FROM users WHERE email = ? AND role = ?', [email, role], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'User not found for this role!' });

        const user = results[0];
        if (!user.is_password_set || !user.password) {
            return res.status(403).json({ message: 'Password not set yet! Please use "First Time Setup" tab to set your password.' });
        }
        if (user.password !== password) {
            return res.status(401).json({ message: 'Invalid password!' });
        }

        const { password: _, ...safeUser } = user;
        res.json({ message: 'Login successful', user: safeUser });
    });
});

// First-time Password Setup (For Admin-created Teacher/Student)
app.post('/api/auth/setup-password', (req, res) => {
    const { email, role, newPassword } = req.body;
    db.query('SELECT * FROM users WHERE email = ? AND role = ?', [email, role], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            return res.status(404).json({ message: 'No account found with this email. Contact Admin to create your account first.' });
        }

        db.query('UPDATE users SET password = ?, is_password_set = TRUE WHERE id = ?', [newPassword, results[0].id], (err2) => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ message: 'Password set successfully! You can now login.' });
        });
    });
});

// ================= USERS (STUDENTS & TEACHERS) =================

app.get('/api/users', (req, res) => {
    const { role } = req.query;
    let sql = 'SELECT id, name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject, is_password_set FROM users';
    const params = [];
    if (role) {
        sql += ' WHERE role = ?';
        params.push(role);
    }
    sql += ' ORDER BY id DESC';
    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Admin creates Student or Teacher (Password stays null until user sets it)
app.post('/api/users', (req, res) => {
    const { name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject } = req.body;
    const sql = `INSERT INTO users (name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject, is_password_set)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE)`;
    db.query(sql, [name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `${role.toUpperCase()} added! Password setup link sent to ${email}.`, id: result.insertId });
    });
});

app.delete('/api/users/:id', (req, res) => {
    db.query('DELETE FROM users WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted successfully' });
    });
});

// ================= CLASSES, SUBJECTS & EXAMS =================

app.get('/api/classes', (req, res) => {
    db.query('SELECT * FROM classes ORDER BY id DESC', (err, rows) => res.json(rows || []));
});

app.post('/api/classes', (req, res) => {
    const { class_name, section, class_teacher } = req.body;
    db.query('INSERT INTO classes (class_name, section, class_teacher) VALUES (?, ?, ?)', [class_name, section, class_teacher], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Class created!' });
    });
});

app.get('/api/subjects', (req, res) => {
    db.query('SELECT * FROM subjects ORDER BY id DESC', (err, rows) => res.json(rows || []));
});

app.post('/api/subjects', (req, res) => {
    const { subject_name, class_name, teacher_name } = req.body;
    db.query('INSERT INTO subjects (subject_name, class_name, teacher_name) VALUES (?, ?, ?)', [subject_name, class_name, teacher_name], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Subject assigned!' });
    });
});

app.get('/api/exams', (req, res) => {
    db.query('SELECT * FROM exams ORDER BY id DESC', (err, rows) => res.json(rows || []));
});

app.post('/api/exams', (req, res) => {
    const { exam_name, class_name, exam_date } = req.body;
    db.query('INSERT INTO exams (exam_name, class_name, exam_date) VALUES (?, ?, ?)', [exam_name, class_name, exam_date], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Exam scheduled!' });
    });
});

// ================= ATTENDANCE =================

app.get('/api/attendance', (req, res) => {
    const { student_id } = req.query;
    let sql = 'SELECT * FROM attendance';
    const params = [];
    if (student_id) {
        sql += ' WHERE student_id = ?';
        params.push(student_id);
    }
    sql += ' ORDER BY att_date DESC, id DESC';
    db.query(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/attendance', (req, res) => {
    const { records } = req.body; // Array of attendance items
    const values = records.map(r => [r.student_id, r.student_name, r.class_name, r.section, r.att_date, r.status]);
    const sql = 'INSERT INTO attendance (student_id, student_name, class_name, section, att_date, status) VALUES ?';
    db.query(sql, [values], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Attendance saved!' });
    });
});

// ================= RESULTS (TEACHER ENTRY -> ADMIN APPROVE -> STUDENT VIEW) =================

app.get('/api/results', (req, res) => {
    const { role, student_id } = req.query;
    let sql = 'SELECT * FROM results';
    const params = [];

    if (role === 'student') {
        sql += ' WHERE student_id = ? AND status = "Published"';
        params.push(student_id);
    }
    sql += ' ORDER BY id DESC';
    db.query(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/results', (req, res) => {
    const { student_id, student_name, roll_no, class_name, section, exam_name, subject_name, marks } = req.body;
    const { grade, gpa } = calculateGradeGPA(Number(marks));
    const sql = `INSERT INTO results (student_id, student_name, roll_no, class_name, section, exam_name, subject_name, marks, grade, gpa, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`;
    db.query(sql, [student_id, student_name, roll_no, class_name, section, exam_name, subject_name, marks, grade, gpa], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Marks submitted for Admin Approval!' });
    });
});

// Admin approves & publishes result
app.put('/api/results/:id/approve', (req, res) => {
    db.query('UPDATE results SET status = "Published" WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Result Approved & Published!' });
    });
});

// ================= FEES & PAYMENTS =================

app.get('/api/fees', (req, res) => {
    const { role, student_id } = req.query;
    let sql = 'SELECT * FROM fees';
    const params = [];
    if (role === 'student') {
        sql += ' WHERE student_id = ?';
        params.push(student_id);
    }
    sql += ' ORDER BY id DESC';
    db.query(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/fees', (req, res) => {
    const { student_id, student_name, class_name, title, amount, status } = req.body;
    const paid_date = status === 'Paid' ? new Date().toISOString().split('T')[0] : null;
    db.query('INSERT INTO fees (student_id, student_name, class_name, title, amount, status, paid_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [student_id, student_name, class_name, title, amount, status, paid_date], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Fee record added!' });
        });
});

app.put('/api/fees/:id/pay', (req, res) => {
    const paid_date = new Date().toISOString().split('T')[0];
    db.query('UPDATE fees SET status = "Paid", paid_date = ? WHERE id = ?', [paid_date, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Marked as Paid!' });
    });
});

// ================= NOTICES & ASSIGNMENTS =================

app.get('/api/notices', (req, res) => {
    db.query('SELECT * FROM notices ORDER BY id DESC', (err, rows) => res.json(rows || []));
});

app.post('/api/notices', (req, res) => {
    const { title, description, type, target_class, posted_by } = req.body;
    db.query('INSERT INTO notices (title, description, type, target_class, posted_by) VALUES (?, ?, ?, ?, ?)',
        [title, description, type, target_class, posted_by], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: `${type} published successfully!` });
        });
});

// ================= DASHBOARD SUMMARY STATS =================

app.get('/api/stats', (req, res) => {
    const queries = {
        students: "SELECT COUNT(*) as count FROM users WHERE role='student'",
        teachers: "SELECT COUNT(*) as count FROM users WHERE role='teacher'",
        classes: "SELECT COUNT(*) as count FROM classes",
        pendingResults: "SELECT COUNT(*) as count FROM results WHERE status='Pending'"
    };
    db.query(`${queries.students}; ${queries.teachers}; ${queries.classes}; ${queries.pendingResults}`, (err, results) => {
        // Fallback if multipleStatements is disabled
        db.query(queries.students, (e1, r1) => {
            db.query(queries.teachers, (e2, r2) => {
                db.query(queries.classes, (e3, r3) => {
                    db.query(queries.pendingResults, (e4, r4) => {
                        res.json({
                            students: r1?.[0]?.count || 0,
                            teachers: r2?.[0]?.count || 0,
                            classes: r3?.[0]?.count || 0,
                            pendingResults: r4?.[0]?.count || 0
                        });
                    });
                });
            });
        });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`EduManage Server running at http://localhost:${PORT}`);
});