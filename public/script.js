// ==========================================
// EDUMANAGE - FINAL FULL-STACK CONTROLLER
// ==========================================

const API_URL = 'http://localhost:3000/api';
let currentUser = null;

// Elements
const authView = document.getElementById('authView');
const appShell = document.getElementById('appShell');
const loginTab = document.getElementById('loginTab');
const setupTab = document.getElementById('setupTab');
const loginForm = document.getElementById('loginForm');
const setupForm = document.getElementById('setupForm');
const workspace = document.getElementById('workspaceContainer');
const dynamicNavMenu = document.getElementById('dynamicNavMenu');
const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
const globalSearch = document.getElementById('globalSearch');

// Mobile Sidebar
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

menuToggle?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    sidebarOverlay.classList.toggle('show');
});

sidebarOverlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('show');
});

// Live Table Search Filter
globalSearch?.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    document.querySelectorAll('.data-table tbody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
    });
});

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        globalSearch?.focus();
    }
});

// Auth Tabs
loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    setupTab.classList.remove('active');
    loginForm.classList.add('active');
    setupForm.classList.remove('active');
});

setupTab.addEventListener('click', () => {
    setupTab.classList.add('active');
    loginTab.classList.remove('active');
    setupForm.classList.add('active');
    loginForm.classList.remove('active');
});

document.querySelectorAll('.auth-toggle-pass').forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        input.type = input.type === 'password' ? 'text' : 'password';
    });
});

// ================= AUTHENTICATION =================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const role = document.getElementById('loginRole').value;
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await res.json();
        if (!res.ok) return alert(data.message || 'Login failed');

        currentUser = data.user;
        initDashboard();
    } catch (err) {
        alert('Server error! Make sure Node.js server is running.');
    }
});

setupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const role = document.getElementById('setupRole').value;
    const email = document.getElementById('setupEmail').value;
    const newPassword = document.getElementById('setupNewPassword').value;

    try {
        const res = await fetch(`${API_URL}/auth/setup-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, role, newPassword })
        });
        const data = await res.json();
        alert(data.message);
        if (res.ok) loginTab.click();
    } catch (err) {
        alert('Server error!');
    }
});

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    currentUser = null;
    appShell.classList.add('hidden');
    authView.classList.remove('hidden');
});

// ================= ROLE-BASED MENUS =================

const roleMenus = {
    admin: [
        { section: 'MAIN MENU', id: 'dashboard', icon: '▦', label: 'Dashboard' },
        { id: 'students', icon: '♙', label: 'Student Management' },
        { id: 'teachers', icon: '♧', label: 'Teacher Management' },
        { id: 'classes', icon: '▤', label: 'Classes, Subjects & Routine' },
        { section: 'ACADEMIC', id: 'exams', icon: '✎', label: 'Exam Management' },
        { id: 'results', icon: '▧', label: 'Result Approval' },
        { id: 'attendance', icon: '◷', label: 'Attendance Records' },
        { section: 'MANAGEMENT', id: 'fees', icon: '৳', label: 'Fees & Payments' },
        { id: 'notices', icon: '▤', label: 'Notices' },
        { id: 'reports', icon: '▥', label: 'Reports & Settings' }
    ],
    teacher: [
        { section: 'TEACHER PORTAL', id: 'dashboard', icon: '▦', label: 'Dashboard' },
        { id: 'students', icon: '♙', label: 'My Students' },
        { id: 'classes', icon: '▤', label: 'Class Routine' },
        { id: 'attendance', icon: '◷', label: 'Daily Attendance' },
        { id: 'results', icon: '✎', label: 'Marks Entry & Performance' },
        { id: 'notices', icon: '▤', label: 'Assignments & Notices' }
    ],
    student: [
        { section: 'STUDENT PORTAL', id: 'dashboard', icon: '▦', label: 'My Profile & Overview' },
        { id: 'results', icon: '▧', label: 'My Result & Marksheet' },
        { id: 'attendance', icon: '◷', label: 'My Attendance' },
        { id: 'classes', icon: '▤', label: 'Class Routine' },
        { id: 'fees', icon: '৳', label: 'My Fees Status' },
        { id: 'notices', icon: '▤', label: 'Notices & Homework' }
    ]
};

function initDashboard() {
    authView.classList.add('hidden');
    appShell.classList.remove('hidden');

    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileRole').textContent = currentUser.role.toUpperCase();
    document.getElementById('sidebarRoleTag').textContent = `${currentUser.role.toUpperCase()} PANEL`;
    document.getElementById('profileAvatar').textContent = currentUser.name.slice(0, 2).toUpperCase();

    const items = roleMenus[currentUser.role] || [];
    dynamicNavMenu.innerHTML = items.map((item, idx) => `
        ${item.section ? `<div class="menu-label">${item.section}</div>` : ''}
        <a class="nav-link ${idx === 0 ? 'active' : ''}" data-view="${item.id}">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
        </a>
    `).join('');

    document.querySelectorAll('.nav-link[data-view]').forEach(link => {
        link.addEventListener('click', () => {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            breadcrumbCurrent.textContent = link.innerText.trim();
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('show');
            renderView(link.dataset.view);
        });
    });

    renderView('dashboard');
}

// ================= DYNAMIC VIEW ROUTER =================

async function renderView(view) {
    const todayStr = new Intl.DateTimeFormat('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    }).format(new Date()).toUpperCase();

    // 1. DASHBOARD OVERVIEW
    if (view === 'dashboard') {
        const [statsRes, settingsRes] = await Promise.all([
            fetch(`${API_URL}/stats`),
            fetch(`${API_URL}/settings`)
        ]);
        const stats = await statsRes.json();
        const settings = await settingsRes.json();

        workspace.innerHTML = `
            <section class="welcome-dashboard">
                <div class="welcome-content">
                    <div class="welcome-date"><span class="date-dot"></span><span>${todayStr} • ${settings.school_name || 'EduManage'}</span></div>
                    <h1>Welcome back, <span>${currentUser.name.split(' ')[0]}!</span></h1>
                    <p class="welcome-description">
                        ${currentUser.role === 'student'
                            ? `Class: <b>${currentUser.class_name || 'N/A'}</b> | Section: <b>${currentUser.section || 'N/A'}</b> | Roll: <b>${currentUser.roll_no || 'N/A'}</b> | Guardian: <b>${currentUser.guardian_name || 'N/A'}</b>`
                            : 'Manage your school, track student progress and make every day count.'}
                    </p>
                    <button class="welcome-button" onclick="renderView('results')">
                        <span>${currentUser.role === 'student' ? 'View My Result' : 'Manage Results'}</span>
                        <span>→</span>
                    </button>
                </div>
                <div class="welcome-illustration">
                    <div class="illustration-circle"></div>
                    <div class="illustration-cap">🎓</div>
                </div>
            </section>

            <div class="stats-grid">
                <div class="stat-card"><div><h3>${stats.students}</h3><p>Total Students</p></div><div class="stat-icon">♙</div></div>
                <div class="stat-card"><div><h3>${stats.teachers}</h3><p>Total Teachers</p></div><div class="stat-icon">♧</div></div>
                <div class="stat-card"><div><h3>${stats.classes}</h3><p>Active Classes</p></div><div class="stat-icon">▤</div></div>
                <div class="stat-card"><div><h3>${stats.pendingResults}</h3><p>Pending Results</p></div><div class="stat-icon">▧</div></div>
            </div>
        `;
    }

    // 2. STUDENT MANAGEMENT
    else if (view === 'students') {
        const res = await fetch(`${API_URL}/users?role=student`);
        const students = await res.json();

        workspace.innerHTML = `
            ${currentUser.role === 'admin' ? `
            <div class="module-card">
                <div class="module-header"><h2>Add New Student</h2></div>
                <form id="addStudentForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Student Name</label><input id="stName" required></div>
                        <div class="form-control"><label>Email (For Login)</label><input type="email" id="stEmail" required></div>
                        <div class="form-control"><label>Class</label><input id="stClass" placeholder="e.g. Class 6" required></div>
                        <div class="form-control"><label>Section</label><input id="stSection" placeholder="e.g. A" required></div>
                        <div class="form-control"><label>Roll No</label><input id="stRoll" placeholder="e.g. 101" required></div>
                        <div class="form-control"><label>Guardian Name</label><input id="stGuardian" required></div>
                        <div class="form-control"><label>Phone</label><input id="stPhone" required></div>
                    </div>
                    <button type="submit" class="btn-primary">+ Save Student Record</button>
                </form>
            </div>` : ''}

            <div class="module-card">
                <div class="module-header"><h2>Student Directory (${students.length})</h2></div>
                <div class="table-responsive">
                    <table class="data-table">
                        <thead><tr><th>Roll</th><th>Name</th><th>Class & Sec</th><th>Email</th><th>Guardian</th><th>Account</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                        <tbody>
                            ${students.map(s => `
                                <tr>
                                    <td><b>${s.roll_no || '-'}</b></td>
                                    <td>${s.name}</td>
                                    <td>${s.class_name} (${s.section})</td>
                                    <td>${s.email}</td>
                                    <td>${s.guardian_name || '-'}</td>
                                    <td><span class="badge ${s.is_password_set ? 'badge-success' : 'badge-warning'}">${s.is_password_set ? 'Active' : 'Setup Pending'}</span></td>
                                    ${currentUser.role === 'admin' ? `<td><button class="btn-sm btn-danger" onclick="deleteUser(${s.id}, 'students')">Delete</button></td>` : ''}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('addStudentForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                role: 'student',
                name: document.getElementById('stName').value,
                email: document.getElementById('stEmail').value,
                class_name: document.getElementById('stClass').value,
                section: document.getElementById('stSection').value,
                roll_no: document.getElementById('stRoll').value,
                guardian_name: document.getElementById('stGuardian').value,
                phone_or_id: document.getElementById('stPhone').value
            };
            const r = await fetch(`${API_URL}/users`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
            });
            const d = await r.json();
            alert(d.message);
            renderView('students');
        });
    }

    // 3. TEACHER MANAGEMENT
    else if (view === 'teachers') {
        const res = await fetch(`${API_URL}/users?role=teacher`);
        const teachers = await res.json();

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Create Teacher Account</h2></div>
                <form id="addTeacherForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Teacher Name</label><input id="tcName" required></div>
                        <div class="form-control"><label>Email</label><input type="email" id="tcEmail" required></div>
                        <div class="form-control"><label>Assigned Subject</label><input id="tcSubject" placeholder="e.g. Mathematics" required></div>
                        <div class="form-control"><label>Phone / ID</label><input id="tcPhone" required></div>
                    </div>
                    <button type="submit" class="btn-primary">+ Create Teacher</button>
                </form>
            </div>

            <div class="module-card">
                <div class="module-header"><h2>Teachers List</h2></div>
                <div class="table-responsive">
                    <table class="data-table">
                        <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Phone</th><th>Status</th><th>Action</th></tr></thead>
                        <tbody>
                            ${teachers.map(t => `
                                <tr>
                                    <td><b>${t.name}</b></td>
                                    <td>${t.email}</td>
                                    <td>${t.assigned_subject || '-'}</td>
                                    <td>${t.phone_or_id || '-'}</td>
                                    <td><span class="badge ${t.is_password_set ? 'badge-success' : 'badge-warning'}">${t.is_password_set ? 'Active' : 'Setup Pending'}</span></td>
                                    <td><button class="btn-sm btn-danger" onclick="deleteUser(${t.id}, 'teachers')">Delete</button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('addTeacherForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                role: 'teacher',
                name: document.getElementById('tcName').value,
                email: document.getElementById('tcEmail').value,
                assigned_subject: document.getElementById('tcSubject').value,
                phone_or_id: document.getElementById('tcPhone').value
            };
            const r = await fetch(`${API_URL}/users`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
            });
            const d = await r.json();
            alert(d.message);
            renderView('teachers');
        });
    }

    // 4. CLASSES, SUBJECTS & ROUTINE
    else if (view === 'classes') {
        const [clsRes, subRes, rtRes] = await Promise.all([
            fetch(`${API_URL}/classes`),
            fetch(`${API_URL}/subjects`),
            fetch(`${API_URL}/routines`)
        ]);
        const classes = await clsRes.json();
        const subjects = await subRes.json();
        const routines = await rtRes.json();

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Class Routine</h2></div>
                ${currentUser.role === 'admin' ? `
                <form id="addRoutineForm" class="form-grid">
                    <div class="form-control"><label>Class</label><input id="rtClass" placeholder="Class 6" required></div>
                    <div class="form-control"><label>Section</label><input id="rtSec" placeholder="A" required></div>
                    <div class="form-control"><label>Day</label><input id="rtDay" placeholder="Sunday" required></div>
                    <div class="form-control"><label>Time Slot</label><input id="rtTime" placeholder="10:00 AM - 10:45 AM" required></div>
                    <div class="form-control"><label>Subject</label><input id="rtSub" placeholder="Mathematics" required></div>
                    <div class="form-control"><label>Teacher</label><input id="rtTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">+ Add Routine</button></div>
                </form>` : ''}
                <table class="data-table">
                    <thead><tr><th>Day</th><th>Time</th><th>Class & Sec</th><th>Subject</th><th>Teacher</th></tr></thead>
                    <tbody>${routines.map(r => `<tr><td><b>${r.day_name}</b></td><td>${r.time_slot}</td><td>${r.class_name} (${r.section})</td><td>${r.subject_name}</td><td>${r.teacher_name}</td></tr>`).join('')}</tbody>
                </table>
            </div>

            ${currentUser.role === 'admin' ? `
            <div class="module-card">
                <div class="module-header"><h2>Create Class & Section</h2></div>
                <form id="addClassForm" class="form-grid">
                    <div class="form-control"><label>Class Name</label><input id="clsName" placeholder="Class 6" required></div>
                    <div class="form-control"><label>Section</label><input id="clsSec" placeholder="A" required></div>
                    <div class="form-control"><label>Class Teacher</label><input id="clsTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Add Class</button></div>
                </form>
                <table class="data-table">
                    <thead><tr><th>Class</th><th>Section</th><th>Class Teacher</th></tr></thead>
                    <tbody>${classes.map(c => `<tr><td>${c.class_name}</td><td>${c.section}</td><td>${c.class_teacher}</td></tr>`).join('')}</tbody>
                </table>
            </div>

            <div class="module-card">
                <div class="module-header"><h2>Assign Subject</h2></div>
                <form id="addSubjectForm" class="form-grid">
                    <div class="form-control"><label>Subject Name</label><input id="subName" placeholder="Mathematics" required></div>
                    <div class="form-control"><label>Class</label><input id="subClass" placeholder="Class 6" required></div>
                    <div class="form-control"><label>Teacher Name</label><input id="subTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Assign Subject</button></div>
                </form>
                <table class="data-table">
                    <thead><tr><th>Subject</th><th>Class</th><th>Assigned Teacher</th></tr></thead>
                    <tbody>${subjects.map(s => `<tr><td>${s.subject_name}</td><td>${s.class_name}</td><td>${s.teacher_name}</td></tr>`).join('')}</tbody>
                </table>
            </div>` : ''}
        `;

        document.getElementById('addRoutineForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/routines`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    class_name: document.getElementById('rtClass').value,
                    section: document.getElementById('rtSec').value,
                    day_name: document.getElementById('rtDay').value,
                    time_slot: document.getElementById('rtTime').value,
                    subject_name: document.getElementById('rtSub').value,
                    teacher_name: document.getElementById('rtTeacher').value
                })
            });
            renderView('classes');
        });

        document.getElementById('addClassForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/classes`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    class_name: document.getElementById('clsName').value,
                    section: document.getElementById('clsSec').value,
                    class_teacher: document.getElementById('clsTeacher').value
                })
            });
            renderView('classes');
        });

        document.getElementById('addSubjectForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/subjects`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subject_name: document.getElementById('subName').value,
                    class_name: document.getElementById('subClass').value,
                    teacher_name: document.getElementById('subTeacher').value
                })
            });
            renderView('classes');
        });
    }

    // 5. EXAMS
    else if (view === 'exams') {
        const res = await fetch(`${API_URL}/exams`);
        const exams = await res.json();

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Schedule New Examination</h2></div>
                <form id="addExamForm" class="form-grid">
                    <div class="form-control"><label>Exam Title</label><input id="exName" placeholder="Half Yearly Examination" required></div>
                    <div class="form-control"><label>Class</label><input id="exClass" placeholder="Class 6" required></div>
                    <div class="form-control"><label>Date</label><input type="date" id="exDate" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Create Exam</button></div>
                </form>
                <table class="data-table">
                    <thead><tr><th>Exam Name</th><th>Class</th><th>Date</th></tr></thead>
                    <tbody>${exams.map(ex => `<tr><td><b>${ex.exam_name}</b></td><td>${ex.class_name}</td><td>${ex.exam_date}</td></tr>`).join('')}</tbody>
                </table>
            </div>
        `;

        document.getElementById('addExamForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/exams`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    exam_name: document.getElementById('exName').value,
                    class_name: document.getElementById('exClass').value,
                    exam_date: document.getElementById('exDate').value
                })
            });
            renderView('exams');
        });
    }

    // 6. RESULTS & MARKSHEET
    else if (view === 'results') {
        const [resData, stRes, exRes] = await Promise.all([
            fetch(`${API_URL}/results?role=${currentUser.role}&student_id=${currentUser.id}`),
            fetch(`${API_URL}/users?role=student`),
            fetch(`${API_URL}/exams`)
        ]);
        const results = await resData.json();
        const students = await stRes.json();
        const exams = await exRes.json();

        const totalMarks = results.reduce((sum, r) => sum + Number(r.marks), 0);
        const avgGPA = results.length ? (results.reduce((sum, r) => sum + Number(r.gpa), 0) / results.length).toFixed(2) : '0.00';

        workspace.innerHTML = `
            ${(currentUser.role === 'teacher' || currentUser.role === 'admin') ? `
            <div class="module-card">
                <div class="module-header"><h2>Enter Student Exam Marks</h2></div>
                <form id="enterMarksForm">
                    <div class="form-grid">
                        <div class="form-control">
                            <label>Select Student</label>
                            <select id="resStudent" required>
                                ${students.map(s => `<option value='${JSON.stringify(s)}'>${s.name} (Roll: ${s.roll_no} - ${s.class_name})</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-control">
                            <label>Examination</label>
                            <select id="resExam" required>
                                ${exams.map(ex => `<option value="${ex.exam_name}">${ex.exam_name}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-control"><label>Subject</label><input id="resSubject" placeholder="Mathematics" required></div>
                        <div class="form-control"><label>Marks (0-100)</label><input type="number" id="resMarks" min="0" max="100" required></div>
                    </div>
                    <button type="submit" class="btn-primary">Submit Marks for Approval</button>
                </form>
            </div>` : ''}

            <div class="module-card">
                <div class="module-header">
                    <h2>${currentUser.role === 'student' ? `Academic Marksheet — ${currentUser.name} (Roll: ${currentUser.roll_no})` : 'Result Sheet & Approval'}</h2>
                    <button class="btn-sm btn-print" onclick="window.print()">🖨 Print / Download Marksheet PDF</button>
                </div>

                ${currentUser.role === 'student' && results.length > 0 ? `
                <div class="stats-grid" style="margin-bottom:16px;">
                    <div class="stat-card"><div><h3>${totalMarks}</h3><p>Total Obtained Marks</p></div><div class="stat-icon">★</div></div>
                    <div class="stat-card"><div><h3>${avgGPA}</h3><p>Average GPA (Out of 5.00)</p></div><div class="stat-icon">🎓</div></div>
                </div>` : ''}

                <div class="table-responsive">
                    <table class="data-table">
                        <thead><tr><th>Roll</th><th>Student</th><th>Exam</th><th>Subject</th><th>Marks</th><th>Grade</th><th>GPA</th><th>Status</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                        <tbody>
                            ${results.map(r => `
                                <tr>
                                    <td>${r.roll_no}</td>
                                    <td><b>${r.student_name}</b></td>
                                    <td>${r.exam_name}</td>
                                    <td>${r.subject_name}</td>
                                    <td><b>${r.marks}</b></td>
                                    <td>${r.grade}</td>
                                    <td>${r.gpa}</td>
                                    <td><span class="badge ${r.status === 'Published' ? 'badge-success' : 'badge-warning'}">${r.status}</span></td>
                                    ${currentUser.role === 'admin' ? `
                                        <td>${r.status === 'Pending' ? `<button class="btn-sm btn-approve" onclick="approveResult(${r.id})">Approve & Publish</button>` : '✓ Published'}</td>
                                    ` : ''}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('enterMarksForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const st = JSON.parse(document.getElementById('resStudent').value);
            const payload = {
                student_id: st.id,
                student_name: st.name,
                roll_no: st.roll_no,
                class_name: st.class_name,
                section: st.section,
                exam_name: document.getElementById('resExam').value,
                subject_name: document.getElementById('resSubject').value,
                marks: document.getElementById('resMarks').value
            };
            const r = await fetch(`${API_URL}/results`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
            });
            const d = await r.json();
            alert(d.message);
            renderView('results');
        });
    }

    // 7. ATTENDANCE
    else if (view === 'attendance') {
        const query = currentUser.role === 'student' ? `?student_id=${currentUser.id}` : '';
        const [attRes, stRes] = await Promise.all([
            fetch(`${API_URL}/attendance${query}`),
            fetch(`${API_URL}/users?role=student`)
        ]);
        const logs = await attRes.json();
        const students = await stRes.json();

        workspace.innerHTML = `
            ${currentUser.role !== 'student' ? `
            <div class="module-card">
                <div class="module-header"><h2>Take Daily Attendance</h2></div>
                <form id="attendanceForm">
                    <div class="form-control" style="max-width:220px; margin-bottom:14px;">
                        <label>Attendance Date</label>
                        <input type="date" id="attDate" value="${new Date().toISOString().split('T')[0]}" required>
                    </div>
                    <table class="data-table" style="margin-bottom:14px;">
                        <thead><tr><th>Roll</th><th>Student Name</th><th>Class</th><th>Status</th></tr></thead>
                        <tbody>
                            ${students.map(s => `
                                <tr>
                                    <td>${s.roll_no}</td>
                                    <td>${s.name}</td>
                                    <td>${s.class_name} (${s.section})</td>
                                    <td>
                                        <select class="att-select" data-st='${JSON.stringify(s)}'>
                                            <option value="Present">Present</option>
                                            <option value="Absent">Absent</option>
                                            <option value="Late">Late</option>
                                        </select>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <button type="submit" class="btn-primary">Submit Attendance</button>
                </form>
            </div>` : ''}

            <div class="module-card">
                <div class="module-header"><h2>Attendance History</h2></div>
                <table class="data-table">
                    <thead><tr><th>Date</th><th>Student</th><th>Class</th><th>Status</th></tr></thead>
                    <tbody>
                        ${logs.map(l => `
                            <tr>
                                <td>${l.att_date}</td>
                                <td>${l.student_name}</td>
                                <td>${l.class_name} (${l.section})</td>
                                <td><span class="badge ${l.status === 'Present' ? 'badge-success' : 'badge-danger'}">${l.status}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        document.getElementById('attendanceForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const att_date = document.getElementById('attDate').value;
            const records = Array.from(document.querySelectorAll('.att-select')).map(sel => {
                const st = JSON.parse(sel.dataset.st);
                return {
                    student_id: st.id,
                    student_name: st.name,
                    class_name: st.class_name,
                    section: st.section,
                    att_date,
                    status: sel.value
                };
            });
            const r = await fetch(`${API_URL}/attendance`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records })
            });
            const d = await r.json();
            alert(d.message);
            renderView('attendance');
        });
    }

    // 8. FEES & PAYMENTS
    else if (view === 'fees') {
        const [feeRes, stRes] = await Promise.all([
            fetch(`${API_URL}/fees?role=${currentUser.role}&student_id=${currentUser.id}`),
            fetch(`${API_URL}/users?role=student`)
        ]);
        const fees = await feeRes.json();
        const students = await stRes.json();

        workspace.innerHTML = `
            ${currentUser.role === 'admin' ? `
            <div class="module-card">
                <div class="module-header"><h2>Create Student Fee Invoice</h2></div>
                <form id="addFeeForm" class="form-grid">
                    <div class="form-control">
                        <label>Student</label>
                        <select id="feeStudent" required>
                            ${students.map(s => `<option value='${JSON.stringify(s)}'>${s.name} (${s.class_name})</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-control"><label>Fee Title</label><input id="feeTitle" placeholder="Monthly Tuition Fee" required></div>
                    <div class="form-control"><label>Amount (৳)</label><input type="number" id="feeAmount" required></div>
                    <div class="form-control">
                        <label>Status</label>
                        <select id="feeStatus"><option value="Unpaid">Unpaid</option><option value="Paid">Paid</option></select>
                    </div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Save Fee</button></div>
                </form>
            </div>` : ''}

            <div class="module-card">
                <div class="module-header"><h2>Fees & Payment Records</h2></div>
                <table class="data-table">
                    <thead><tr><th>Student</th><th>Class</th><th>Title</th><th>Amount</th><th>Status</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                    <tbody>
                        ${fees.map(f => `
                            <tr>
                                <td><b>${f.student_name}</b></td>
                                <td>${f.class_name}</td>
                                <td>${f.title}</td>
                                <td>৳ ${f.amount}</td>
                                <td><span class="badge ${f.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${f.status}</span></td>
                                ${currentUser.role === 'admin' ? `<td>${f.status === 'Unpaid' ? `<button class="btn-sm btn-approve" onclick="markFeePaid(${f.id})">Mark Paid</button>` : '✓ Paid'}</td>` : ''}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        document.getElementById('addFeeForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const st = JSON.parse(document.getElementById('feeStudent').value);
            await fetch(`${API_URL}/fees`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    student_id: st.id, student_name: st.name, class_name: st.class_name,
                    title: document.getElementById('feeTitle').value,
                    amount: document.getElementById('feeAmount').value,
                    status: document.getElementById('feeStatus').value
                })
            });
            renderView('fees');
        });
    }

    // 9. NOTICES & ASSIGNMENTS
    else if (view === 'notices') {
        const res = await fetch(`${API_URL}/notices`);
        const notices = await res.json();

        workspace.innerHTML = `
            ${currentUser.role !== 'student' ? `
            <div class="module-card">
                <div class="module-header"><h2>Publish Notice / Assignment</h2></div>
                <form id="addNoticeForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Title</label><input id="ntTitle" required></div>
                        <div class="form-control">
                            <label>Type</label>
                            <select id="ntType"><option value="Notice">Notice</option><option value="Assignment">Assignment / Homework</option></select>
                        </div>
                        <div class="form-control"><label>Target Class</label><input id="ntClass" value="All" required></div>
                    </div>
                    <div class="form-control" style="margin-bottom:14px;">
                        <label>Details</label><textarea id="ntDesc" rows="3" required></textarea>
                    </div>
                    <button type="submit" class="btn-primary">Publish Now</button>
                </form>
            </div>` : ''}

            <div class="module-card">
                <div class="module-header"><h2>Notice Board & Assignments</h2></div>
                ${notices.map(n => `
                    <div style="padding:14px; border:1px solid var(--border); border-radius:12px; margin-bottom:12px; background:#faf9fc;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                            <strong>${n.title}</strong>
                            <span class="badge ${n.type === 'Notice' ? 'badge-success' : 'badge-warning'}">${n.type} (${n.target_class})</span>
                        </div>
                        <p style="font-size:13px; color:#555;">${n.description}</p>
                        <small style="color:var(--text-muted); display:block; margin-top:6px;">Posted by: ${n.posted_by}</small>
                    </div>
                `).join('')}
            </div>
        `;

        document.getElementById('addNoticeForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/notices`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: document.getElementById('ntTitle').value,
                    type: document.getElementById('ntType').value,
                    target_class: document.getElementById('ntClass').value,
                    description: document.getElementById('ntDesc').value,
                    posted_by: currentUser.name
                })
            });
            renderView('notices');
        });
    }

    // 10. REPORTS & SETTINGS (ADMIN)
    else if (view === 'reports') {
        const [statsRes, settingsRes] = await Promise.all([
            fetch(`${API_URL}/stats`),
            fetch(`${API_URL}/settings`)
        ]);
        const stats = await statsRes.json();
        const settings = await settingsRes.json();

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Academic & Financial Summary Report</h2></div>
                <div class="stats-grid">
                    <div class="stat-card"><div><h3>৳ ${stats.paidFees}</h3><p>Total Fees Collected</p></div><div class="stat-icon">৳</div></div>
                    <div class="stat-card"><div><h3>৳ ${stats.unpaidFees}</h3><p>Pending / Unpaid Fees</p></div><div class="stat-icon">!</div></div>
                    <div class="stat-card"><div><h3>${stats.students}</h3><p>Enrolled Students</p></div><div class="stat-icon">♙</div></div>
                    <div class="stat-card"><div><h3>${stats.teachers}</h3><p>Active Teachers</p></div><div class="stat-icon">♧</div></div>
                </div>
            </div>

            <div class="module-card">
                <div class="module-header"><h2>School Software Settings</h2></div>
                <form id="settingsForm" class="form-grid">
                    <div class="form-control"><label>School Name</label><input id="setSchoolName" value="${settings.school_name || ''}" required></div>
                    <div class="form-control"><label>Academic Year</label><input id="setYear" value="${settings.academic_year || ''}" required></div>
                    <div class="form-control"><label>Address</label><input id="setAddress" value="${settings.school_address || ''}" required></div>
                    <div class="form-control"><label>Contact Phone</label><input id="setPhone" value="${settings.school_phone || ''}" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Save Settings</button></div>
                </form>
            </div>

            <div class="module-card">
                <div class="module-header"><h2>Change Admin Password</h2></div>
                <form id="changePassForm" class="form-grid">
                    <div class="form-control"><label>Current Password</label><input type="password" id="oldPass" required></div>
                    <div class="form-control"><label>New Password</label><input type="password" id="newPass" minlength="6" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Update Password</button></div>
                </form>
            </div>
        `;

        document.getElementById('settingsForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/settings`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    school_name: document.getElementById('setSchoolName').value,
                    academic_year: document.getElementById('setYear').value,
                    school_address: document.getElementById('setAddress').value,
                    school_phone: document.getElementById('setPhone').value
                })
            });
            const d = await r.json();
            alert(d.message);
        });

        document.getElementById('changePassForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/auth/change-password`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.id,
                    oldPassword: document.getElementById('oldPass').value,
                    newPassword: document.getElementById('newPass').value
                })
            });
            const d = await r.json();
            alert(d.message);
            if (r.ok) document.getElementById('changePassForm').reset();
        });
    }
}

// Helper Actions
async function deleteUser(id, view) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
    renderView(view);
}

async function approveResult(id) {
    await fetch(`${API_URL}/results/${id}/approve`, { method: 'PUT' });
    renderView('results');
}

async function markFeePaid(id) {
    await fetch(`${API_URL}/fees/${id}/pay`, { method: 'PUT' });
    renderView('fees');
}