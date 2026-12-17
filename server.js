const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const dbPath = path.join(__dirname, 'edumanage.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('SQLite Connection Error:', err.message);
    else {
        console.log('Connected to SQLite Database (edumanage.db)!');
        initDatabase();
    }
});

// Secure password hashing using Node built-in crypto (No extra npm install needed)
function hashPassword(password) {
    return crypto.createHash('sha256').update(String(password)).digest('hex');
}

function initDatabase() {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT DEFAULT NULL,
            role TEXT NOT NULL,
            phone_or_id TEXT,
            class_name TEXT DEFAULT NULL,
            section TEXT DEFAULT NULL,
            roll_no TEXT DEFAULT NULL,
            guardian_name TEXT DEFAULT NULL,
            assigned_subject TEXT DEFAULT NULL,
            is_password_set INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS classes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            class_name TEXT NOT NULL,
            section TEXT NOT NULL,
            class_teacher TEXT
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS subjects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            subject_name TEXT NOT NULL,
            class_name TEXT NOT NULL,
            teacher_name TEXT,
            full_marks INTEGER DEFAULT 100
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS routines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            class_name TEXT NOT NULL,
            section TEXT NOT NULL,
            day_name TEXT NOT NULL,
            time_slot TEXT NOT NULL,
            subject_name TEXT NOT NULL,
            teacher_name TEXT NOT NULL
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            student_name TEXT,
            class_name TEXT,
            section TEXT,
            att_date TEXT NOT NULL,
            status TEXT DEFAULT 'Present'
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS exams (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            exam_name TEXT NOT NULL,
            class_name TEXT NOT NULL,
            exam_date TEXT NOT NULL,
            full_marks INTEGER DEFAULT 100,
            pass_marks INTEGER DEFAULT 33
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            student_name TEXT,
            roll_no TEXT,
            class_name TEXT,
            section TEXT,
            exam_name TEXT,
            subject_name TEXT,
            marks REAL NOT NULL,
            full_marks REAL DEFAULT 100,
            grade TEXT,
            gpa REAL,
            status TEXT DEFAULT 'Pending'
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS fees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            student_name TEXT,
            class_name TEXT,
            title TEXT,
            amount REAL,
            status TEXT DEFAULT 'Unpaid',
            paid_date TEXT DEFAULT NULL
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            type TEXT DEFAULT 'Notice',
            target_class TEXT DEFAULT 'All',
            posted_by TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS leaves (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            student_name TEXT,
            class_name TEXT,
            reason TEXT NOT NULL,
            leave_date TEXT NOT NULL,
            status TEXT DEFAULT 'Pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS school_settings (
            id INTEGER PRIMARY KEY,
            school_name TEXT DEFAULT 'EduManage High School',
            academic_year TEXT DEFAULT '2026',
            school_address TEXT DEFAULT 'Dhaka, Bangladesh',
            school_phone TEXT DEFAULT '+880 1700-000000'
        )`);

        db.run(`INSERT OR IGNORE INTO school_settings (id, school_name, academic_year, school_address, school_phone)
                VALUES (1, 'EduManage High School', '2026', 'Dhaka, Bangladesh', '+880 1700-000000')`);

        // Default Admin Account (admin@edumanage.com / admin123)
        db.run(`INSERT OR IGNORE INTO users (name, email, password, role, phone_or_id, is_password_set)
                VALUES ('Admin User', 'admin@edumanage.com', ?, 'admin', 'ADM-001', 1)`, [hashPassword('admin123')]);
    });
}

function calculateGradeGPA(marks, fullMarks = 100) {
    const pct = (Number(marks) / Number(fullMarks || 100)) * 100;
    if (pct >= 80) return { grade: 'A+', gpa: 5.00 };
    if (pct >= 70) return { grade: 'A', gpa: 4.00 };
    if (pct >= 60) return { grade: 'A-', gpa: 3.50 };
    if (pct >= 50) return { grade: 'B', gpa: 3.00 };
    if (pct >= 40) return { grade: 'C', gpa: 2.00 };
    if (pct >= 33) return { grade: 'D', gpa: 1.00 };
    return { grade: 'F', gpa: 0.00 };
}

// ================= AUTHENTICATION APIs =================

app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body;
    db.get('SELECT * FROM users WHERE email = ? AND role = ?', [email, role], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ message: 'User not found for this role!' });
        if (!user.is_password_set || !user.password) {
            return res.status(403).json({ message: 'Password not set yet! Please activate via "First-Time Setup" tab.' });
        }
        const hashed = hashPassword(password);
        if (user.password !== hashed && user.password !== password) {
            return res.status(401).json({ message: 'Invalid password!' });
        }
        const { password: _, ...safeUser } = user;
        res.json({ message: 'Login successful', user: safeUser });
    });
});

app.post('/api/auth/setup-password', (req, res) => {
    const { email, role, newPassword } = req.body;
    db.get('SELECT * FROM users WHERE email = ? AND role = ?', [email, role], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ message: 'No account found with this email.' });
        db.run('UPDATE users SET password = ?, is_password_set = 1 WHERE id = ?', [hashPassword(newPassword), user.id], (err2) => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ message: 'Password set successfully! You can now login.' });
        });
    });
});

app.put('/api/auth/change-password', (req, res) => {
    const { userId, oldPassword, newPassword } = req.body;
    db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
        if (err || !user) return res.status(404).json({ message: 'User not found' });
        if (user.password !== hashPassword(oldPassword) && user.password !== oldPassword) {
            return res.status(401).json({ message: 'Current password is incorrect!' });
        }
        db.run('UPDATE users SET password = ? WHERE id = ?', [hashPassword(newPassword), userId], (err2) => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ message: 'Password updated successfully!' });
        });
    });
});

// ================= USERS (CRUD + BULK CSV + PROMOTION) =================

app.get('/api/users', (req, res) => {
    const { role, class_name, section } = req.query;
    let sql = 'SELECT id, name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject, is_password_set FROM users WHERE 1=1';
    const params = [];
    if (role) { sql += ' AND role = ?'; params.push(role); }
    if (class_name) { sql += ' AND class_name = ?'; params.push(class_name); }
    if (section) { sql += ' AND section = ?'; params.push(section); }
    sql += ' ORDER BY CAST(roll_no AS INTEGER) ASC, id DESC';
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows || []);
    });
});

app.post('/api/users', (req, res) => {
    const { name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject } = req.body;
    const sql = `INSERT INTO users (name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject, is_password_set)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`;
    db.run(sql, [name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `${role.toUpperCase()} account created!`, id: this.lastID });
    });
});

app.put('/api/users/:id', (req, res) => {
    const { name, email, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject } = req.body;
    db.run(`UPDATE users SET name=?, email=?, phone_or_id=?, class_name=?, section=?, roll_no=?, guardian_name=?, assigned_subject=? WHERE id=?`,
        [name, email, phone_or_id, class_name, section, roll_no, guardian_name, assigned_subject, req.params.id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Record updated successfully!' });
        });
});

app.post('/api/users/bulk-import', (req, res) => {
    const { students } = req.body;
    if (!Array.isArray(students) || !students.length) return res.status(400).json({ message: 'No student rows found!' });
    const stmt = db.prepare(`INSERT OR IGNORE INTO users (name, email, role, phone_or_id, class_name, section, roll_no, guardian_name, is_password_set)
                             VALUES (?, ?, 'student', ?, ?, ?, ?, ?, 0)`);
    students.forEach(s => {
        stmt.run([s.name, s.email, s.phone_or_id || '', s.class_name, s.section, s.roll_no, s.guardian_name || '']);
    });
    stmt.finalize((err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `${students.length} students imported successfully!` });
    });
});

app.post('/api/users/promote', (req, res) => {
    const { fromClass, fromSection, toClass, toSection } = req.body;
    db.run(`UPDATE users SET class_name = ?, section = ? WHERE role = 'student' AND class_name = ? AND section = ?`,
        [toClass, toSection, fromClass, fromSection], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: `${this.changes} students promoted from ${fromClass}(${fromSection}) to ${toClass}(${toSection})!` });
        });
});

app.delete('/api/users/:id', (req, res) => {
    db.run('DELETE FROM users WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted successfully' });
    });
});

// ================= CLASSES, SUBJECTS, ROUTINE & EXAMS =================

app.get('/api/classes', (req, res) => {
    const { teacher_name } = req.query;
    let sql = 'SELECT * FROM classes';
    const params = [];
    if (teacher_name) { sql += ' WHERE class_teacher = ?'; params.push(teacher_name); }
    sql += ' ORDER BY id DESC';
    db.all(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/classes', (req, res) => {
    const { class_name, section, class_teacher } = req.body;
    db.run('INSERT INTO classes (class_name, section, class_teacher) VALUES (?, ?, ?)', [class_name, section, class_teacher], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Class created!' });
    });
});

app.get('/api/subjects', (req, res) => {
    const { teacher_name } = req.query;
    let sql = 'SELECT * FROM subjects';
    const params = [];
    if (teacher_name) { sql += ' WHERE teacher_name = ?'; params.push(teacher_name); }
    sql += ' ORDER BY id DESC';
    db.all(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/subjects', (req, res) => {
    const { subject_name, class_name, teacher_name, full_marks } = req.body;
    db.run('INSERT INTO subjects (subject_name, class_name, teacher_name, full_marks) VALUES (?, ?, ?, ?)',
        [subject_name, class_name, teacher_name, full_marks || 100], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Subject assigned!' });
        });
});

app.get('/api/routines', (req, res) => {
    db.all('SELECT * FROM routines ORDER BY id DESC', (err, rows) => res.json(rows || []));
});

app.post('/api/routines', (req, res) => {
    const { class_name, section, day_name, time_slot, subject_name, teacher_name } = req.body;
    db.run('INSERT INTO routines (class_name, section, day_name, time_slot, subject_name, teacher_name) VALUES (?, ?, ?, ?, ?, ?)',
        [class_name, section, day_name, time_slot, subject_name, teacher_name], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Class routine added!' });
        });
});

app.get('/api/exams', (req, res) => {
    db.all('SELECT * FROM exams ORDER BY id DESC', (err, rows) => res.json(rows || []));
});

app.post('/api/exams', (req, res) => {
    const { exam_name, class_name, exam_date, full_marks, pass_marks } = req.body;
    db.run('INSERT INTO exams (exam_name, class_name, exam_date, full_marks, pass_marks) VALUES (?, ?, ?, ?, ?)',
        [exam_name, class_name, exam_date, full_marks || 100, pass_marks || 33], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Exam scheduled!' });
        });
});

// ================= ATTENDANCE =================

app.get('/api/attendance', (req, res) => {
    const { student_id, class_name } = req.query;
    let sql = 'SELECT * FROM attendance WHERE 1=1';
    const params = [];
    if (student_id) { sql += ' AND student_id = ?'; params.push(student_id); }
    if (class_name) { sql += ' AND class_name = ?'; params.push(class_name); }
    sql += ' ORDER BY att_date DESC, id DESC';
    db.all(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/attendance', (req, res) => {
    const { records } = req.body;
    const stmt = db.prepare('INSERT INTO attendance (student_id, student_name, class_name, section, att_date, status) VALUES (?, ?, ?, ?, ?, ?)');
    records.forEach(r => stmt.run([r.student_id, r.student_name, r.class_name, r.section, r.att_date, r.status]));
    stmt.finalize((err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Attendance saved!' });
    });
});

// ================= RESULTS (BULK + EDIT + APPROVAL) =================

app.get('/api/results', (req, res) => {
    const { role, student_id, exam_name, class_name, section, subject_name } = req.query;
    let sql = 'SELECT * FROM results WHERE 1=1';
    const params = [];
    if (role === 'student') { sql += ' AND student_id = ? AND status = "Published"'; params.push(student_id); }
    if (exam_name) { sql += ' AND exam_name = ?'; params.push(exam_name); }
    if (class_name) { sql += ' AND class_name = ?'; params.push(class_name); }
    if (section) { sql += ' AND section = ?'; params.push(section); }
    if (subject_name) { sql += ' AND subject_name = ?'; params.push(subject_name); }
    sql += ' ORDER BY marks DESC, id DESC';
    db.all(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/results/bulk', (req, res) => {
    const { entries } = req.body;
    if (!Array.isArray(entries) || !entries.length) return res.status(400).json({ message: 'No marks provided!' });
    const stmt = db.prepare(`INSERT INTO results (student_id, student_name, roll_no, class_name, section, exam_name, subject_name, marks, full_marks, grade, gpa, status)
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`);
    entries.forEach(e => {
        const fm = Number(e.full_marks || 100);
        const { grade, gpa } = calculateGradeGPA(Number(e.marks), fm);
        stmt.run([e.student_id, e.student_name, e.roll_no, e.class_name, e.section, e.exam_name, e.subject_name, Number(e.marks), fm, grade, gpa]);
    });
    stmt.finalize((err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Marks submitted! Waiting for Admin Approval.' });
    });
});

app.put('/api/results/:id', (req, res) => {
    const { marks, full_marks } = req.body;
    const fm = Number(full_marks || 100);
    const { grade, gpa } = calculateGradeGPA(Number(marks), fm);
    db.run('UPDATE results SET marks=?, full_marks=?, grade=?, gpa=? WHERE id=?', [Number(marks), fm, grade, gpa, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Marks updated successfully!' });
    });
});

app.put('/api/results/:id/approve', (req, res) => {
    db.run('UPDATE results SET status = "Published" WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Result approved and published!' });
    });
});

app.put('/api/results/approve-all', (req, res) => {
    db.run('UPDATE results SET status = "Published" WHERE status = "Pending"', (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'All pending results approved and published!' });
    });
});

// ================= FEES & LEAVE APPLICATIONS =================

app.get('/api/fees', (req, res) => {
    const { role, student_id } = req.query;
    let sql = 'SELECT * FROM fees';
    const params = [];
    if (role === 'student') { sql += ' WHERE student_id = ?'; params.push(student_id); }
    sql += ' ORDER BY id DESC';
    db.all(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/fees', (req, res) => {
    const { student_id, student_name, class_name, title, amount, status } = req.body;
    const paid_date = status === 'Paid' ? new Date().toISOString().split('T')[0] : null;
    db.run('INSERT INTO fees (student_id, student_name, class_name, title, amount, status, paid_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [student_id, student_name, class_name, title, amount, status, paid_date], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Fee invoice created!' });
        });
});

app.put('/api/fees/:id/pay', (req, res) => {
    const paid_date = new Date().toISOString().split('T')[0];
    db.run('UPDATE fees SET status = "Paid", paid_date = ? WHERE id = ?', [paid_date, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Marked as Paid!' });
    });
});

app.get('/api/leaves', (req, res) => {
    const { role, student_id } = req.query;
    let sql = 'SELECT * FROM leaves';
    const params = [];
    if (role === 'student') { sql += ' WHERE student_id = ?'; params.push(student_id); }
    sql += ' ORDER BY id DESC';
    db.all(sql, params, (err, rows) => res.json(rows || []));
});

app.post('/api/leaves', (req, res) => {
    const { student_id, student_name, class_name, reason, leave_date } = req.body;
    db.run('INSERT INTO leaves (student_id, student_name, class_name, reason, leave_date) VALUES (?, ?, ?, ?, ?)',
        [student_id, student_name, class_name, reason, leave_date], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Leave application submitted!' });
        });
});

app.put('/api/leaves/:id', (req, res) => {
    db.run('UPDATE leaves SET status = ? WHERE id = ?', [req.body.status, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `Leave ${req.body.status}!` });
    });
});

// ================= NOTICES, SETTINGS, STATS & BACKUP =================

app.get('/api/notices', (req, res) => {
    db.all('SELECT * FROM notices ORDER BY id DESC', (err, rows) => res.json(rows || []));
});

app.post('/api/notices', (req, res) => {
    const { title, description, type, target_class, posted_by } = req.body;
    db.run('INSERT INTO notices (title, description, type, target_class, posted_by) VALUES (?, ?, ?, ?, ?)',
        [title, description, type, target_class, posted_by], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: `${type} published successfully!` });
        });
});

app.get('/api/settings', (req, res) => {
    db.get('SELECT * FROM school_settings WHERE id = 1', (err, row) => res.json(row || {}));
});

app.put('/api/settings', (req, res) => {
    const { school_name, academic_year, school_address, school_phone } = req.body;
    db.run('UPDATE school_settings SET school_name = ?, academic_year = ?, school_address = ?, school_phone = ? WHERE id = 1',
        [school_name, academic_year, school_address, school_phone], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'School settings updated!' });
        });
});

app.get('/api/backup', (req, res) => {
    res.download(dbPath, `edumanage-backup-${new Date().toISOString().split('T')[0]}.db`);
});

app.get('/api/stats', (req, res) => {
    db.get("SELECT COUNT(*) as count FROM users WHERE role='student'", (e1, r1) => {
        db.get("SELECT COUNT(*) as count FROM users WHERE role='teacher'", (e2, r2) => {
            db.get("SELECT COUNT(*) as count FROM classes", (e3, r3) => {
                db.get("SELECT COUNT(*) as count FROM results WHERE status='Pending'", (e4, r4) => {
                    db.get("SELECT SUM(amount) as total FROM fees WHERE status='Paid'", (e5, r5) => {
                        db.get("SELECT SUM(amount) as total FROM fees WHERE status='Unpaid'", (e6, r6) => {
                            db.get("SELECT COUNT(*) as count FROM leaves WHERE status='Pending'", (e7, r7) => {
                                res.json({
                                    students: r1?.count || 0,
                                    teachers: r2?.count || 0,
                                    classes: r3?.count || 0,
                                    pendingResults: r4?.count || 0,
                                    paidFees: r5?.total || 0,
                                    unpaidFees: r6?.total || 0,
                                    pendingLeaves: r7?.count || 0
                                });
                            });
                        });
                    });
                });
            });
        });
    });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`EduManage Server running at http://localhost:${PORT}`));