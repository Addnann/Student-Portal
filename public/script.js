// ==========================================
// EDUMANAGE - PROFESSIONAL FINAL CONTROLLER
// ==========================================

const API_URL = 'http://localhost:3000/api';
let currentUser = JSON.parse(localStorage.getItem('edumanage_user') || 'null');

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

document.getElementById('menuToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('show');
});
document.getElementById('sidebarOverlay')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('show');
});

globalSearch?.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    document.querySelectorAll('.data-table tbody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
    });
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

// ================= AUTH & SESSION =================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                role: document.getElementById('loginRole').value,
                email: document.getElementById('loginEmail').value,
                password: document.getElementById('loginPassword').value
            })
        });
        const data = await res.json();
        if (!res.ok) return alert(data.message || 'Login failed');
        currentUser = data.user;
        localStorage.setItem('edumanage_user', JSON.stringify(currentUser));
        initDashboard();
    } catch { alert('Server error! Make sure Node.js server is running.'); }
});

setupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}/auth/setup-password`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                role: document.getElementById('setupRole').value,
                email: document.getElementById('setupEmail').value,
                newPassword: document.getElementById('setupNewPassword').value
            })
        });
        const data = await res.json();
        alert(data.message);
        if (res.ok) loginTab.click();
    } catch { alert('Server error!'); }
});

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    currentUser = null;
    localStorage.removeItem('edumanage_user');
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
        { id: 'leaves', icon: '✉', label: 'Leave Requests' },
        { section: 'MANAGEMENT', id: 'fees', icon: '৳', label: 'Fees & Receipts' },
        { id: 'notices', icon: '▤', label: 'Notices' },
        { id: 'reports', icon: '▥', label: 'Reports & Settings' }
    ],
    teacher: [
        { section: 'TEACHER PORTAL', id: 'dashboard', icon: '▦', label: 'Dashboard' },
        { id: 'classes', icon: '▤', label: 'My Classes' },
        { id: 'students', icon: '♙', label: 'My Students' },
        { id: 'attendance', icon: '◷', label: 'Attendance' },
        { id: 'results', icon: '✎', label: 'Exam & Result' },
        { id: 'leaves', icon: '✉', label: 'Leave Requests' },
        { id: 'assignments', icon: '▤', label: 'Assignment' },
        { id: 'notices', icon: '▤', label: 'Notice' },
        { id: 'performance', icon: '▥', label: 'Performance' }
    ],
    student: [
        { section: 'STUDENT PORTAL', id: 'dashboard', icon: '▦', label: 'My Profile & ID Card' },
        { id: 'results', icon: '▧', label: 'My Result & Marksheet' },
        { id: 'attendance', icon: '◷', label: 'Attendance Summary' },
        { id: 'classes', icon: '▤', label: 'Routine' },
        { id: 'leaves', icon: '✉', label: 'Leave Application' },
        { id: 'notices', icon: '▤', label: 'Notice' },
        { id: 'assignments', icon: '✎', label: 'Assignment' },
        { id: 'fees', icon: '৳', label: 'Fees & Receipts' }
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
            <span class="nav-icon">${item.icon}</span><span>${item.label}</span>
        </a>
    `).join('');

    document.querySelectorAll('.nav-link[data-view]').forEach(link => {
        link.addEventListener('click', () => {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            breadcrumbCurrent.textContent = link.innerText.trim();
            document.getElementById('sidebar').classList.remove('open');
            document.getElementById('sidebarOverlay').classList.remove('show');
            renderView(link.dataset.view);
        });
    });

    renderView('dashboard');
}

async function getAvailableClasses() {
    return await (await fetch(`${API_URL}/classes`)).json();
}

async function getSettings() {
    return await (await fetch(`${API_URL}/settings`)).json();
}

// ================= VIEW ROUTER =================

async function renderView(view) {
    const settings = await getSettings();
    const todayStr = new Intl.DateTimeFormat('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    }).format(new Date()).toUpperCase();

    // 1. DASHBOARD + STUDENT ID CARD / ADMIT CARD
    if (view === 'dashboard') {
        const stats = await (await fetch(`${API_URL}/stats`)).json();
        if (currentUser.role === 'student') {
            const logs = await (await fetch(`${API_URL}/attendance?student_id=${currentUser.id}`)).json();
            const presentCount = logs.filter(l => l.status === 'Present').length;
            const pct = logs.length ? ((presentCount / logs.length) * 100).toFixed(1) : '0.0';

            workspace.innerHTML = `
                <section class="welcome-dashboard">
                    <div class="welcome-content">
                        <div class="welcome-date"><span class="date-dot"></span><span>${todayStr} • ${settings.school_name || 'EduManage'}</span></div>
                        <h1>Welcome back, <span>${currentUser.name.split(' ')[0]}!</span></h1>
                        <p class="welcome-description">Class: <b>${currentUser.class_name || 'N/A'}</b> | Section: <b>${currentUser.section || 'N/A'}</b> | Roll: <b>${currentUser.roll_no || 'N/A'}</b> | Attendance: <b>${pct}%</b></p>
                        <div style="display:flex; gap:10px; flex-wrap:wrap;">
                            <button class="welcome-button" onclick="window.print()"><span>🖨 Print ID / Admit Card</span></button>
                            <button class="welcome-button" onclick="renderView('results')"><span>View Marksheet →</span></button>
                        </div>
                    </div>
                    <div class="welcome-illustration"><div class="illustration-circle"></div><div class="illustration-cap">🎓</div></div>
                </section>
                <div class="module-card">
                    <div class="module-header"><h2>Official Student ID Card & Exam Admit Card</h2></div>
                    <div style="border:2px solid #5c3ec2; border-radius:12px; padding:20px; max-width:460px; background:#faf9fc;">
                        <h3 style="color:#5c3ec2; margin-bottom:4px;">${settings.school_name || 'EduManage High School'}</h3>
                        <small style="color:#666;">${settings.school_address || ''} • ${settings.school_phone || ''}</small>
                        <hr style="margin:12px 0; border:none; border-top:1px solid #e6e0f0;">
                        <p><b>Name:</b> ${currentUser.name}</p>
                        <p><b>Class & Section:</b> ${currentUser.class_name || '-'} (${currentUser.section || '-'})</p>
                        <p><b>Roll No:</b> ${currentUser.roll_no || '-'}</p>
                        <p><b>Guardian:</b> ${currentUser.guardian_name || '-'}</p>
                        <p><b>Academic Year:</b> ${settings.academic_year || '2026'}</p>
                        <div style="margin-top:20px; text-align:right; font-size:12px; color:#555;">_____________________<br>Headmaster Signature</div>
                    </div>
                </div>
            `;
            return;
        }

        workspace.innerHTML = `
            <section class="welcome-dashboard">
                <div class="welcome-content">
                    <div class="welcome-date"><span class="date-dot"></span><span>${todayStr} • ${settings.school_name || 'EduManage'}</span></div>
                    <h1>Welcome back, <span>${currentUser.name.split(' ')[0]}!</span></h1>
                    <p class="welcome-description">Manage classes, attendance, results, promotions & leave requests in one professional workspace.</p>
                    <button class="welcome-button" onclick="renderView('results')"><span>Go to Exam & Results</span><span>→</span></button>
                </div>
                <div class="welcome-illustration"><div class="illustration-circle"></div><div class="illustration-cap">🎓</div></div>
            </section>
            <div class="stats-grid">
                <div class="stat-card"><div><h3>${stats.students}</h3><p>Total Students</p></div><div class="stat-icon">♙</div></div>
                <div class="stat-card"><div><h3>${stats.teachers}</h3><p>Total Teachers</p></div><div class="stat-icon">♧</div></div>
                <div class="stat-card"><div><h3>${stats.classes}</h3><p>Active Classes</p></div><div class="stat-icon">▤</div></div>
                <div class="stat-card"><div><h3>${stats.pendingLeaves}</h3><p>Pending Leaves</p></div><div class="stat-icon">✉</div></div>
            </div>
        `;
    }

    // 2. STUDENTS (Add + Edit + Bulk CSV + Promote + Filter)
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
            <div class="module-card">
                <div class="module-header"><h2>Add New Student</h2></div>
                <form id="addStudentForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Student Name</label><input id="stName" required></div>
                        <div class="form-control"><label>Email</label><input type="email" id="stEmail" required></div>
                        <div class="form-control"><label>Class</label><input id="stClass" value="${filterCls}" placeholder="e.g. Class 6" required></div>
                        <div class="form-control"><label>Section</label><input id="stSection" value="${filterSec}" placeholder="e.g. A" required></div>
                        <div class="form-control"><label>Roll No</label><input id="stRoll" required></div>
                        <div class="form-control"><label>Guardian Name</label><input id="stGuardian" required></div>
                        <div class="form-control"><label>Phone</label><input id="stPhone" required></div>
                    </div>
                    <button type="submit" class="btn-primary">+ Save Student Record</button>
                </form>
            </div>

            ${currentUser.role === 'admin' ? `
            <div class="module-card">
                <div class="module-header"><h2>Class Promotion & Bulk CSV Import</h2></div>
                <form id="promoteForm" class="form-grid" style="margin-bottom:16px;">
                    <div class="form-control"><label>From Class</label><input id="pFromCls" placeholder="Class 6" required></div>
                    <div class="form-control"><label>From Sec</label><input id="pFromSec" placeholder="A" required></div>
                    <div class="form-control"><label>To Class</label><input id="pToCls" placeholder="Class 7" required></div>
                    <div class="form-control"><label>To Sec</label><input id="pToSec" placeholder="A" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Promote Students</button></div>
                </form>
                <div class="form-control">
                    <label>Bulk Import Students (CSV format: Name,Email,Class,Section,Roll,Guardian,Phone)</label>
                    <textarea id="csvInput" rows="3" placeholder="Arif Hossain,arif@school.com,Class 6,A,102,Karim Hossain,01700000000"></textarea>
                    <button type="button" class="btn-sm btn-approve" id="csvImportBtn" style="margin-top:8px; width:fit-content;">+ Import CSV Rows</button>
                </div>
            </div>` : ''}

            <div class="module-card">
                <div class="module-header">
                    <h2>Students (${students.length})</h2>
                    <div style="display:flex; gap:10px;">
                        <select id="stFilterClass" style="padding:7px 12px; border:1px solid #e6e0f0; border-radius:8px;">
                            <option value="">All Classes</option>
                            ${uniqueClasses.map(c => `<option value="${c}" ${c === filterCls ? 'selected' : ''}>${c}</option>`).join('')}
                        </select>
                        <select id="stFilterSec" style="padding:7px 12px; border:1px solid #e6e0f0; border-radius:8px;">
                            <option value="">All Sections</option>
                            ${uniqueSections.map(s => `<option value="${s}" ${s === filterSec ? 'selected' : ''}>Section ${s}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="data-table">
                        <thead><tr><th>Roll</th><th>Name</th><th>Class & Sec</th><th>Email</th><th>Guardian</th><th>Action</th></tr></thead>
                        <tbody>
                            ${students.length ? students.map(s => `
                                <tr>
                                    <td><b>${s.roll_no || '-'}</b></td><td>${s.name}</td><td>${s.class_name} (${s.section})</td><td>${s.email}</td><td>${s.guardian_name || '-'}</td>
                                    <td>
                                        <button class="btn-sm btn-print" onclick='editUser(${JSON.stringify(s)}, "students")'>Edit</button>
                                        ${currentUser.role === 'admin' ? `<button class="btn-sm btn-danger" onclick="deleteUser(${s.id}, 'students')">Delete</button>` : ''}
                                    </td>
                                </tr>
                            `).join('') : '<tr><td colspan="6" style="text-align:center;">No students found.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('stFilterClass').addEventListener('change', (e) => { window._stFilterClass = e.target.value; renderView('students'); });
        document.getElementById('stFilterSec').addEventListener('change', (e) => { window._stFilterSec = e.target.value; renderView('students'); });

        document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: 'student', name: stName.value, email: stEmail.value, class_name: stClass.value, section: stSection.value, roll_no: stRoll.value, guardian_name: stGuardian.value, phone_or_id: stPhone.value }) });
            alert((await r.json()).message); renderView('students');
        });

        document.getElementById('promoteForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/users/promote`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fromClass: pFromCls.value, fromSection: pFromSec.value, toClass: pToCls.value, toSection: pToSec.value }) });
            alert((await r.json()).message); renderView('students');
        });

        document.getElementById('csvImportBtn')?.addEventListener('click', async () => {
            const lines = csvInput.value.trim().split('\n').filter(Boolean);
            const list = lines.map(l => {
                const [name, email, class_name, section, roll_no, guardian_name, phone_or_id] = l.split(',').map(x => x.trim());
                return { name, email, class_name, section, roll_no, guardian_name, phone_or_id };
            });
            const r = await fetch(`${API_URL}/users/bulk-import`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ students: list }) });
            alert((await r.json()).message); renderView('students');
        });
    }

    // 3. TEACHERS (CRUD + Edit)
    else if (view === 'teachers') {
        const teachers = await (await fetch(`${API_URL}/users?role=teacher`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Create Teacher Account</h2></div>
                <form id="addTeacherForm">
                    <div class="form-grid">
                        <div class="form-control"><label>Teacher Name</label><input id="tcName" required></div>
                        <div class="form-control"><label>Email</label><input type="email" id="tcEmail" required></div>
                        <div class="form-control"><label>Assigned Subject</label><input id="tcSubject" required></div>
                        <div class="form-control"><label>Phone / ID</label><input id="tcPhone" required></div>
                    </div>
                    <button type="submit" class="btn-primary">+ Create Teacher</button>
                </form>
            </div>
            <div class="module-card">
                <div class="module-header"><h2>Teachers List</h2></div>
                <table class="data-table">
                    <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Phone</th><th>Action</th></tr></thead>
                    <tbody>${teachers.map(t => `<tr><td><b>${t.name}</b></td><td>${t.email}</td><td>${t.assigned_subject || '-'}</td><td>${t.phone_or_id || '-'}</td><td><button class="btn-sm btn-print" onclick='editUser(${JSON.stringify(t)}, "teachers")'>Edit</button> <button class="btn-sm btn-danger" onclick="deleteUser(${t.id}, 'teachers')">Delete</button></td></tr>`).join('')}</tbody>
                </table>
            </div>
        `;
        document.getElementById('addTeacherForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: 'teacher', name: tcName.value, email: tcEmail.value, assigned_subject: tcSubject.value, phone_or_id: tcPhone.value }) });
            alert((await r.json()).message); renderView('teachers');
        });
    }

    // 4. CLASSES, SUBJECTS & ROUTINE
    else if (view === 'classes') {
        const clsUrl = currentUser.role === 'teacher' ? `${API_URL}/classes?teacher_name=${encodeURIComponent(currentUser.name)}` : `${API_URL}/classes`;
        const subUrl = currentUser.role === 'teacher' ? `${API_URL}/subjects?teacher_name=${encodeURIComponent(currentUser.name)}` : `${API_URL}/subjects`;
        const [classes, subjects, routines] = await Promise.all([
            (await fetch(clsUrl)).json(), (await fetch(subUrl)).json(), (await fetch(`${API_URL}/routines`)).json()
        ]);
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Classes & Sections</h2></div>
                ${currentUser.role === 'admin' ? `
                <form id="addClassForm" class="form-grid">
                    <div class="form-control"><label>Class Name</label><input id="clsName" placeholder="e.g. Class 6" required></div>
                    <div class="form-control"><label>Section</label><input id="clsSec" placeholder="e.g. A" required></div>
                    <div class="form-control"><label>Class Teacher</label><input id="clsTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Add Class</button></div>
                </form>` : ''}
                <table class="data-table"><thead><tr><th>Class</th><th>Section</th><th>Class Teacher</th></tr></thead>
                <tbody>${classes.map(c => `<tr><td><b>${c.class_name}</b></td><td>${c.section}</td><td>${c.class_teacher}</td></tr>`).join('')}</tbody></table>
            </div>
            <div class="module-card">
                <div class="module-header"><h2>Subjects & Full Marks</h2></div>
                ${currentUser.role === 'admin' ? `
                <form id="addSubjectForm" class="form-grid">
                    <div class="form-control"><label>Subject Name</label><input id="subName" required></div>
                    <div class="form-control"><label>Class</label><input id="subClass" required></div>
                    <div class="form-control"><label>Teacher Name</label><input id="subTeacher" required></div>
                    <div class="form-control"><label>Full Marks</label><input type="number" id="subMarks" value="100" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Assign Subject</button></div>
                </form>` : ''}
                <table class="data-table"><thead><tr><th>Subject</th><th>Class</th><th>Teacher</th><th>Full Marks</th></tr></thead>
                <tbody>${subjects.map(s => `<tr><td><b>${s.subject_name}</b></td><td>${s.class_name}</td><td>${s.teacher_name}</td><td>${s.full_marks || 100}</td></tr>`).join('')}</tbody></table>
            </div>
            <div class="module-card">
                <div class="module-header"><h2>Class Routine</h2></div>
                ${currentUser.role === 'admin' ? `
                <form id="addRoutineForm" class="form-grid">
                    <div class="form-control"><label>Class</label><input id="rtClass" required></div>
                    <div class="form-control"><label>Section</label><input id="rtSec" required></div>
                    <div class="form-control"><label>Day</label><input id="rtDay" required></div>
                    <div class="form-control"><label>Time Slot</label><input id="rtTime" required></div>
                    <div class="form-control"><label>Subject</label><input id="rtSub" required></div>
                    <div class="form-control"><label>Teacher</label><input id="rtTeacher" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">+ Add Routine</button></div>
                </form>` : ''}
                <table class="data-table"><thead><tr><th>Day</th><th>Time</th><th>Class & Sec</th><th>Subject</th><th>Teacher</th></tr></thead>
                <tbody>${routines.map(r => `<tr><td><b>${r.day_name}</b></td><td>${r.time_slot}</td><td>${r.class_name} (${r.section})</td><td>${r.subject_name}</td><td>${r.teacher_name}</td></tr>`).join('')}</tbody></table>
            </div>
        `;
        document.getElementById('addClassForm')?.addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/classes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ class_name: clsName.value, section: clsSec.value, class_teacher: clsTeacher.value }) }); renderView('classes'); });
        document.getElementById('addSubjectForm')?.addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/subjects`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject_name: subName.value, class_name: subClass.value, teacher_name: subTeacher.value, full_marks: subMarks.value }) }); renderView('classes'); });
        document.getElementById('addRoutineForm')?.addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/routines`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ class_name: rtClass.value, section: rtSec.value, day_name: rtDay.value, time_slot: rtTime.value, subject_name: rtSub.value, teacher_name: rtTeacher.value }) }); renderView('classes'); });
    }

    // 5. EXAMS
    else if (view === 'exams') {
        const exams = await (await fetch(`${API_URL}/exams`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Schedule Examination (With Full/Pass Marks)</h2></div>
                <form id="addExamForm" class="form-grid">
                    <div class="form-control"><label>Exam Title</label><input id="exName" required></div>
                    <div class="form-control"><label>Class</label><input id="exClass" required></div>
                    <div class="form-control"><label>Date</label><input type="date" id="exDate" required></div>
                    <div class="form-control"><label>Full Marks</label><input type="number" id="exFull" value="100" required></div>
                    <div class="form-control"><label>Pass Marks</label><input type="number" id="exPass" value="33" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Create Exam</button></div>
                </form>
                <table class="data-table"><thead><tr><th>Exam</th><th>Class</th><th>Date</th><th>Full Marks</th><th>Pass Marks</th></tr></thead>
                <tbody>${exams.map(ex => `<tr><td><b>${ex.exam_name}</b></td><td>${ex.class_name}</td><td>${ex.exam_date}</td><td>${ex.full_marks}</td><td>${ex.pass_marks}</td></tr>`).join('')}</tbody></table>
            </div>
        `;
        document.getElementById('addExamForm').addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/exams`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exam_name: exName.value, class_name: exClass.value, exam_date: exDate.value, full_marks: exFull.value, pass_marks: exPass.value }) }); renderView('exams'); });
    }

    // 6. RESULTS (Official Marksheet Header + Edit Marks + Bulk Submit)
    else if (view === 'results') {
        const [exams, classes, subjects] = await Promise.all([
            (await fetch(`${API_URL}/exams`)).json(), (await fetch(`${API_URL}/classes`)).json(), (await fetch(`${API_URL}/subjects`)).json()
        ]);

        if (currentUser.role === 'student') {
            const selectedExam = window._selectedStudentExam || (exams[0]?.exam_name || '');
            const results = selectedExam ? await (await fetch(`${API_URL}/results?role=student&student_id=${currentUser.id}&exam_name=${encodeURIComponent(selectedExam)}`)).json() : [];
            const totalMarks = results.reduce((s, r) => s + Number(r.marks), 0);
            const hasFailed = results.some(r => r.grade === 'F');
            const avgGPA = results.length ? (hasFailed ? '0.00' : (results.reduce((s, r) => s + Number(r.gpa), 0) / results.length).toFixed(2)) : '0.00';

            workspace.innerHTML = `
                <div class="module-card">
                    <div style="text-align:center; margin-bottom:18px; border-bottom:2px solid #5c3ec2; padding-bottom:12px;">
                        <h2 style="color:#5c3ec2;">${settings.school_name || 'EduManage High School'}</h2>
                        <p style="font-size:13px; color:#555;">${settings.school_address || ''} • Official Academic Transcript (${selectedExam})</p>
                        <p style="font-size:13px; margin-top:4px;"><b>Student:</b> ${currentUser.name} | <b>Class:</b> ${currentUser.class_name} (${currentUser.section}) | <b>Roll:</b> ${currentUser.roll_no}</p>
                    </div>
                    <div class="module-header">
                        <select id="studentExamSelect" style="padding:8px 12px; border:1px solid #e6e0f0; border-radius:8px;">
                            ${exams.map(ex => `<option value="${ex.exam_name}" ${ex.exam_name === selectedExam ? 'selected' : ''}>${ex.exam_name}</option>`).join('')}
                        </select>
                        <button class="btn-sm btn-print" onclick="window.print()">🖨 Print Official Marksheet</button>
                    </div>
                    <div class="stats-grid" style="margin-bottom:16px;">
                        <div class="stat-card"><div><h3>${totalMarks}</h3><p>Total Marks</p></div></div>
                        <div class="stat-card"><div><h3>${avgGPA}</h3><p>Final GPA</p></div></div>
                        <div class="stat-card"><div><h3>${hasFailed ? 'FAIL' : (results.length ? 'PASS' : '-')}</h3><p>Result Status</p></div></div>
                    </div>
                    <table class="data-table"><thead><tr><th>Subject</th><th>Marks / Full</th><th>Grade</th><th>GPA</th><th>Status</th></tr></thead>
                    <tbody>${results.map(r => `<tr><td><b>${r.subject_name}</b></td><td>${r.marks} / ${r.full_marks || 100}</td><td>${r.grade}</td><td>${r.gpa}</td><td>${r.grade === 'F' ? 'Fail' : 'Pass'}</td></tr>`).join('')}</tbody></table>
                    <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
                        <div>____________________<br>Class Teacher</div><div>____________________<br>Headmaster Signature</div>
                    </div>
                </div>
            `;
            document.getElementById('studentExamSelect')?.addEventListener('change', (e) => { window._selectedStudentExam = e.target.value; renderView('results'); });
            return;
        }

        if (currentUser.role === 'teacher') {
            const uniqueClasses = [...new Set(classes.map(c => c.class_name))];
            const uniqueSections = [...new Set(classes.map(c => c.section))];
            const selClass = window._tClass || uniqueClasses[0] || '';
            const selSec = window._tSec || uniqueSections[0] || '';
            const selExam = window._tExam || (exams[0]?.exam_name || '');
            const selSub = window._tSub || (currentUser.assigned_subject || subjects[0]?.subject_name || '');
            const selFull = window._tFull || 100;

            const [classStudents, submittedResults] = (selClass && selSec) ? await Promise.all([
                (await fetch(`${API_URL}/users?role=student&class_name=${encodeURIComponent(selClass)}&section=${encodeURIComponent(selSec)}`)).json(),
                (await fetch(`${API_URL}/results?class_name=${encodeURIComponent(selClass)}&section=${encodeURIComponent(selSec)}&exam_name=${encodeURIComponent(selExam)}&subject_name=${encodeURIComponent(selSub)}`)).json()
            ]) : [[], []];

            workspace.innerHTML = `
                <div class="module-card">
                    <div class="module-header"><h2>Enter Marks (Multi-Class Workflow)</h2></div>
                    <div class="form-grid">
                        <div class="form-control"><label>Class</label><select id="wfClass">${uniqueClasses.map(cn => `<option value="${cn}" ${cn === selClass ? 'selected' : ''}>${cn}</option>`).join('')}</select></div>
                        <div class="form-control"><label>Section</label><select id="wfSec">${uniqueSections.map(sc => `<option value="${sc}" ${sc === selSec ? 'selected' : ''}>${sc}</option>`).join('')}</select></div>
                        <div class="form-control"><label>Exam</label><select id="wfExam">${exams.map(ex => `<option value="${ex.exam_name}" ${ex.exam_name === selExam ? 'selected' : ''}>${ex.exam_name}</option>`).join('')}</select></div>
                        <div class="form-control"><label>Subject</label><input id="wfSub" value="${selSub}" required></div>
                        <div class="form-control"><label>Full Marks</label><input type="number" id="wfFull" value="${selFull}" required></div>
                    </div>
                    <button class="btn-primary" id="loadSheetBtn" style="margin-bottom:14px;">Load Students</button>
                    <form id="bulkMarksForm">
                        <table class="data-table" style="margin-bottom:12px;">
                            <thead><tr><th>Roll</th><th>Student</th><th>Enter Marks (Out of ${selFull})</th></tr></thead>
                            <tbody>${classStudents.map(s => `<tr><td><b>${s.roll_no}</b></td><td>${s.name}</td><td><input type="number" class="bulk-mark-input" data-st='${JSON.stringify(s)}' min="0" max="${selFull}" required style="width:120px; padding:6px;"></td></tr>`).join('')}</tbody>
                        </table>
                        ${classStudents.length ? `<button type="submit" class="btn-primary">Submit Marks for Approval</button>` : ''}
                    </form>
                </div>
                <div class="module-card">
                    <div class="module-header"><h2>Submitted Marks (Edit Supported)</h2></div>
                    <table class="data-table">
                        <thead><tr><th>Roll</th><th>Student</th><th>Marks</th><th>Grade</th><th>Status</th><th>Action</th></tr></thead>
                        <tbody>${submittedResults.map(r => `<tr><td>${r.roll_no}</td><td><b>${r.student_name}</b></td><td>${r.marks}/${r.full_marks}</td><td>${r.grade}</td><td>${r.status}</td><td><button class="btn-sm btn-print" onclick="editMark(${r.id}, ${r.full_marks})">Edit</button></td></tr>`).join('')}</tbody>
                    </table>
                </div>
            `;
            document.getElementById('loadSheetBtn').addEventListener('click', () => {
                window._tClass = wfClass.value; window._tSec = wfSec.value; window._tExam = wfExam.value; window._tSub = wfSub.value; window._tFull = wfFull.value; renderView('results');
            });
            document.getElementById('bulkMarksForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const entries = Array.from(document.querySelectorAll('.bulk-mark-input')).map(inp => {
                    const st = JSON.parse(inp.dataset.st);
                    return { student_id: st.id, student_name: st.name, roll_no: st.roll_no, class_name: st.class_name, section: st.section, exam_name: selExam, subject_name: selSub, marks: inp.value, full_marks: selFull };
                });
                const r = await fetch(`${API_URL}/results/bulk`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries }) });
                alert((await r.json()).message); renderView('results');
            });
            return;
        }

        const results = await (await fetch(`${API_URL}/results`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Result Approval & Edit</h2><button class="btn-sm btn-approve" onclick="approveAllResults()">✓ Approve All Pending</button></div>
                <table class="data-table">
                    <thead><tr><th>Roll</th><th>Student</th><th>Exam</th><th>Subject</th><th>Marks</th><th>Grade</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>${results.map(r => `<tr><td>${r.roll_no}</td><td><b>${r.student_name}</b></td><td>${r.exam_name}</td><td>${r.subject_name}</td><td>${r.marks}/${r.full_marks}</td><td>${r.grade}</td><td>${r.status}</td><td><button class="btn-sm btn-print" onclick="editMark(${r.id}, ${r.full_marks})">Edit</button> ${r.status === 'Pending' ? `<button class="btn-sm btn-approve" onclick="approveResult(${r.id})">Approve</button>` : '✓'}</td></tr>`).join('')}</tbody>
                </table>
            </div>
        `;
    }

    // 7. ATTENDANCE (With Percentage Summary for Students)
    else if (view === 'attendance') {
        if (currentUser.role === 'student') {
            const logs = await (await fetch(`${API_URL}/attendance?student_id=${currentUser.id}`)).json();
            const present = logs.filter(l => l.status === 'Present').length;
            const absent = logs.filter(l => l.status === 'Absent').length;
            const pct = logs.length ? ((present / logs.length) * 100).toFixed(1) : '0.0';
            workspace.innerHTML = `
                <div class="stats-grid" style="margin-bottom:16px;">
                    <div class="stat-card"><div><h3>${present}</h3><p>Total Present</p></div></div>
                    <div class="stat-card"><div><h3>${absent}</h3><p>Total Absent</p></div></div>
                    <div class="stat-card"><div><h3>${pct}%</h3><p>Attendance Rate</p></div></div>
                </div>
                <div class="module-card">
                    <div class="module-header"><h2>Attendance History</h2></div>
                    <table class="data-table"><thead><tr><th>Date</th><th>Class</th><th>Status</th></tr></thead>
                    <tbody>${logs.map(l => `<tr><td>${l.att_date}</td><td>${l.class_name} (${l.section})</td><td>${l.status}</td></tr>`).join('')}</tbody></table>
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
        const students = (attCls && attSec) ? await (await fetch(`${API_URL}/users?role=student&class_name=${encodeURIComponent(attCls)}&section=${encodeURIComponent(attSec)}`)).json() : [];

        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Take Daily Attendance</h2></div>
                <div class="form-grid">
                    <div class="form-control"><label>Class</label><select id="attClassSel">${uniqueClasses.map(c => `<option value="${c}" ${c === attCls ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
                    <div class="form-control"><label>Section</label><select id="attSecSel">${uniqueSections.map(s => `<option value="${s}" ${s === attSec ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
                    <div class="form-control"><label>Date</label><input type="date" id="attDate" value="${attDateVal}"></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="button" class="btn-primary" id="loadAttBtn">Load Students</button></div>
                </div>
                <form id="attendanceForm">
                    <table class="data-table" style="margin-bottom:12px;">
                        <thead><tr><th>Roll</th><th>Student</th><th>Status</th></tr></thead>
                        <tbody>${students.map(s => `<tr><td>${s.roll_no}</td><td>${s.name}</td><td><select class="att-select" data-st='${JSON.stringify(s)}'><option value="Present">Present</option><option value="Absent">Absent</option><option value="Late">Late</option></select></td></tr>`).join('')}</tbody>
                    </table>
                    ${students.length ? `<button type="submit" class="btn-primary">Submit Attendance</button>` : ''}
                </form>
            </div>
        `;
        document.getElementById('loadAttBtn').addEventListener('click', () => { window._attClass = attClassSel.value; window._attSec = attSecSel.value; window._attDate = attDate.value; renderView('attendance'); });
        document.getElementById('attendanceForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const records = Array.from(document.querySelectorAll('.att-select')).map(sel => {
                const st = JSON.parse(sel.dataset.st);
                return { student_id: st.id, student_name: st.name, class_name: st.class_name, section: st.section, att_date: attDate.value, status: sel.value };
            });
            alert((await (await fetch(`${API_URL}/attendance`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records }) })).json()).message);
        });
    }

    // 8. LEAVE APPLICATIONS
    else if (view === 'leaves') {
        const leaves = await (await fetch(`${API_URL}/leaves?role=${currentUser.role}&student_id=${currentUser.id}`)).json();
        workspace.innerHTML = `
            ${currentUser.role === 'student' ? `
            <div class="module-card">
                <div class="module-header"><h2>Submit Leave Application</h2></div>
                <form id="leaveForm" class="form-grid">
                    <div class="form-control"><label>Leave Date</label><input type="date" id="lvDate" required></div>
                    <div class="form-control"><label>Reason</label><input id="lvReason" placeholder="Fever / Family issue" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Submit Request</button></div>
                </form>
            </div>` : ''}
            <div class="module-card">
                <div class="module-header"><h2>Leave Requests</h2></div>
                <table class="data-table">
                    <thead><tr><th>Student</th><th>Class</th><th>Date</th><th>Reason</th><th>Status</th>${currentUser.role !== 'student' ? '<th>Action</th>' : ''}</tr></thead>
                    <tbody>${leaves.map(l => `<tr><td><b>${l.student_name}</b></td><td>${l.class_name}</td><td>${l.leave_date}</td><td>${l.reason}</td><td><span class="badge ${l.status === 'Approved' ? 'badge-success' : l.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}">${l.status}</span></td>${currentUser.role !== 'student' ? `<td><button class="btn-sm btn-approve" onclick="updateLeave(${l.id}, 'Approved')">Approve</button> <button class="btn-sm btn-danger" onclick="updateLeave(${l.id}, 'Rejected')">Reject</button></td>` : ''}</tr>`).join('')}</tbody>
                </table>
            </div>
        `;
        document.getElementById('leaveForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            alert((await (await fetch(`${API_URL}/leaves`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: currentUser.id, student_name: currentUser.name, class_name: currentUser.class_name, leave_date: lvDate.value, reason: lvReason.value }) })).json()).message);
            renderView('leaves');
        });
    }

    // 9. FEES & RECEIPTS
    else if (view === 'fees') {
        const [fees, students] = await Promise.all([
            (await fetch(`${API_URL}/fees?role=${currentUser.role}&student_id=${currentUser.id}`)).json(),
            (await fetch(`${API_URL}/users?role=student`)).json()
        ]);
        workspace.innerHTML = `
            ${currentUser.role === 'admin' ? `
            <div class="module-card">
                <div class="module-header"><h2>Create Fee Invoice</h2></div>
                <form id="addFeeForm" class="form-grid">
                    <div class="form-control"><label>Student</label><select id="feeStudent">${students.map(s => `<option value='${JSON.stringify(s)}'>${s.name} (${s.class_name})</option>`).join('')}</select></div>
                    <div class="form-control"><label>Title</label><input id="feeTitle" placeholder="Tuition Fee" required></div>
                    <div class="form-control"><label>Amount (৳)</label><input type="number" id="feeAmount" required></div>
                    <div class="form-control"><label>Status</label><select id="feeStatus"><option value="Unpaid">Unpaid</option><option value="Paid">Paid</option></select></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Save Invoice</button></div>
                </form>
            </div>` : ''}
            <div class="module-card">
                <div class="module-header"><h2>Fees & Official Receipts</h2><button class="btn-sm btn-print" onclick="window.print()">🖨 Print Receipt</button></div>
                <table class="data-table">
                    <thead><tr><th>Student</th><th>Class</th><th>Title</th><th>Amount</th><th>Status</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                    <tbody>${fees.map(f => `<tr><td><b>${f.student_name}</b></td><td>${f.class_name}</td><td>${f.title}</td><td>৳ ${f.amount}</td><td>${f.status}</td>${currentUser.role === 'admin' ? `<td>${f.status === 'Unpaid' ? `<button class="btn-sm btn-approve" onclick="markFeePaid(${f.id})">Mark Paid</button>` : '✓ Paid'}</td>` : ''}</tr>`).join('')}</tbody>
                </table>
            </div>
        `;
        document.getElementById('addFeeForm')?.addEventListener('submit', async (e) => {
            e.preventDefault(); const st = JSON.parse(feeStudent.value);
            await fetch(`${API_URL}/fees`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: st.id, student_name: st.name, class_name: st.class_name, title: feeTitle.value, amount: feeAmount.value, status: feeStatus.value }) });
            renderView('fees');
        });
    }

    // 10. PERFORMANCE / NOTICES / ASSIGNMENTS
    else if (view === 'performance') {
        const results = await (await fetch(`${API_URL}/results`)).json();
        const map = {};
        results.forEach(r => {
            if (!map[r.student_id]) map[r.student_id] = { name: r.student_name, roll: r.roll_no, cls: r.class_name, total: 0, count: 0, gpaSum: 0 };
            map[r.student_id].total += Number(r.marks); map[r.student_id].gpaSum += Number(r.gpa); map[r.student_id].count += 1;
        });
        const ranked = Object.values(map).sort((a, b) => b.total - a.total);
        workspace.innerHTML = `<div class="module-card"><div class="module-header"><h2>Merit Ranking</h2></div><table class="data-table"><thead><tr><th>Pos</th><th>Roll</th><th>Student</th><th>Total</th><th>Avg GPA</th></tr></thead><tbody>${ranked.map((s, i) => `<tr><td><b>#${i + 1}</b></td><td>${s.roll}</td><td><b>${s.name}</b></td><td>${s.total}</td><td>${(s.gpaSum / s.count).toFixed(2)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    else if (view === 'notices' || view === 'assignments') {
        const typeLabel = view === 'notices' ? 'Notice' : 'Assignment';
        const items = (await (await fetch(`${API_URL}/notices`)).json()).filter(n => n.type === typeLabel);
        workspace.innerHTML = `
            ${currentUser.role !== 'student' ? `<div class="module-card"><div class="module-header"><h2>Post ${typeLabel}</h2></div><form id="postForm"><div class="form-grid"><div class="form-control"><label>Title</label><input id="nTitle" required></div><div class="form-control"><label>Target Class</label><input id="nClass" placeholder="All or Class 6" required></div></div><div class="form-control" style="margin-bottom:10px;"><label>Details</label><textarea id="nDesc" rows="3" required></textarea></div><button type="submit" class="btn-primary">Publish</button></form></div>` : ''}
            <div class="module-card"><div class="module-header"><h2>${typeLabel} Board</h2></div>${items.map(n => `<div style="padding:12px; border:1px solid #e6e0f0; border-radius:10px; margin-bottom:10px;"><strong>${n.title}</strong> (${n.target_class})<p>${n.description}</p><small>By: ${n.posted_by}</small></div>`).join('')}</div>
        `;
        document.getElementById('postForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: nTitle.value, type: typeLabel, target_class: nClass.value, description: nDesc.value, posted_by: currentUser.name }) });
            renderView(view);
        });
    }

    // 11. REPORTS, SETTINGS & DATABASE BACKUP
    else if (view === 'reports') {
        const stats = await (await fetch(`${API_URL}/stats`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>System Summary & Backup</h2><a href="${API_URL}/backup" class="btn-sm btn-approve" style="text-decoration:none;">⬇ Download Database Backup</a></div>
                <div class="stats-grid">
                    <div class="stat-card"><div><h3>৳ ${stats.paidFees}</h3><p>Fees Collected</p></div></div>
                    <div class="stat-card"><div><h3>৳ ${stats.unpaidFees}</h3><p>Unpaid Fees</p></div></div>
                    <div class="stat-card"><div><h3>${stats.students}</h3><p>Students</p></div></div>
                    <div class="stat-card"><div><h3>${stats.teachers}</h3><p>Teachers</p></div></div>
                </div>
            </div>
            <div class="module-card">
                <div class="module-header"><h2>School Settings</h2></div>
                <form id="settingsForm" class="form-grid">
                    <div class="form-control"><label>School Name</label><input id="setSchoolName" value="${settings.school_name || ''}" required></div>
                    <div class="form-control"><label>Academic Year</label><input id="setYear" value="${settings.academic_year || ''}" required></div>
                    <div class="form-control"><label>Address</label><input id="setAddress" value="${settings.school_address || ''}" required></div>
                    <div class="form-control"><label>Phone</label><input id="setPhone" value="${settings.school_phone || ''}" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Save Settings</button></div>
                </form>
            </div>
        `;
        document.getElementById('settingsForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            alert((await (await fetch(`${API_URL}/settings`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ school_name: setSchoolName.value, academic_year: setYear.value, school_address: setAddress.value, school_phone: setPhone.value }) })).json()).message);
        });
    }
}

// Helper Actions
async function deleteUser(id, view) {
    if (!confirm('Are you sure?')) return;
    await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' }); renderView(view);
}
async function editUser(u, view) {
    const name = prompt('Edit Name:', u.name);
    if (!name) return;
    const phone = prompt('Edit Phone:', u.phone_or_id || '');
    const cls = view === 'students' ? prompt('Edit Class:', u.class_name || '') : u.class_name;
    const sec = view === 'students' ? prompt('Edit Section:', u.section || '') : u.section;
    await fetch(`${API_URL}/users/${u.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...u, name, phone_or_id: phone, class_name: cls, section: sec })
    });
    renderView(view);
}
async function editMark(id, fullMarks) {
    const marks = prompt(`Enter updated marks (Out of ${fullMarks}):`);
    if (marks === null || marks === '') return;
    await fetch(`${API_URL}/results/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ marks, full_marks: fullMarks }) });
    renderView('results');
}
async function approveResult(id) { await fetch(`${API_URL}/results/${id}/approve`, { method: 'PUT' }); renderView('results'); }
async function approveAllResults() { await fetch(`${API_URL}/results/approve-all`, { method: 'PUT' }); renderView('results'); }
async function markFeePaid(id) { await fetch(`${API_URL}/fees/${id}/pay`, { method: 'PUT' }); renderView('fees'); }
async function updateLeave(id, status) { await fetch(`${API_URL}/leaves/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); renderView('leaves'); }

// Auto-login if session exists
if (currentUser) initDashboard();