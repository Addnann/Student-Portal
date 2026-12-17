// ==========================================
// EDUMANAGE - FINAL FULL-STACK CONTROLLER
// ==========================================

const API_URL = 'http://localhost:3000/api';
let currentUser = null;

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

loginTab.addEventListener('click', () => {
    loginTab.classList.add('active'); setupTab.classList.remove('active');
    loginForm.classList.add('active'); setupForm.classList.remove('active');
});
setupTab.addEventListener('click', () => {
    setupTab.classList.add('active'); loginTab.classList.remove('active');
    setupForm.classList.add('active'); loginForm.classList.remove('active');
});
document.querySelectorAll('.auth-toggle-pass').forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        input.type = input.type === 'password' ? 'text' : 'password';
    });
});

// ================= AUTH =================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const role = document.getElementById('loginRole').value;
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await res.json();
        if (!res.ok) return alert(data.message || 'Login failed');
        currentUser = data.user;
        initDashboard();
    } catch { alert('Server error! Make sure Node.js server is running.'); }
});

setupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const role = document.getElementById('setupRole').value;
    const email = document.getElementById('setupEmail').value;
    const newPassword = document.getElementById('setupNewPassword').value;
    try {
        const res = await fetch(`${API_URL}/auth/setup-password`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, role, newPassword })
        });
        const data = await res.json();
        alert(data.message);
        if (res.ok) loginTab.click();
    } catch { alert('Server error!'); }
});

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    currentUser = null;
    appShell.classList.add('hidden');
    authView.classList.remove('hidden');
});

// ================= ROLE MENUS =================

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
        { id: 'classes', icon: '▤', label: 'My Classes' },
        { id: 'students', icon: '♙', label: 'My Students' },
        { id: 'attendance', icon: '◷', label: 'Attendance' },
        { id: 'results', icon: '✎', label: 'Exam & Result' },
        { id: 'assignments', icon: '▤', label: 'Assignment' },
        { id: 'notices', icon: '▤', label: 'Notice' },
        { id: 'performance', icon: '▥', label: 'Performance' }
    ],
    student: [
        { section: 'STUDENT PORTAL', id: 'dashboard', icon: '▦', label: 'My Profile' },
        { id: 'results', icon: '▧', label: 'My Result' },
        { id: 'attendance', icon: '◷', label: 'Attendance' },
        { id: 'classes', icon: '▤', label: 'Routine' },
        { id: 'notices', icon: '▤', label: 'Notice' },
        { id: 'assignments', icon: '✎', label: 'Assignment' },
        { id: 'fees', icon: '৳', label: 'Fees' }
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

async function getAvailableClasses() {
    const res = await fetch(`${API_URL}/classes`);
    return await res.json();
}

// ================= VIEW ROUTER =================

async function renderView(view) {
    const todayStr = new Intl.DateTimeFormat('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    }).format(new Date()).toUpperCase();

    // 1. DASHBOARD
    if (view === 'dashboard') {
        const [statsRes, settingsRes] = await Promise.all([
            fetch(`${API_URL}/stats`), fetch(`${API_URL}/settings`)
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
                            ? `Class: <b>${currentUser.class_name || 'N/A'}</b> | Section: <b>${currentUser.section || 'N/A'}</b> | Roll: <b>${currentUser.roll_no || 'N/A'}</b>`
                            : currentUser.role === 'teacher'
                            ? `Assigned Subject: <b>${currentUser.assigned_subject || 'All'}</b> — Manage multiple classes, attendance & results easily.`
                            : 'Manage your school, approve results, and track student progress.'}
                    </p>
                    <button class="welcome-button" onclick="renderView('results')">
                        <span>${currentUser.role === 'student' ? 'View My Result' : 'Go to Exam & Results'}</span><span>→</span>
                    </button>
                </div>
                <div class="welcome-illustration"><div class="illustration-circle"></div><div class="illustration-cap">🎓</div></div>
            </section>
            <div class="stats-grid">
                <div class="stat-card"><div><h3>${stats.students}</h3><p>Total Students</p></div><div class="stat-icon">♙</div></div>
                <div class="stat-card"><div><h3>${stats.teachers}</h3><p>Total Teachers</p></div><div class="stat-icon">♧</div></div>
                <div class="stat-card"><div><h3>${stats.classes}</h3><p>Active Classes</p></div><div class="stat-icon">▤</div></div>
                <div class="stat-card"><div><h3>${stats.pendingResults}</h3><p>Pending Approvals</p></div><div class="stat-icon">▧</div></div>
            </div>
        `;
    }

    // 2. STUDENTS (With Dynamic Class & Section Filter)
    else if (view === 'students') {
        const classes = await getAvailableClasses();
        const uniqueClasses = [...new Set(classes.map(c => c.class_name))];
        const uniqueSections = [...new Set(classes.map(c => c.section))];

        const filterCls = window._stFilterClass || '';
        const filterSec = window._stFilterSec || '';

        let query = `${API_URL}/users?role=student`;
        if (filterCls) query += `&class_name=${encodeURIComponent(filterCls)}`;
        if (filterSec) query += `&section=${encodeURIComponent(filterSec)}`;

        const students = await (await fetch(query)).json();

        workspace.innerHTML = `
            ${(currentUser.role === 'admin' || currentUser.role === 'teacher') ? `
            <div class="module-card">
                <div class="module-header"><h2>Add New Student</h2></div>
                <form id="addStudentForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Student Name</label><input id="stName" required></div>
                        <div class="form-control"><label>Email (For Login)</label><input type="email" id="stEmail" required></div>
                        <div class="form-control"><label>Class</label><input id="stClass" value="${filterCls}" placeholder="e.g. Class 6" required></div>
                        <div class="form-control"><label>Section</label><input id="stSection" value="${filterSec}" placeholder="e.g. A" required></div>
                        <div class="form-control"><label>Roll No</label><input id="stRoll" placeholder="e.g. 101" required></div>
                        <div class="form-control"><label>Guardian Name</label><input id="stGuardian" required></div>
                        <div class="form-control"><label>Phone</label><input id="stPhone" required></div>
                    </div>
                    <button type="submit" class="btn-primary">+ Save Student Record</button>
                </form>
            </div>` : ''}

            <div class="module-card">
                <div class="module-header">
                    <h2>${currentUser.role === 'teacher' ? 'My Class Students' : 'Student Directory'} (${students.length})</h2>
                    <div style="display:flex; gap:10px; flex-wrap:wrap;">
                        <select id="stFilterClass" style="padding:7px 12px; border:1px solid #e6e0f0; border-radius:8px; background:#faf9fc;">
                            <option value="">All Classes</option>
                            ${uniqueClasses.map(c => `<option value="${c}" ${c === filterCls ? 'selected' : ''}>${c}</option>`).join('')}
                        </select>
                        <select id="stFilterSec" style="padding:7px 12px; border:1px solid #e6e0f0; border-radius:8px; background:#faf9fc;">
                            <option value="">All Sections</option>
                            ${uniqueSections.map(s => `<option value="${s}" ${s === filterSec ? 'selected' : ''}>Section ${s}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="data-table">
                        <thead><tr><th>Roll</th><th>Name</th><th>Class & Sec</th><th>Email</th><th>Guardian</th><th>Account</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                        <tbody>
                            ${students.length ? students.map(s => `
                                <tr>
                                    <td><b>${s.roll_no || '-'}</b></td>
                                    <td>${s.name}</td>
                                    <td>${s.class_name} (${s.section})</td>
                                    <td>${s.email}</td>
                                    <td>${s.guardian_name || '-'}</td>
                                    <td><span class="badge ${s.is_password_set ? 'badge-success' : 'badge-warning'}">${s.is_password_set ? 'Active' : 'Setup Pending'}</span></td>
                                    ${currentUser.role === 'admin' ? `<td><button class="btn-sm btn-danger" onclick="deleteUser(${s.id}, 'students')">Delete</button></td>` : ''}
                                </tr>
                            `).join('') : '<tr><td colspan="7" style="text-align:center;">No students found. Add a student or select a class filter.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('stFilterClass').addEventListener('change', (e) => {
            window._stFilterClass = e.target.value; renderView('students');
        });
        document.getElementById('stFilterSec').addEventListener('change', (e) => {
            window._stFilterSec = e.target.value; renderView('students');
        });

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
            const r = await fetch(`${API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            alert((await r.json()).message);
            renderView('students');
        });
    }

    // 3. TEACHERS (Admin only)
    else if (view === 'teachers') {
        const teachers = await (await fetch(`${API_URL}/users?role=teacher`)).json();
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
                        <tbody>${teachers.map(t => `
                            <tr>
                                <td><b>${t.name}</b></td><td>${t.email}</td><td>${t.assigned_subject || '-'}</td><td>${t.phone_or_id || '-'}</td>
                                <td><span class="badge ${t.is_password_set ? 'badge-success' : 'badge-warning'}">${t.is_password_set ? 'Active' : 'Setup Pending'}</span></td>
                                <td><button class="btn-sm btn-danger" onclick="deleteUser(${t.id}, 'teachers')">Delete</button></td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        document.getElementById('addTeacherForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/users`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    role: 'teacher', name: document.getElementById('tcName').value,
                    email: document.getElementById('tcEmail').value,
                    assigned_subject: document.getElementById('tcSubject').value,
                    phone_or_id: document.getElementById('tcPhone').value
                })
            });
            alert((await r.json()).message);
            renderView('teachers');
        });
    }

    // 4. CLASSES, SUBJECTS & ROUTINE
    else if (view === 'classes') {
        const clsUrl = currentUser.role === 'teacher' ? `${API_URL}/classes?teacher_name=${encodeURIComponent(currentUser.name)}` : `${API_URL}/classes`;
        const subUrl = currentUser.role === 'teacher' ? `${API_URL}/subjects?teacher_name=${encodeURIComponent(currentUser.name)}` : `${API_URL}/subjects`;
        const [clsRes, subRes, rtRes] = await Promise.all([fetch(clsUrl), fetch(subUrl), fetch(`${API_URL}/routines`)]);
        const classes = await clsRes.json();
        const subjects = await subRes.json();
        const routines = await rtRes.json();

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>${currentUser.role === 'teacher' ? 'My Assigned Classes' : 'Classes & Sections'}</h2></div>
                ${currentUser.role === 'admin' ? `
                <form id="addClassForm" class="form-grid">
                    <div class="form-control"><label>Class Name</label><input id="clsName" placeholder="e.g. Class 6" required></div>
                    <div class="form-control"><label>Section</label><input id="clsSec" placeholder="e.g. A" required></div>
                    <div class="form-control"><label>Class Teacher</label><input id="clsTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Add Class</button></div>
                </form>` : ''}
                <table class="data-table">
                    <thead><tr><th>Class</th><th>Section</th><th>Class Teacher</th></tr></thead>
                    <tbody>${classes.length ? classes.map(c => `<tr><td><b>${c.class_name}</b></td><td>${c.section}</td><td>${c.class_teacher}</td></tr>`).join('') : '<tr><td colspan="3" style="text-align:center;">No classes added yet.</td></tr>'}</tbody>
                </table>
            </div>

            <div class="module-card">
                <div class="module-header"><h2>${currentUser.role === 'teacher' ? 'My Assigned Subjects' : 'Assign Subject'}</h2></div>
                ${currentUser.role === 'admin' ? `
                <form id="addSubjectForm" class="form-grid">
                    <div class="form-control"><label>Subject Name</label><input id="subName" placeholder="e.g. Mathematics" required></div>
                    <div class="form-control"><label>Class</label><input id="subClass" placeholder="e.g. Class 6" required></div>
                    <div class="form-control"><label>Teacher Name</label><input id="subTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Assign Subject</button></div>
                </form>` : ''}
                <table class="data-table">
                    <thead><tr><th>Subject</th><th>Class</th><th>Teacher</th></tr></thead>
                    <tbody>${subjects.length ? subjects.map(s => `<tr><td><b>${s.subject_name}</b></td><td>${s.class_name}</td><td>${s.teacher_name}</td></tr>`).join('') : '<tr><td colspan="3" style="text-align:center;">No subjects assigned yet.</td></tr>'}</tbody>
                </table>
            </div>

            <div class="module-card">
                <div class="module-header"><h2>Class Routine</h2></div>
                ${currentUser.role === 'admin' ? `
                <form id="addRoutineForm" class="form-grid">
                    <div class="form-control"><label>Class</label><input id="rtClass" placeholder="e.g. Class 6" required></div>
                    <div class="form-control"><label>Section</label><input id="rtSec" placeholder="e.g. A" required></div>
                    <div class="form-control"><label>Day</label><input id="rtDay" placeholder="e.g. Sunday" required></div>
                    <div class="form-control"><label>Time Slot</label><input id="rtTime" placeholder="e.g. 10:00 AM - 10:45 AM" required></div>
                    <div class="form-control"><label>Subject</label><input id="rtSub" placeholder="e.g. Mathematics" required></div>
                    <div class="form-control"><label>Teacher</label><input id="rtTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">+ Add Routine</button></div>
                </form>` : ''}
                <table class="data-table">
                    <thead><tr><th>Day</th><th>Time</th><th>Class & Sec</th><th>Subject</th><th>Teacher</th></tr></thead>
                    <tbody>${routines.length ? routines.map(r => `<tr><td><b>${r.day_name}</b></td><td>${r.time_slot}</td><td>${r.class_name} (${r.section})</td><td>${r.subject_name}</td><td>${r.teacher_name}</td></tr>`).join('') : '<tr><td colspan="5" style="text-align:center;">No routine added yet.</td></tr>'}</tbody>
                </table>
            </div>
        `;

        document.getElementById('addClassForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/classes`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ class_name: document.getElementById('clsName').value, section: document.getElementById('clsSec').value, class_teacher: document.getElementById('clsTeacher').value }) });
            renderView('classes');
        });
        document.getElementById('addSubjectForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/subjects`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject_name: document.getElementById('subName').value, class_name: document.getElementById('subClass').value, teacher_name: document.getElementById('subTeacher').value }) });
            renderView('classes');
        });
        document.getElementById('addRoutineForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/routines`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    class_name: document.getElementById('rtClass').value, section: document.getElementById('rtSec').value,
                    day_name: document.getElementById('rtDay').value, time_slot: document.getElementById('rtTime').value,
                    subject_name: document.getElementById('rtSub').value, teacher_name: document.getElementById('rtTeacher').value
                }) });
            renderView('classes');
        });
    }

    // 5. EXAMS (Admin)
    else if (view === 'exams') {
        const exams = await (await fetch(`${API_URL}/exams`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Schedule New Examination</h2></div>
                <form id="addExamForm" class="form-grid">
                    <div class="form-control"><label>Exam Title</label><input id="exName" placeholder="e.g. Half Yearly Examination" required></div>
                    <div class="form-control"><label>Class</label><input id="exClass" placeholder="e.g. Class 6" required></div>
                    <div class="form-control"><label>Date</label><input type="date" id="exDate" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Create Exam</button></div>
                </form>
                <table class="data-table">
                    <thead><tr><th>Exam Name</th><th>Class</th><th>Date</th></tr></thead>
                    <tbody>${exams.length ? exams.map(ex => `<tr><td><b>${ex.exam_name}</b></td><td>${ex.class_name}</td><td>${ex.exam_date}</td></tr>`).join('') : '<tr><td colspan="3" style="text-align:center;">No exams scheduled yet.</td></tr>'}</tbody>
                </table>
            </div>
        `;
        document.getElementById('addExamForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/exams`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ exam_name: document.getElementById('exName').value, class_name: document.getElementById('exClass').value, exam_date: document.getElementById('exDate').value }) });
            renderView('exams');
        });
    }

    // 6. RESULTS (Student | Teacher Multi-Class Bulk Workflow | Admin Approval)
    else if (view === 'results') {
        const [exRes, clsRes, subRes] = await Promise.all([
            fetch(`${API_URL}/exams`), fetch(`${API_URL}/classes`), fetch(`${API_URL}/subjects`)
        ]);
        const exams = await exRes.json();
        const classes = await clsRes.json();
        const subjects = await subRes.json();

        if (currentUser.role === 'student') {
            const selectedExam = window._selectedStudentExam || (exams[0]?.exam_name || '');
            const results = selectedExam ? await (await fetch(`${API_URL}/results?role=student&student_id=${currentUser.id}&exam_name=${encodeURIComponent(selectedExam)}`)).json() : [];
            const totalMarks = results.reduce((sum, r) => sum + Number(r.marks), 0);
            const hasFailed = results.some(r => r.grade === 'F');
            const avgGPA = results.length ? (hasFailed ? '0.00' : (results.reduce((sum, r) => sum + Number(r.gpa), 0) / results.length).toFixed(2)) : '0.00';
            const overallGrade = !results.length ? '-' : (hasFailed ? 'F' : (avgGPA >= 5 ? 'A+' : avgGPA >= 4 ? 'A' : avgGPA >= 3.5 ? 'A-' : avgGPA >= 3 ? 'B' : avgGPA >= 2 ? 'C' : 'D'));
            const finalStatus = !results.length ? 'No Result' : (hasFailed ? 'FAIL' : 'PASS');

            workspace.innerHTML = `
                <div class="module-card">
                    <div class="module-header">
                        <h2>My Result & Marksheet</h2>
                        <div style="display:flex; gap:10px; align-items:center;">
                            <select id="studentExamSelect" style="padding:8px 12px; border:1px solid #e6e0f0; border-radius:8px; background:#faf9fc;">
                                ${exams.length ? exams.map(ex => `<option value="${ex.exam_name}" ${ex.exam_name === selectedExam ? 'selected' : ''}>${ex.exam_name}</option>`).join('') : '<option value="">No Exams Yet</option>'}
                            </select>
                            <button class="btn-sm btn-print" onclick="window.print()">🖨 Download Marksheet PDF</button>
                        </div>
                    </div>
                    <div class="stats-grid" style="margin-bottom:16px;">
                        <div class="stat-card"><div><h3>${totalMarks}</h3><p>Total Marks</p></div><div class="stat-icon">★</div></div>
                        <div class="stat-card"><div><h3>${avgGPA}</h3><p>GPA (Out of 5.00)</p></div><div class="stat-icon">🎓</div></div>
                        <div class="stat-card"><div><h3>${overallGrade}</h3><p>Overall Grade</p></div><div class="stat-icon">▧</div></div>
                        <div class="stat-card"><div><h3>${finalStatus}</h3><p>Final Result</p></div><div class="stat-icon">${finalStatus === 'PASS' ? '✓' : '!'}</div></div>
                    </div>
                    <table class="data-table">
                        <thead><tr><th>Subject</th><th>Marks</th><th>Grade</th><th>GPA</th><th>Status</th></tr></thead>
                        <tbody>${results.length ? results.map(r => `<tr><td><b>${r.subject_name}</b></td><td><b>${r.marks}</b></td><td>${r.grade}</td><td>${r.gpa}</td><td><span class="badge ${r.grade === 'F' ? 'badge-danger' : 'badge-success'}">${r.grade === 'F' ? 'Fail' : 'Pass'}</span></td></tr>`).join('') : '<tr><td colspan="5" style="text-align:center;">No published results found.</td></tr>'}</tbody>
                    </table>
                </div>
            `;
            document.getElementById('studentExamSelect')?.addEventListener('change', (e) => {
                window._selectedStudentExam = e.target.value; renderView('results');
            });
            return;
        }

        if (currentUser.role === 'teacher') {
            const uniqueClasses = [...new Set(classes.map(c => c.class_name))];
            const uniqueSections = [...new Set(classes.map(c => c.section))];
            const selClass = window._tClass || uniqueClasses[0] || '';
            const selSec = window._tSec || uniqueSections[0] || '';
            const selExam = window._tExam || (exams[0]?.exam_name || '');
            const selSub = window._tSub || (currentUser.assigned_subject || subjects[0]?.subject_name || '');

            const [classStudents, submittedResults] = (selClass && selSec) ? await Promise.all([
                (await fetch(`${API_URL}/users?role=student&class_name=${encodeURIComponent(selClass)}&section=${encodeURIComponent(selSec)}`)).json(),
                (await fetch(`${API_URL}/results?class_name=${encodeURIComponent(selClass)}&section=${encodeURIComponent(selSec)}&exam_name=${encodeURIComponent(selExam)}&subject_name=${encodeURIComponent(selSub)}`)).json()
            ]) : [[], []];
            const ranked = [...submittedResults].sort((a, b) => Number(b.marks) - Number(a.marks));

            workspace.innerHTML = `
                <div class="module-card">
                    <div class="module-header"><h2>Result Generation Workflow</h2></div>
                    <div class="form-grid">
                        <div class="form-control"><label>1. Select Class</label><select id="wfClass">${uniqueClasses.length ? uniqueClasses.map(cn => `<option value="${cn}" ${cn === selClass ? 'selected' : ''}>${cn}</option>`).join('') : '<option value="">No Classes Added</option>'}</select></div>
                        <div class="form-control"><label>2. Select Section</label><select id="wfSec">${uniqueSections.length ? uniqueSections.map(sc => `<option value="${sc}" ${sc === selSec ? 'selected' : ''}>${sc}</option>`).join('') : '<option value="">No Sections Added</option>'}</select></div>
                        <div class="form-control"><label>3. Select Examination</label><select id="wfExam">${exams.length ? exams.map(ex => `<option value="${ex.exam_name}" ${ex.exam_name === selExam ? 'selected' : ''}>${ex.exam_name}</option>`).join('') : '<option value="">No Exams Added</option>'}</select></div>
                        <div class="form-control"><label>4. Select Subject</label><input id="wfSub" value="${selSub}" placeholder="e.g. Mathematics" required></div>
                    </div>
                    <button class="btn-primary" id="loadSheetBtn" style="margin-bottom:16px;">Load Student Marks Sheet</button>

                    <form id="bulkMarksForm">
                        <table class="data-table" style="margin-bottom:14px;">
                            <thead><tr><th>Roll</th><th>Student Name</th><th>Class & Sec</th><th>Enter Marks (0-100)</th></tr></thead>
                            <tbody>
                                ${classStudents.length ? classStudents.map(s => `
                                    <tr>
                                        <td><b>${s.roll_no}</b></td><td>${s.name}</td><td>${s.class_name} (${s.section})</td>
                                        <td><input type="number" class="bulk-mark-input" data-st='${JSON.stringify(s)}' min="0" max="100" placeholder="e.g. 85" required style="width:120px; padding:6px 10px; border:1px solid #e6e0f0; border-radius:6px;"></td>
                                    </tr>
                                `).join('') : '<tr><td colspan="4" style="text-align:center;">Add a Class, Section & Students first to enter marks.</td></tr>'}
                            </tbody>
                        </table>
                        ${classStudents.length ? `<button type="submit" class="btn-primary">5. Submit Marks for Admin Approval</button>` : ''}
                    </form>
                </div>

                <div class="module-card">
                    <div class="module-header">
                        <h2>Generated Merit Sheet ${selClass ? `(${selClass} - ${selSec} | ${selSub})` : ''}</h2>
                        <button class="btn-sm btn-print" onclick="window.print()">🖨 Download Marksheet PDF</button>
                    </div>
                    <table class="data-table">
                        <thead><tr><th>Position</th><th>Roll</th><th>Student</th><th>Marks</th><th>Percentage</th><th>Grade</th><th>GPA</th><th>Status</th></tr></thead>
                        <tbody>
                            ${ranked.length ? ranked.map((r, i) => `
                                <tr>
                                    <td><b>#${i + 1}</b></td><td>${r.roll_no}</td><td><b>${r.student_name}</b></td>
                                    <td>${r.marks}</td><td>${r.marks}%</td><td>${r.grade}</td><td>${r.gpa}</td>
                                    <td><span class="badge ${r.status === 'Published' ? 'badge-success' : 'badge-warning'}">${r.status}</span></td>
                                </tr>
                            `).join('') : '<tr><td colspan="8" style="text-align:center;">No marks submitted yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            `;

            document.getElementById('loadSheetBtn').addEventListener('click', () => {
                window._tClass = document.getElementById('wfClass').value;
                window._tSec = document.getElementById('wfSec').value;
                window._tExam = document.getElementById('wfExam').value;
                window._tSub = document.getElementById('wfSub').value;
                renderView('results');
            });

            document.getElementById('bulkMarksForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const entries = Array.from(document.querySelectorAll('.bulk-mark-input')).map(inp => {
                    const st = JSON.parse(inp.dataset.st);
                    return {
                        student_id: st.id, student_name: st.name, roll_no: st.roll_no,
                        class_name: st.class_name, section: st.section,
                        exam_name: selExam, subject_name: selSub, marks: inp.value
                    };
                });
                const r = await fetch(`${API_URL}/results/bulk`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries })
                });
                alert((await r.json()).message);
                renderView('results');
            });
            return;
        }

        const results = await (await fetch(`${API_URL}/results`)).json();
        const rankedAdmin = [...results].sort((a, b) => Number(b.marks) - Number(a.marks));
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header">
                    <h2>Result Verification & Admin Approval</h2>
                    <div style="display:flex; gap:10px;">
                        <button class="btn-sm btn-approve" onclick="approveAllResults()">✓ Approve & Publish All Pending</button>
                        <button class="btn-sm btn-print" onclick="window.print()">🖨 Print / Download PDF</button>
                    </div>
                </div>
                <table class="data-table">
                    <thead><tr><th>Position</th><th>Roll</th><th>Student</th><th>Exam</th><th>Subject</th><th>Marks</th><th>Grade</th><th>GPA</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                        ${rankedAdmin.length ? rankedAdmin.map((r, i) => `
                            <tr>
                                <td><b>#${i + 1}</b></td><td>${r.roll_no}</td><td><b>${r.student_name}</b></td><td>${r.exam_name}</td>
                                <td>${r.subject_name}</td><td><b>${r.marks}</b></td><td>${r.grade}</td><td>${r.gpa}</td>
                                <td><span class="badge ${r.status === 'Published' ? 'badge-success' : 'badge-warning'}">${r.status}</span></td>
                                <td>${r.status === 'Pending' ? `<button class="btn-sm btn-approve" onclick="approveResult(${r.id})">Approve</button>` : '✓ Published'}</td>
                            </tr>
                        `).join('') : '<tr><td colspan="10" style="text-align:center;">No results submitted yet.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
    }

    // 7. ATTENDANCE (Dynamic Class & Section Selector)
    else if (view === 'attendance') {
        if (currentUser.role === 'student') {
            const logs = await (await fetch(`${API_URL}/attendance?student_id=${currentUser.id}`)).json();
            workspace.innerHTML = `
                <div class="module-card">
                    <div class="module-header"><h2>My Attendance History</h2></div>
                    <table class="data-table">
                        <thead><tr><th>Date</th><th>Student</th><th>Class</th><th>Status</th></tr></thead>
                        <tbody>${logs.length ? logs.map(l => `<tr><td>${l.att_date}</td><td>${l.student_name}</td><td>${l.class_name} (${l.section})</td><td><span class="badge ${l.status === 'Present' ? 'badge-success' : 'badge-danger'}">${l.status}</span></td></tr>`).join('') : '<tr><td colspan="4" style="text-align:center;">No attendance records yet.</td></tr>'}</tbody>
                    </table>
                </div>
            `;
            return;
        }

        const classes = await getAvailableClasses();
        const uniqueClasses = [...new Set(classes.map(c => c.class_name))];
        const uniqueSections = [...new Set(classes.map(c => c.section))];

        const attCls = window._attClass || uniqueClasses[0] || '';
        const attSec = window._attSec || uniqueSections[0] || '';
        const attDateVal = window._attDate || new Date().toISOString().split('T')[0];

        const [students, logs] = (attCls && attSec) ? await Promise.all([
            (await fetch(`${API_URL}/users?role=student&class_name=${encodeURIComponent(attCls)}&section=${encodeURIComponent(attSec)}`)).json(),
            (await fetch(`${API_URL}/attendance?class_name=${encodeURIComponent(attCls)}`)).json()
        ]) : [[], []];

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Take Daily Attendance (By Class & Section)</h2></div>
                <div class="form-grid">
                    <div class="form-control"><label>Select Class</label><select id="attClassSel">${uniqueClasses.length ? uniqueClasses.map(c => `<option value="${c}" ${c === attCls ? 'selected' : ''}>${c}</option>`).join('') : '<option value="">No Classes Added</option>'}</select></div>
                    <div class="form-control"><label>Select Section</label><select id="attSecSel">${uniqueSections.length ? uniqueSections.map(s => `<option value="${s}" ${s === attSec ? 'selected' : ''}>${s}</option>`).join('') : '<option value="">No Sections Added</option>'}</select></div>
                    <div class="form-control"><label>Date</label><input type="date" id="attDate" value="${attDateVal}" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="button" class="btn-primary" id="loadAttBtn">Load Students</button></div>
                </div>
                <form id="attendanceForm">
                    <table class="data-table" style="margin-bottom:14px;">
                        <thead><tr><th>Roll</th><th>Student</th><th>Class</th><th>Status</th></tr></thead>
                        <tbody>
                            ${students.length ? students.map(s => `
                                <tr>
                                    <td><b>${s.roll_no}</b></td><td>${s.name}</td><td>${s.class_name} (${s.section})</td>
                                    <td><select class="att-select" data-st='${JSON.stringify(s)}'><option value="Present">Present</option><option value="Absent">Absent</option><option value="Late">Late</option></select></td>
                                </tr>
                            `).join('') : '<tr><td colspan="4" style="text-align:center;">Add a Class, Section & Students first to take attendance.</td></tr>'}
                        </tbody>
                    </table>
                    ${students.length ? `<button type="submit" class="btn-primary">Submit Attendance for ${attCls} (${attSec})</button>` : ''}
                </form>
            </div>
            <div class="module-card">
                <div class="module-header"><h2>Attendance History ${attCls ? `— ${attCls}` : ''}</h2></div>
                <table class="data-table">
                    <thead><tr><th>Date</th><th>Student</th><th>Class</th><th>Status</th></tr></thead>
                    <tbody>${logs.length ? logs.map(l => `<tr><td>${l.att_date}</td><td>${l.student_name}</td><td>${l.class_name} (${l.section})</td><td><span class="badge ${l.status === 'Present' ? 'badge-success' : 'badge-danger'}">${l.status}</span></td></tr>`).join('') : '<tr><td colspan="4" style="text-align:center;">No attendance history yet.</td></tr>'}</tbody>
                </table>
            </div>
        `;

        document.getElementById('loadAttBtn').addEventListener('click', () => {
            window._attClass = document.getElementById('attClassSel').value;
            window._attSec = document.getElementById('attSecSel').value;
            window._attDate = document.getElementById('attDate').value;
            renderView('attendance');
        });

        document.getElementById('attendanceForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const att_date = document.getElementById('attDate').value;
            const records = Array.from(document.querySelectorAll('.att-select')).map(sel => {
                const st = JSON.parse(sel.dataset.st);
                return { student_id: st.id, student_name: st.name, class_name: st.class_name, section: st.section, att_date, status: sel.value };
            });
            alert((await (await fetch(`${API_URL}/attendance`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records }) })).json()).message);
            renderView('attendance');
        });
    }

    // 8. PERFORMANCE
    else if (view === 'performance') {
        const results = await (await fetch(`${API_URL}/results`)).json();
        const map = {};
        results.forEach(r => {
            if (!map[r.student_id]) map[r.student_id] = { name: r.student_name, roll: r.roll_no, cls: r.class_name, total: 0, count: 0, gpaSum: 0 };
            map[r.student_id].total += Number(r.marks);
            map[r.student_id].gpaSum += Number(r.gpa);
            map[r.student_id].count += 1;
        });
        const ranked = Object.values(map).sort((a, b) => b.total - a.total);

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Student Performance & Merit Ranking</h2></div>
                <table class="data-table">
                    <thead><tr><th>Position</th><th>Roll</th><th>Student Name</th><th>Class</th><th>Total Marks</th><th>Percentage</th><th>Avg GPA</th></tr></thead>
                    <tbody>
                        ${ranked.length ? ranked.map((s, i) => `
                            <tr>
                                <td><b>#${i + 1}</b></td><td>${s.roll}</td><td><b>${s.name}</b></td><td>${s.cls}</td>
                                <td>${s.total}</td><td>${(s.total / s.count).toFixed(1)}%</td><td><b>${(s.gpaSum / s.count).toFixed(2)}</b></td>
                            </tr>
                        `).join('') : '<tr><td colspan="7" style="text-align:center;">No performance data available yet.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
    }

    // 9. FEES
    else if (view === 'fees') {
        const [feeRes, stRes] = await Promise.all([fetch(`${API_URL}/fees?role=${currentUser.role}&student_id=${currentUser.id}`), fetch(`${API_URL}/users?role=student`)]);
        const fees = await feeRes.json();
        const students = await stRes.json();
        workspace.innerHTML = `
            ${currentUser.role === 'admin' ? `
            <div class="module-card">
                <div class="module-header"><h2>Create Student Fee Invoice</h2></div>
                <form id="addFeeForm" class="form-grid">
                    <div class="form-control"><label>Student</label><select id="feeStudent">${students.map(s => `<option value='${JSON.stringify(s)}'>${s.name} (${s.class_name})</option>`).join('')}</select></div>
                    <div class="form-control"><label>Fee Title</label><input id="feeTitle" placeholder="Monthly Tuition Fee" required></div>
                    <div class="form-control"><label>Amount (৳)</label><input type="number" id="feeAmount" required></div>
                    <div class="form-control"><label>Status</label><select id="feeStatus"><option value="Unpaid">Unpaid</option><option value="Paid">Paid</option></select></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Save Fee</button></div>
                </form>
            </div>` : ''}
            <div class="module-card">
                <div class="module-header"><h2>Fees & Payment Records</h2></div>
                <table class="data-table">
                    <thead><tr><th>Student</th><th>Class</th><th>Title</th><th>Amount</th><th>Status</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                    <tbody>${fees.length ? fees.map(f => `<tr><td><b>${f.student_name}</b></td><td>${f.class_name}</td><td>${f.title}</td><td>৳ ${f.amount}</td><td><span class="badge ${f.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${f.status}</span></td>${currentUser.role === 'admin' ? `<td>${f.status === 'Unpaid' ? `<button class="btn-sm btn-approve" onclick="markFeePaid(${f.id})">Mark Paid</button>` : '✓ Paid'}</td>` : ''}</tr>`).join('') : '<tr><td colspan="6" style="text-align:center;">No fee records yet.</td></tr>'}</tbody>
                </table>
            </div>
        `;
        document.getElementById('addFeeForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const st = JSON.parse(document.getElementById('feeStudent').value);
            await fetch(`${API_URL}/fees`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ student_id: st.id, student_name: st.name, class_name: st.class_name, title: document.getElementById('feeTitle').value, amount: document.getElementById('feeAmount').value, status: document.getElementById('feeStatus').value }) });
            renderView('fees');
        });
    }

    // 10. NOTICES
    else if (view === 'notices') {
        const allItems = await (await fetch(`${API_URL}/notices`)).json();
        const notices = allItems.filter(n => n.type === 'Notice');
        workspace.innerHTML = `
            ${currentUser.role !== 'student' ? `
            <div class="module-card">
                <div class="module-header"><h2>Publish Class / School Notice</h2></div>
                <form id="addNoticeForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Notice Title</label><input id="ntTitle" required></div>
                        <div class="form-control"><label>Target Class</label><input id="ntClass" placeholder="e.g. All or Class 6" required></div>
                    </div>
                    <div class="form-control" style="margin-bottom:14px;"><label>Details</label><textarea id="ntDesc" rows="3" required></textarea></div>
                    <button type="submit" class="btn-primary">Publish Notice</button>
                </form>
            </div>` : ''}
            <div class="module-card">
                <div class="module-header"><h2>Notice Board</h2></div>
                ${notices.length ? notices.map(n => `<div style="padding:14px; border:1px solid var(--border); border-radius:12px; margin-bottom:12px; background:#faf9fc;"><div style="display:flex; justify-content:space-between; margin-bottom:6px;"><strong>${n.title}</strong><span class="badge badge-success">Notice (${n.target_class})</span></div><p style="font-size:13px; color:#555;">${n.description}</p><small style="color:var(--text-muted); display:block; margin-top:6px;">Posted by: ${n.posted_by}</small></div>`).join('') : '<p style="color:var(--text-muted);">No notices posted yet.</p>'}
            </div>
        `;
        document.getElementById('addNoticeForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: document.getElementById('ntTitle').value, type: 'Notice', target_class: document.getElementById('ntClass').value, description: document.getElementById('ntDesc').value, posted_by: currentUser.name }) });
            renderView('notices');
        });
    }

    // 11. ASSIGNMENTS
    else if (view === 'assignments') {
        const allItems = await (await fetch(`${API_URL}/notices`)).json();
        const assignments = allItems.filter(n => n.type === 'Assignment');
        workspace.innerHTML = `
            ${currentUser.role !== 'student' ? `
            <div class="module-card">
                <div class="module-header"><h2>Post Homework / Assignment</h2></div>
                <form id="addAssignForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Assignment Title</label><input id="asTitle" required></div>
                        <div class="form-control"><label>Target Class</label><input id="asClass" placeholder="e.g. Class 6" required></div>
                    </div>
                    <div class="form-control" style="margin-bottom:14px;"><label>Homework Instructions</label><textarea id="asDesc" rows="3" required></textarea></div>
                    <button type="submit" class="btn-primary">Post Assignment</button>
                </form>
            </div>` : ''}
            <div class="module-card">
                <div class="module-header"><h2>Homework & Assignments</h2></div>
                ${assignments.length ? assignments.map(n => `<div style="padding:14px; border:1px solid var(--border); border-radius:12px; margin-bottom:12px; background:#faf9fc;"><div style="display:flex; justify-content:space-between; margin-bottom:6px;"><strong>${n.title}</strong><span class="badge badge-warning">Assignment (${n.target_class})</span></div><p style="font-size:13px; color:#555;">${n.description}</p><small style="color:var(--text-muted); display:block; margin-top:6px;">Posted by: ${n.posted_by}</small></div>`).join('') : '<p style="color:var(--text-muted);">No assignments posted yet.</p>'}
            </div>
        `;
        document.getElementById('addAssignForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: document.getElementById('asTitle').value, type: 'Assignment', target_class: document.getElementById('asClass').value, description: document.getElementById('asDesc').value, posted_by: currentUser.name }) });
            renderView('assignments');
        });
    }

    // 12. REPORTS & SETTINGS (Admin)
    else if (view === 'reports') {
        const [stats, settings] = await Promise.all([(await fetch(`${API_URL}/stats`)).json(), (await fetch(`${API_URL}/settings`)).json()]);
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
            alert((await (await fetch(`${API_URL}/settings`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ school_name: document.getElementById('setSchoolName').value, academic_year: document.getElementById('setYear').value, school_address: document.getElementById('setAddress').value, school_phone: document.getElementById('setPhone').value }) })).json()).message);
        });
        document.getElementById('changePassForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/auth/change-password`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, oldPassword: document.getElementById('oldPass').value, newPassword: document.getElementById('newPass').value }) });
            alert((await r.json()).message);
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
async function approveAllResults() {
    await fetch(`${API_URL}/results/approve-all`, { method: 'PUT' });
    renderView('results');
}
async function markFeePaid(id) {
    await fetch(`${API_URL}/fees/${id}/pay`, { method: 'PUT' });
    renderView('fees');
}