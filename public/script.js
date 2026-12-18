// ==========================================
// EDUMANAGE - FINAL FULL CRUD, CLASSROOM & PRO FEATURES EDITION
// ==========================================

const API_URL = 'http://localhost:3000/api';
let currentUser = JSON.parse(localStorage.getItem('edumanage_user') || 'null');
let activeClassroom = null;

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

// ================= AUTH =================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: loginRole.value, email: loginEmail.value, password: loginPassword.value })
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
            body: JSON.stringify({ role: setupRole.value, email: setupEmail.value, newPassword: setupNewPassword.value })
        });
        const data = await res.json();
        alert(data.message);
        if (res.ok) loginTab.click();
    } catch { alert('Server error!'); }
});

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    currentUser = null; activeClassroom = null;
    localStorage.removeItem('edumanage_user');
    appShell.classList.add('hidden'); authView.classList.remove('hidden');
});

// ================= ROLE MENUS =================

const roleMenus = {
    admin: [
        { section: 'MAIN MENU', id: 'dashboard', icon: '▦', label: 'Dashboard' },
        { id: 'classrooms', icon: '⊞', label: 'Classrooms (Tabs)' },
        { id: 'students', icon: '♙', label: 'Student Management' },
        { id: 'teachers', icon: '♧', label: 'Teacher Management' },
        { id: 'classes', icon: '▤', label: 'Setup Classes & Routine' },
        { section: 'ACADEMIC', id: 'exams', icon: '✎', label: 'Exam Management' },
        { id: 'results', icon: '▧', label: 'Result Approval' },
        { id: 'leaves', icon: '✉', label: 'Leave Requests' },
        { section: 'MANAGEMENT', id: 'fees', icon: '৳', label: 'Fees & Receipts' },
        { id: 'notices', icon: '▤', label: 'School Notices' },
        { id: 'reports', icon: '▥', label: 'Reports & Settings' }
    ],
    teacher: [
        { section: 'TEACHER PORTAL', id: 'dashboard', icon: '▦', label: 'Dashboard' },
        { id: 'classrooms', icon: '⊞', label: 'My Classrooms' },
        { id: 'students', icon: '♙', label: 'All Students' },
        { id: 'leaves', icon: '✉', label: 'Leave Requests' },
        { id: 'notices', icon: '▤', label: 'Notices' },
        { id: 'performance', icon: '▥', label: 'Merit Ranking' }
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

async function getSettings() { return await (await fetch(`${API_URL}/settings`)).json(); }

function openClassroom(clsName, section, subject) {
    activeClassroom = { class_name: clsName, section, subject_name: subject || 'General' };
    window._crTab = 'students';
    renderView('classroom_detail');
}

// ================= VIEW ROUTER =================

async function renderView(view) {
    const settings = await getSettings();
    const todayStr = new Intl.DateTimeFormat('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    }).format(new Date()).toUpperCase();

    // 1. DASHBOARD
    if (view === 'dashboard') {
        const stats = await (await fetch(`${API_URL}/stats`)).json();
        if (currentUser.role === 'student') {
            const logs = await (await fetch(`${API_URL}/attendance?student_id=${currentUser.id}`)).json();
            const present = logs.filter(l => l.status === 'Present').length;
            const pct = logs.length ? ((present / logs.length) * 100).toFixed(1) : '0.0';
            workspace.innerHTML = `
                <section class="welcome-dashboard">
                    <div class="welcome-content">
                        <div class="welcome-date"><span class="date-dot"></span><span>${todayStr} • ${settings.school_name || 'EduManage'}</span></div>
                        <h1>Welcome back, <span>${currentUser.name.split(' ')[0]}!</span></h1>
                        <p class="welcome-description">Class: <b>${currentUser.class_name || '-'}</b> | Section: <b>${currentUser.section || '-'}</b> | Roll: <b>${currentUser.roll_no || '-'}</b> | Attendance: <b>${pct}%</b></p>
                        <div style="display:flex; gap:10px; flex-wrap:wrap;">
                            <button class="welcome-button" onclick="window.print()"><span>🖨 Print ID Card</span></button>
                            <button class="welcome-button" onclick="printAdmitCard()"><span>📄 Print Admit Card</span></button>
                        </div>
                    </div>
                    <div class="welcome-illustration"><div class="illustration-circle"></div><div class="illustration-cap">🎓</div></div>
                </section>
                <div class="module-card">
                    <div class="module-header"><h2>Official Student ID Card</h2></div>
                    <div style="border:2px solid #5c3ec2; border-radius:12px; padding:20px; max-width:440px; background:#faf9fc;">
                        <h3 style="color:#5c3ec2;">${settings.school_name || 'EduManage High School'}</h3>
                        <small style="color:#666;">${settings.school_address || ''}</small>
                        <hr style="margin:12px 0; border:none; border-top:1px solid #e6e0f0;">
                        <p><b>Name:</b> ${currentUser.name}</p>
                        <p><b>Class & Section:</b> ${currentUser.class_name || '-'} (${currentUser.section || '-'})</p>
                        <p><b>Roll No:</b> ${currentUser.roll_no || '-'}</p>
                        <p><b>Guardian:</b> ${currentUser.guardian_name || '-'}</p>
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
                    <p class="welcome-description">Every module supports <b>Add, Edit & Delete</b>. Open <b>Classrooms</b> to manage each class-section separately.</p>
                    <button class="welcome-button" onclick="renderView('classrooms')"><span>Open Classrooms →</span></button>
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

    // 2. CLASSROOMS GRID
    else if (view === 'classrooms') {
        const [classes, subjects] = await Promise.all([
            (await fetch(`${API_URL}/classes`)).json(),
            (await fetch(`${API_URL}/subjects`)).json()
        ]);
        let cards = [];
        classes.forEach(c => {
            const matchedSubs = subjects.filter(s => s.class_name === c.class_name);
            if (matchedSubs.length) {
                matchedSubs.forEach(s => {
                    if (currentUser.role === 'admin' || s.teacher_name === currentUser.name || c.class_teacher === currentUser.name) {
                        cards.push({ class_name: c.class_name, section: c.section, subject_name: s.subject_name, teacher_name: s.teacher_name });
                    }
                });
            } else if (currentUser.role === 'admin' || c.class_teacher === currentUser.name) {
                cards.push({ class_name: c.class_name, section: c.section, subject_name: 'General', teacher_name: c.class_teacher });
            }
        });
        const colors = ['#5c3ec2', '#0f766e', '#1d4ed8', '#b45309', '#be185d', '#374151'];
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header">
                    <h2>${currentUser.role === 'teacher' ? 'My Classrooms' : 'All Classrooms (Class & Section Tabs)'}</h2>
                    ${currentUser.role === 'admin' ? `<button class="btn-sm btn-approve" onclick="renderView('classes')">+ Setup Class / Subject</button>` : ''}
                </div>
                ${cards.length ? `<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:18px; margin-top:10px;">
                    ${cards.map((card, i) => `
                        <div onclick="openClassroom('${card.class_name}', '${card.section}', '${card.subject_name}')"
                             style="border:1px solid #e6e0f0; border-radius:14px; overflow:hidden; cursor:pointer; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,0.04);">
                            <div style="background:${colors[i % colors.length]}; color:#fff; padding:18px;">
                                <h3 style="margin:0 0 4px 0; font-size:18px;">${card.class_name} — ${card.section}</h3>
                                <p style="margin:0; font-size:13px; opacity:0.9;">Subject: <b>${card.subject_name}</b></p>
                            </div>
                            <div style="padding:14px 18px; font-size:13px; color:#555; display:flex; justify-content:space-between;">
                                <span>👤 ${card.teacher_name || 'Teacher'}</span>
                                <span style="color:#5c3ec2; font-weight:600;">Open →</span>
                            </div>
                        </div>`).join('')}
                </div>` : `<p style="color:#666; padding:20px 0;">No classrooms yet. Add Classes & Subjects in <b>Setup Classes & Routine</b>.</p>`}
            </div>
        `;
    }

    // 3. CLASSROOM DETAIL (Direct Add/Edit/Delete for Students, Attendance, Marks & Notices)
    else if (view === 'classroom_detail' && activeClassroom) {
        const { class_name, section, subject_name } = activeClassroom;
        const tab = window._crTab || 'students';
        const students = await (await fetch(`${API_URL}/users?role=student&class_name=${encodeURIComponent(class_name)}&section=${encodeURIComponent(section)}`)).json();
        const exams = await (await fetch(`${API_URL}/exams`)).json();
        let tabContent = '';

        if (tab === 'students') {
            tabContent = `
                <div style="background:#faf9fc; border:1px solid #e6e0f0; border-radius:12px; padding:16px; margin-bottom:18px;">
                    <h3 style="margin:0 0 12px 0; color:#5c3ec2; font-size:15px;">+ Add Student to ${class_name} (Section ${section})</h3>
                    <form id="crAddStudentForm" autocomplete="off">
                        <div class="form-grid">
                            <div class="form-control"><label>Student Name</label><input id="crStName" required></div>
                            <div class="form-control"><label>Email</label><input type="email" id="crStEmail" required></div>
                            <div class="form-control"><label>Roll No</label><input id="crStRoll" required></div>
                            <div class="form-control"><label>Guardian Name</label><input id="crStGuardian" required></div>
                            <div class="form-control"><label>Phone</label><input id="crStPhone" required></div>
                        </div>
                        <button type="submit" class="btn-primary">+ Add Student</button>
                    </form>
                </div>
                <table class="data-table">
                    <thead><tr><th>Roll</th><th>Name</th><th>Email</th><th>Guardian</th><th>Phone</th><th>Action</th></tr></thead>
                    <tbody>${students.length ? students.map(s => `
                        <tr>
                            <td><b>${s.roll_no}</b></td><td>${s.name}</td><td>${s.email}</td><td>${s.guardian_name || '-'}</td><td>${s.phone_or_id || '-'}</td>
                            <td>
                                <button class="btn-sm btn-print" onclick='editUser(${JSON.stringify(s)}, "classroom_detail")'>Edit</button>
                                <button class="btn-sm btn-danger" onclick="deleteUser(${s.id}, 'classroom_detail')">Delete</button>
                            </td>
                        </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;">No students yet.</td></tr>'}</tbody>
                </table>
            `;
        } else if (tab === 'attendance') {
            const attLogs = await (await fetch(`${API_URL}/attendance?class_name=${encodeURIComponent(class_name)}`)).json();
            tabContent = `
                <form id="crAttForm" style="margin-bottom:20px;">
                    <div style="margin-bottom:12px;"><label><b>Date:</b></label> <input type="date" id="crAttDate" value="${new Date().toISOString().split('T')[0]}" style="padding:6px 10px; border:1px solid #e6e0f0; border-radius:8px;"></div>
                    <table class="data-table" style="margin-bottom:12px;">
                        <thead><tr><th>Roll</th><th>Student</th><th>Status</th></tr></thead>
                        <tbody>${students.map(s => `<tr><td>${s.roll_no}</td><td><b>${s.name}</b></td><td><select class="cr-att-sel" data-st='${JSON.stringify(s)}'><option value="Present">Present</option><option value="Absent">Absent</option><option value="Late">Late</option></select></td></tr>`).join('')}</tbody>
                    </table>
                    ${students.length ? `<button type="submit" class="btn-primary">Save Attendance</button>` : ''}
                </form>
                <table class="data-table">
                    <thead><tr><th>Date</th><th>Student</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>${attLogs.map(l => `<tr><td>${l.att_date}</td><td>${l.student_name}</td><td>${l.status}</td><td><button class="btn-sm btn-danger" onclick="deleteItem('attendance', ${l.id}, 'classroom_detail')">Delete</button></td></tr>`).join('')}</tbody>
                </table>
            `;
        } else if (tab === 'marks') {
            const selExam = exams[0]?.exam_name || '';
            const resLogs = await (await fetch(`${API_URL}/results?class_name=${encodeURIComponent(class_name)}&section=${encodeURIComponent(section)}&subject_name=${encodeURIComponent(subject_name)}`)).json();
            tabContent = `
                <form id="crMarksForm" style="margin-bottom:20px;">
                    <div class="form-grid" style="margin-bottom:12px;">
                        <div class="form-control"><label>Exam</label><select id="crExam">${exams.length ? exams.map(ex => `<option value="${ex.exam_name}">${ex.exam_name}</option>`).join('') : '<option value="">No Exam</option>'}</select></div>
                        <div class="form-control"><label>Subject</label><input id="crSub" value="${subject_name}" required></div>
                        <div class="form-control"><label>Full Marks</label><input type="number" id="crFull" value="100" required></div>
                    </div>
                    <table class="data-table" style="margin-bottom:12px;">
                        <thead><tr><th>Roll</th><th>Student</th><th>Enter Marks</th></tr></thead>
                        <tbody>${students.map(s => `<tr><td>${s.roll_no}</td><td><b>${s.name}</b></td><td><input type="number" class="cr-mark-inp" data-st='${JSON.stringify(s)}' min="0" max="100" required style="width:110px; padding:6px;"></td></tr>`).join('')}</tbody>
                    </table>
                    ${students.length && selExam ? `<button type="submit" class="btn-primary">Submit Marks</button>` : ''}
                </form>
                <table class="data-table">
                    <thead><tr><th>Roll</th><th>Student</th><th>Marks</th><th>Grade</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>${resLogs.map(r => `<tr><td>${r.roll_no}</td><td>${r.student_name}</td><td>${r.marks}/${r.full_marks}</td><td>${r.grade}</td><td>${r.status}</td><td><button class="btn-sm btn-print" onclick="editMark(${r.id}, ${r.full_marks}, 'classroom_detail')">Edit</button> <button class="btn-sm btn-danger" onclick="deleteItem('results', ${r.id}, 'classroom_detail')">Delete</button></td></tr>`).join('')}</tbody>
                </table>
            `;
        } else if (tab === 'notice') {
            const clsNotices = (await (await fetch(`${API_URL}/notices`)).json()).filter(n => n.target_class === `${class_name} (${section})` || n.target_class === class_name || n.target_class === 'All');
            tabContent = `
                <form id="crNoticeForm" style="margin-bottom:18px;">
                    <div class="form-grid">
                        <div class="form-control"><label>Title</label><input id="crNTitle" required></div>
                        <div class="form-control"><label>Type</label><select id="crNType"><option value="Assignment">Assignment</option><option value="Notice">Class Notice</option></select></div>
                    </div>
                    <div class="form-control" style="margin-bottom:10px;"><label>Details</label><textarea id="crNDesc" rows="2" required></textarea></div>
                    <button type="submit" class="btn-primary">Post</button>
                </form>
                ${clsNotices.map(n => `
                    <div style="padding:12px; border:1px solid #e6e0f0; border-radius:10px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:flex-start;">
                        <div><strong>${n.title}</strong> <span class="badge badge-success">${n.type}</span><p style="margin:6px 0;">${n.description}</p><small>By: ${n.posted_by}</small></div>
                        <div style="display:flex; gap:6px;">
                            <button class="btn-sm btn-print" onclick='editNotice(${JSON.stringify(n)}, "classroom_detail")'>Edit</button>
                            <button class="btn-sm btn-danger" onclick="deleteItem('notices', ${n.id}, 'classroom_detail')">Delete</button>
                        </div>
                    </div>`).join('')}
            `;
        }

        workspace.innerHTML = `
            <div class="module-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; padding-bottom:12px; border-bottom:2px solid #5c3ec2;">
                    <div>
                        <button class="btn-sm btn-print" onclick="renderView('classrooms')" style="margin-bottom:6px;">← Back</button>
                        <h2 style="margin:0; color:#5c3ec2;">${class_name} — Section ${section} (${subject_name})</h2>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <button class="btn-sm ${tab === 'students' ? 'btn-approve' : 'btn-print'}" onclick="window._crTab='students'; renderView('classroom_detail')">Students (${students.length})</button>
                        <button class="btn-sm ${tab === 'attendance' ? 'btn-approve' : 'btn-print'}" onclick="window._crTab='attendance'; renderView('classroom_detail')">Attendance</button>
                        <button class="btn-sm ${tab === 'marks' ? 'btn-approve' : 'btn-print'}" onclick="window._crTab='marks'; renderView('classroom_detail')">Marks Entry</button>
                        <button class="btn-sm ${tab === 'notice' ? 'btn-approve' : 'btn-print'}" onclick="window._crTab='notice'; renderView('classroom_detail')">Notice & Homework</button>
                    </div>
                </div>
                ${tabContent}
            </div>
        `;

        document.getElementById('crAddStudentForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const r = await fetch(`${API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: 'student', name: crStName.value.trim(), email: crStEmail.value.trim(), class_name, section, roll_no: crStRoll.value.trim(), guardian_name: crStGuardian.value.trim(), phone_or_id: crStPhone.value.trim() }) });
            alert((await r.json()).message); renderView('classroom_detail');
        });
        document.getElementById('crAttForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const records = Array.from(document.querySelectorAll('.cr-att-sel')).map(sel => {
                const st = JSON.parse(sel.dataset.st);
                return { student_id: st.id, student_name: st.name, class_name, section, att_date: crAttDate.value, status: sel.value };
            });
            alert((await (await fetch(`${API_URL}/attendance`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records }) })).json()).message);
            renderView('classroom_detail');
        });
        document.getElementById('crMarksForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const entries = Array.from(document.querySelectorAll('.cr-mark-inp')).map(inp => {
                const st = JSON.parse(inp.dataset.st);
                return { student_id: st.id, student_name: st.name, roll_no: st.roll_no, class_name, section, exam_name: crExam.value, subject_name: crSub.value, marks: inp.value, full_marks: crFull.value };
            });
            alert((await (await fetch(`${API_URL}/results/bulk`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries }) })).json()).message);
            renderView('classroom_detail');
        });
        document.getElementById('crNoticeForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await fetch(`${API_URL}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: crNTitle.value, type: crNType.value, target_class: `${class_name} (${section})`, description: crNDesc.value, posted_by: currentUser.name }) });
            renderView('classroom_detail');
        });
    }

    // 4. STUDENTS (Global + Bulk CSV + Promote + Edit/Delete)
    else if (view === 'students') {
        const students = await (await fetch(`${API_URL}/users?role=student`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Add New Student</h2></div>
                <form id="addStudentForm" autocomplete="off">
                    <div class="form-grid">
                        <div class="form-control"><label>Student Name</label><input id="stName" required></div>
                        <div class="form-control"><label>Email</label><input type="email" id="stEmail" required></div>
                        <div class="form-control"><label>Class</label><input id="stClass" value="" required></div>
                        <div class="form-control"><label>Section</label><input id="stSection" value="" required></div>
                        <div class="form-control"><label>Roll No</label><input id="stRoll" required></div>
                        <div class="form-control"><label>Guardian Name</label><input id="stGuardian" required></div>
                        <div class="form-control"><label>Phone</label><input id="stPhone" required></div>
                    </div>
                    <button type="submit" class="btn-primary">+ Save Student</button>
                </form>
            </div>
            ${currentUser.role === 'admin' ? `
            <div class="module-card">
                <div class="module-header"><h2>Class Promotion & Bulk CSV Import</h2></div>
                <form id="promoteForm" class="form-grid" style="margin-bottom:14px;">
                    <div class="form-control"><label>From Class</label><input id="pFromCls" required></div>
                    <div class="form-control"><label>From Sec</label><input id="pFromSec" required></div>
                    <div class="form-control"><label>To Class</label><input id="pToCls" required></div>
                    <div class="form-control"><label>To Sec</label><input id="pToSec" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Promote</button></div>
                </form>
                <textarea id="csvInput" rows="2" placeholder="Name,Email,Class,Section,Roll,Guardian,Phone" style="width:100%; padding:8px; border:1px solid #e6e0f0; border-radius:8px;"></textarea>
                <button type="button" class="btn-sm btn-approve" id="csvImportBtn" style="margin-top:8px;">+ Import CSV</button>
            </div>` : ''}
            <div class="module-card">
                <div class="module-header"><h2>All Students (${students.length})</h2></div>
                <table class="data-table">
                    <thead><tr><th>Roll</th><th>Name</th><th>Class & Sec</th><th>Email</th><th>Guardian</th><th>Action</th></tr></thead>
                    <tbody>${students.map(s => `<tr><td><b>${s.roll_no}</b></td><td>${s.name}</td><td>${s.class_name} (${s.section})</td><td>${s.email}</td><td>${s.guardian_name || '-'}</td><td><button class="btn-sm btn-print" onclick='editUser(${JSON.stringify(s)}, "students")'>Edit</button> <button class="btn-sm btn-danger" onclick="deleteUser(${s.id}, 'students')">Delete</button></td></tr>`).join('')}</tbody>
                </table>
            </div>
        `;
        document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            alert((await (await fetch(`${API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: 'student', name: stName.value, email: stEmail.value, class_name: stClass.value.trim(), section: stSection.value.trim(), roll_no: stRoll.value.trim(), guardian_name: stGuardian.value.trim(), phone_or_id: stPhone.value.trim() }) })).json()).message);
            renderView('students');
        });
        document.getElementById('promoteForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            alert((await (await fetch(`${API_URL}/users/promote`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fromClass: pFromCls.value.trim(), fromSection: pFromSec.value.trim(), toClass: pToCls.value.trim(), toSection: pToSec.value.trim() }) })).json()).message);
            renderView('students');
        });
        document.getElementById('csvImportBtn')?.addEventListener('click', async () => {
            const list = csvInput.value.trim().split('\n').filter(Boolean).map(l => {
                const [name, email, class_name, section, roll_no, guardian_name, phone_or_id] = l.split(',').map(x => x.trim());
                return { name, email, class_name, section, roll_no, guardian_name, phone_or_id };
            });
            alert((await (await fetch(`${API_URL}/users/bulk-import`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ students: list }) })).json()).message);
            renderView('students');
        });
    }

    // 5. TEACHERS (Add + Edit + Delete)
    else if (view === 'teachers') {
        const teachers = await (await fetch(`${API_URL}/users?role=teacher`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Create Teacher Account</h2></div>
                <form id="addTeacherForm" autocomplete="off">
                    <div class="form-grid">
                        <div class="form-control"><label>Teacher Name</label><input id="tcName" required></div>
                        <div class="form-control"><label>Email</label><input type="email" id="tcEmail" required></div>
                        <div class="form-control"><label>Primary Subject</label><input id="tcSubject" required></div>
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
            alert((await (await fetch(`${API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: 'teacher', name: tcName.value.trim(), email: tcEmail.value.trim(), assigned_subject: tcSubject.value.trim(), phone_or_id: tcPhone.value.trim() }) })).json()).message);
            renderView('teachers');
        });
    }

    // 6. SETUP CLASSES, SUBJECTS & ROUTINE (Add + Edit + Delete)
    else if (view === 'classes') {
        const [classes, subjects, routines, teachers] = await Promise.all([
            (await fetch(`${API_URL}/classes`)).json(), (await fetch(`${API_URL}/subjects`)).json(),
            (await fetch(`${API_URL}/routines`)).json(), (await fetch(`${API_URL}/users?role=teacher`)).json()
        ]);
        workspace.innerHTML = `
            <datalist id="teacherList">${teachers.map(t => `<option value="${t.name}">`).join('')}</datalist>
            <div class="module-card">
                <div class="module-header"><h2>1. Classes & Sections</h2></div>
                ${currentUser.role === 'admin' ? `<form id="addClassForm" class="form-grid" autocomplete="off"><div class="form-control"><label>Class</label><input id="clsName" required></div><div class="form-control"><label>Section</label><input id="clsSec" required></div><div class="form-control"><label>Class Teacher</label><input id="clsTeacher" list="teacherList" required></div><div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Add Class</button></div></form>` : ''}
                <table class="data-table"><thead><tr><th>Class</th><th>Section</th><th>Class Teacher</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                <tbody>${classes.map(c => `<tr><td><b>${c.class_name}</b></td><td>${c.section}</td><td>${c.class_teacher}</td>${currentUser.role === 'admin' ? `<td><button class="btn-sm btn-print" onclick='editClass(${JSON.stringify(c)})'>Edit</button> <button class="btn-sm btn-danger" onclick="deleteItem('classes', ${c.id}, 'classes')">Delete</button></td>` : ''}</tr>`).join('')}</tbody></table>
            </div>
            <div class="module-card">
                <div class="module-header"><h2>2. Subjects (Multi-Class Assign)</h2></div>
                ${currentUser.role === 'admin' ? `<form id="addSubjectForm" class="form-grid" autocomplete="off"><div class="form-control"><label>Subject</label><input id="subName" required></div><div class="form-control"><label>Class</label><input id="subClass" required></div><div class="form-control"><label>Teacher</label><input id="subTeacher" list="teacherList" required></div><div class="form-control"><label>Full Marks</label><input type="number" id="subMarks" value="100" required></div><div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Assign</button></div></form>` : ''}
                <table class="data-table"><thead><tr><th>Subject</th><th>Class</th><th>Teacher</th><th>Marks</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                <tbody>${subjects.map(s => `<tr><td><b>${s.subject_name}</b></td><td>${s.class_name}</td><td>${s.teacher_name}</td><td>${s.full_marks || 100}</td>${currentUser.role === 'admin' ? `<td><button class="btn-sm btn-print" onclick='editSubject(${JSON.stringify(s)})'>Edit</button> <button class="btn-sm btn-danger" onclick="deleteItem('subjects', ${s.id}, 'classes')">Delete</button></td>` : ''}</tr>`).join('')}</tbody></table>
            </div>
            <div class="module-card">
                <div class="module-header"><h2>3. Class Routine</h2></div>
                ${currentUser.role === 'admin' ? `<form id="addRoutineForm" class="form-grid" autocomplete="off"><div class="form-control"><label>Class</label><input id="rtClass" required></div><div class="form-control"><label>Section</label><input id="rtSec" required></div><div class="form-control"><label>Day</label><input id="rtDay" required></div><div class="form-control"><label>Time</label><input id="rtTime" required></div><div class="form-control"><label>Subject</label><input id="rtSub" required></div><div class="form-control"><label>Teacher</label><input id="rtTeacher" list="teacherList" required></div><div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Add</button></div></form>` : ''}
                <table class="data-table"><thead><tr><th>Day</th><th>Time</th><th>Class & Sec</th><th>Subject</th><th>Teacher</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead>
                <tbody>${routines.map(r => `<tr><td><b>${r.day_name}</b></td><td>${r.time_slot}</td><td>${r.class_name} (${r.section})</td><td>${r.subject_name}</td><td>${r.teacher_name}</td>${currentUser.role === 'admin' ? `<td><button class="btn-sm btn-print" onclick='editRoutine(${JSON.stringify(r)})'>Edit</button> <button class="btn-sm btn-danger" onclick="deleteItem('routines', ${r.id}, 'classes')">Delete</button></td>` : ''}</tr>`).join('')}</tbody></table>
            </div>
        `;
        document.getElementById('addClassForm')?.addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/classes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ class_name: clsName.value.trim(), section: clsSec.value.trim(), class_teacher: clsTeacher.value.trim() }) }); renderView('classes'); });
        document.getElementById('addSubjectForm')?.addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/subjects`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject_name: subName.value.trim(), class_name: subClass.value.trim(), teacher_name: subTeacher.value.trim(), full_marks: subMarks.value }) }); renderView('classes'); });
        document.getElementById('addRoutineForm')?.addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/routines`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ class_name: rtClass.value.trim(), section: rtSec.value.trim(), day_name: rtDay.value.trim(), time_slot: rtTime.value.trim(), subject_name: rtSub.value.trim(), teacher_name: rtTeacher.value.trim() }) }); renderView('classes'); });
    }

    // 7. EXAMS (Add + Edit + Delete)
    else if (view === 'exams') {
        const exams = await (await fetch(`${API_URL}/exams`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Schedule Examination</h2></div>
                <form id="addExamForm" class="form-grid" autocomplete="off">
                    <div class="form-control"><label>Exam Title</label><input id="exName" required></div>
                    <div class="form-control"><label>Class</label><input id="exClass" required></div>
                    <div class="form-control"><label>Date</label><input type="date" id="exDate" required></div>
                    <div class="form-control"><label>Full Marks</label><input type="number" id="exFull" value="100" required></div>
                    <div class="form-control"><label>Pass Marks</label><input type="number" id="exPass" value="33" required></div>
                    <div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Create Exam</button></div>
                </form>
                <table class="data-table"><thead><tr><th>Exam</th><th>Class</th><th>Date</th><th>Full</th><th>Pass</th><th>Action</th></tr></thead>
                <tbody>${exams.map(ex => `<tr><td><b>${ex.exam_name}</b></td><td>${ex.class_name}</td><td>${ex.exam_date}</td><td>${ex.full_marks}</td><td>${ex.pass_marks}</td><td><button class="btn-sm btn-print" onclick='editExam(${JSON.stringify(ex)})'>Edit</button> <button class="btn-sm btn-danger" onclick="deleteItem('exams', ${ex.id}, 'exams')">Delete</button></td></tr>`).join('')}</tbody></table>
            </div>
        `;
        document.getElementById('addExamForm').addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/exams`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exam_name: exName.value.trim(), class_name: exClass.value.trim(), exam_date: exDate.value, full_marks: exFull.value, pass_marks: exPass.value }) }); renderView('exams'); });
    }

    // 8. RESULTS (Student Marksheet & Admin Approval/Edit/Delete)
    else if (view === 'results') {
        const exams = await (await fetch(`${API_URL}/exams`)).json();
        if (currentUser.role === 'student') {
            const selectedExam = window._selectedStudentExam || (exams[0]?.exam_name || '');
            const results = selectedExam ? await (await fetch(`${API_URL}/results?role=student&student_id=${currentUser.id}&exam_name=${encodeURIComponent(selectedExam)}`)).json() : [];
            const totalMarks = results.reduce((s, r) => s + Number(r.marks), 0);
            const hasFailed = results.some(r => r.grade === 'F');
            const avgGPA = results.length ? (hasFailed ? '0.00' : (results.reduce((s, r) => s + Number(r.gpa), 0) / results.length).toFixed(2)) : '0.00';
            workspace.innerHTML = `
                <div class="module-card">
                    <div class="module-header"><h2>Official Marksheet (${selectedExam})</h2><button class="btn-sm btn-print" onclick="window.print()">🖨 Print PDF</button></div>
                    <div class="stats-grid" style="margin-bottom:16px;">
                        <div class="stat-card"><div><h3>${totalMarks}</h3><p>Total Marks</p></div></div>
                        <div class="stat-card"><div><h3>${avgGPA}</h3><p>Final GPA</p></div></div>
                        <div class="stat-card"><div><h3>${hasFailed ? 'FAIL' : (results.length ? 'PASS' : '-')}</h3><p>Status</p></div></div>
                    </div>
                    <table class="data-table"><thead><tr><th>Subject</th><th>Marks / Full</th><th>Grade</th><th>GPA</th></tr></thead>
                    <tbody>${results.map(r => `<tr><td><b>${r.subject_name}</b></td><td>${r.marks} / ${r.full_marks || 100}</td><td>${r.grade}</td><td>${r.gpa}</td></tr>`).join('')}</tbody></table>
                </div>
            `;
            return;
        }
        const results = await (await fetch(`${API_URL}/results`)).json();
        workspace.innerHTML = `
            <div class="module-card">
                <div class="module-header"><h2>Result Approval & Management</h2><button class="btn-sm btn-approve" onclick="approveAllResults()">✓ Approve All Pending</button></div>
                <table class="data-table">
                    <thead><tr><th>Roll</th><th>Student</th><th>Class</th><th>Subject</th><th>Marks</th><th>Grade</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>${results.map(r => `<tr><td>${r.roll_no}</td><td><b>${r.student_name}</b></td><td>${r.class_name} (${r.section})</td><td>${r.subject_name}</td><td>${r.marks}/${r.full_marks}</td><td>${r.grade}</td><td>${r.status}</td><td><button class="btn-sm btn-print" onclick="editMark(${r.id}, ${r.full_marks}, 'results')">Edit</button> <button class="btn-sm btn-danger" onclick="deleteItem('results', ${r.id}, 'results')">Delete</button> ${r.status === 'Pending' ? `<button class="btn-sm btn-approve" onclick="approveResult(${r.id})">Approve</button>` : '✓'}</td></tr>`).join('')}</tbody>
                </table>
            </div>
        `;
    }

    // 9. ATTENDANCE (Student)
    else if (view === 'attendance') {
        const logs = await (await fetch(`${API_URL}/attendance?student_id=${currentUser.id}`)).json();
        const present = logs.filter(l => l.status === 'Present').length;
        const pct = logs.length ? ((present / logs.length) * 100).toFixed(1) : '0.0';
        workspace.innerHTML = `
            <div class="stats-grid" style="margin-bottom:16px;">
                <div class="stat-card"><div><h3>${present}</h3><p>Total Present</p></div></div>
                <div class="stat-card"><div><h3>${pct}%</h3><p>Attendance Rate</p></div></div>
            </div>
            <div class="module-card"><table class="data-table"><thead><tr><th>Date</th><th>Class</th><th>Status</th></tr></thead>
            <tbody>${logs.map(l => `<tr><td>${l.att_date}</td><td>${l.class_name} (${l.section})</td><td>${l.status}</td></tr>`).join('')}</tbody></table></div>
        `;
    }

    // 10. LEAVES / FEES / NOTICES / ASSIGNMENTS / PERFORMANCE / REPORTS
    else if (view === 'leaves') {
        const leaves = await (await fetch(`${API_URL}/leaves?role=${currentUser.role}&student_id=${currentUser.id}`)).json();
        workspace.innerHTML = `
            ${currentUser.role === 'student' ? `<div class="module-card"><div class="module-header"><h2>Submit Leave</h2></div><form id="leaveForm" class="form-grid"><div class="form-control"><label>Date</label><input type="date" id="lvDate" required></div><div class="form-control"><label>Reason</label><input id="lvReason" required></div><div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Submit</button></div></form></div>` : ''}
            <div class="module-card"><div class="module-header"><h2>Leave Requests</h2></div><table class="data-table"><thead><tr><th>Student</th><th>Class</th><th>Date</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${leaves.map(l => `<tr><td><b>${l.student_name}</b></td><td>${l.class_name}</td><td>${l.leave_date}</td><td>${l.reason}</td><td>${l.status}</td><td>${currentUser.role !== 'student' ? `<button class="btn-sm btn-approve" onclick="updateLeave(${l.id}, 'Approved')">Approve</button> <button class="btn-sm btn-danger" onclick="updateLeave(${l.id}, 'Rejected')">Reject</button> ` : ''}<button class="btn-sm btn-danger" onclick="deleteItem('leaves', ${l.id}, 'leaves')">Delete</button></td></tr>`).join('')}</tbody></table></div>
        `;
        document.getElementById('leaveForm')?.addEventListener('submit', async (e) => { e.preventDefault(); alert((await (await fetch(`${API_URL}/leaves`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: currentUser.id, student_name: currentUser.name, class_name: currentUser.class_name, leave_date: lvDate.value, reason: lvReason.value }) })).json()).message); renderView('leaves'); });
    }
    else if (view === 'fees') {
        const [fees, students] = await Promise.all([(await fetch(`${API_URL}/fees?role=${currentUser.role}&student_id=${currentUser.id}`)).json(), (await fetch(`${API_URL}/users?role=student`)).json()]);
        workspace.innerHTML = `
            ${currentUser.role === 'admin' ? `<div class="module-card"><div class="module-header"><h2>Create Fee Invoice</h2></div><form id="addFeeForm" class="form-grid"><div class="form-control"><label>Student</label><select id="feeStudent">${students.map(s => `<option value='${JSON.stringify(s)}'>${s.name} (${s.class_name})</option>`).join('')}</select></div><div class="form-control"><label>Title</label><input id="feeTitle" required></div><div class="form-control"><label>Amount</label><input type="number" id="feeAmount" required></div><div class="form-control"><label>Status</label><select id="feeStatus"><option value="Unpaid">Unpaid</option><option value="Paid">Paid</option></select></div><div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Save</button></div></form></div>` : ''}
            <div class="module-card"><div class="module-header"><h2>Fees & Receipts</h2><button class="btn-sm btn-print" onclick="window.print()">🖨 Print Receipt</button></div><table class="data-table"><thead><tr><th>Student</th><th>Class</th><th>Title</th><th>Amount</th><th>Status</th>${currentUser.role === 'admin' ? '<th>Action</th>' : ''}</tr></thead><tbody>${fees.map(f => `<tr><td><b>${f.student_name}</b></td><td>${f.class_name}</td><td>${f.title}</td><td>৳ ${f.amount}</td><td>${f.status}</td>${currentUser.role === 'admin' ? `<td>${f.status === 'Unpaid' ? `<button class="btn-sm btn-approve" onclick="markFeePaid(${f.id})">Pay</button> ` : ''}<button class="btn-sm btn-print" onclick='editFee(${JSON.stringify(f)})'>Edit</button> <button class="btn-sm btn-danger" onclick="deleteItem('fees', ${f.id}, 'fees')">Delete</button></td>` : ''}</tr>`).join('')}</tbody></table></div>
        `;
        document.getElementById('addFeeForm')?.addEventListener('submit', async (e) => { e.preventDefault(); const st = JSON.parse(feeStudent.value); await fetch(`${API_URL}/fees`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ student_id: st.id, student_name: st.name, class_name: st.class_name, title: feeTitle.value, amount: feeAmount.value, status: feeStatus.value }) }); renderView('fees'); });
    }
    else if (view === 'performance') {
        const results = await (await fetch(`${API_URL}/results`)).json();
        const map = {};
        results.forEach(r => { if (!map[r.student_id]) map[r.student_id] = { name: r.student_name, roll: r.roll_no, total: 0, count: 0, gpaSum: 0 }; map[r.student_id].total += Number(r.marks); map[r.student_id].gpaSum += Number(r.gpa); map[r.student_id].count += 1; });
        const ranked = Object.values(map).sort((a, b) => b.total - a.total);
        workspace.innerHTML = `<div class="module-card"><div class="module-header"><h2>Merit Ranking</h2></div><table class="data-table"><thead><tr><th>Pos</th><th>Roll</th><th>Student</th><th>Total</th><th>Avg GPA</th></tr></thead><tbody>${ranked.map((s, i) => `<tr><td><b>#${i + 1}</b></td><td>${s.roll}</td><td><b>${s.name}</b></td><td>${s.total}</td><td>${(s.gpaSum / s.count).toFixed(2)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    else if (view === 'notices' || view === 'assignments') {
        const typeLabel = view === 'notices' ? 'Notice' : 'Assignment';
        const items = (await (await fetch(`${API_URL}/notices`)).json()).filter(n => n.type === typeLabel);
        workspace.innerHTML = `
            ${currentUser.role !== 'student' ? `<div class="module-card"><div class="module-header"><h2>Post ${typeLabel}</h2></div><form id="postForm" autocomplete="off"><div class="form-grid"><div class="form-control"><label>Title</label><input id="nTitle" required></div><div class="form-control"><label>Target Class</label><input id="nClass" value="All" required></div></div><div class="form-control" style="margin-bottom:10px;"><label>Details</label><textarea id="nDesc" rows="3" required></textarea></div><button type="submit" class="btn-primary">Publish</button></form></div>` : ''}
            <div class="module-card"><div class="module-header"><h2>${typeLabel} Board</h2></div>${items.map(n => `
                <div style="padding:12px; border:1px solid #e6e0f0; border-radius:10px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:flex-start;">
                    <div><strong>${n.title}</strong> (${n.target_class})<p>${n.description}</p><small>By: ${n.posted_by}</small></div>
                    ${currentUser.role !== 'student' ? `<div style="display:flex; gap:6px;"><button class="btn-sm btn-print" onclick='editNotice(${JSON.stringify(n)}, "${view}")'>Edit</button><button class="btn-sm btn-danger" onclick="deleteItem('notices', ${n.id}, '${view}')">Delete</button></div>` : ''}
                </div>`).join('')}</div>
        `;
        document.getElementById('postForm')?.addEventListener('submit', async (e) => { e.preventDefault(); await fetch(`${API_URL}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: nTitle.value, type: typeLabel, target_class: nClass.value, description: nDesc.value, posted_by: currentUser.name }) }); renderView(view); });
    }
    else if (view === 'reports') {
        const stats = await (await fetch(`${API_URL}/stats`)).json();
        workspace.innerHTML = `
            <div class="module-card"><div class="module-header"><h2>System Summary & Backup</h2><a href="${API_URL}/backup" class="btn-sm btn-approve" style="text-decoration:none;">⬇ Download Backup</a></div><div class="stats-grid"><div class="stat-card"><div><h3>৳ ${stats.paidFees}</h3><p>Fees Collected</p></div></div><div class="stat-card"><div><h3>৳ ${stats.unpaidFees}</h3><p>Unpaid Fees</p></div></div><div class="stat-card"><div><h3>${stats.students}</h3><p>Students</p></div></div><div class="stat-card"><div><h3>${stats.teachers}</h3><p>Teachers</p></div></div></div></div>
            <div class="module-card"><div class="module-header"><h2>School Settings</h2></div><form id="settingsForm" class="form-grid"><div class="form-control"><label>School Name</label><input id="setSchoolName" value="${settings.school_name || ''}" required></div><div class="form-control"><label>Year</label><input id="setYear" value="${settings.academic_year || ''}" required></div><div class="form-control"><label>Address</label><input id="setAddress" value="${settings.school_address || ''}" required></div><div class="form-control"><label>Phone</label><input id="setPhone" value="${settings.school_phone || ''}" required></div><div class="form-control" style="justify-content:flex-end;"><button type="submit" class="btn-primary">Save Settings</button></div></form></div>
        `;
        document.getElementById('settingsForm').addEventListener('submit', async (e) => { e.preventDefault(); alert((await (await fetch(`${API_URL}/settings`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ school_name: setSchoolName.value, academic_year: setYear.value, school_address: setAddress.value, school_phone: setPhone.value }) })).json()).message); });
    }
}

// ================= UNIVERSAL EDIT & DELETE HELPERS =================

async function deleteItem(endpoint, id, view) {
    if (!confirm('Are you sure you want to delete this record?')) return;
    await fetch(`${API_URL}/${endpoint}/${id}`, { method: 'DELETE' });
    renderView(view);
}
async function deleteUser(id, view) { await deleteItem('users', id, view); }

async function editUser(u, view) {
    const name = prompt('Edit Name:', u.name); if (!name) return;
    const email = prompt('Edit Email:', u.email); if (!email) return;
    const phone = prompt('Edit Phone:', u.phone_or_id || '');
    const cls = (view === 'students' || view === 'classroom_detail') ? prompt('Edit Class:', u.class_name || '') : u.class_name;
    const sec = (view === 'students' || view === 'classroom_detail') ? prompt('Edit Section:', u.section || '') : u.section;
    await fetch(`${API_URL}/users/${u.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...u, name, email, phone_or_id: phone, class_name: cls, section: sec }) });
    renderView(view);
}
async function editClass(c) {
    const class_name = prompt('Edit Class Name:', c.class_name); if (!class_name) return;
    const section = prompt('Edit Section:', c.section);
    const class_teacher = prompt('Edit Class Teacher:', c.class_teacher);
    await fetch(`${API_URL}/classes/${c.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ class_name, section, class_teacher }) });
    renderView('classes');
}
async function editSubject(s) {
    const subject_name = prompt('Edit Subject Name:', s.subject_name); if (!subject_name) return;
    const class_name = prompt('Edit Class:', s.class_name);
    const teacher_name = prompt('Edit Teacher:', s.teacher_name);
    const full_marks = prompt('Edit Full Marks:', s.full_marks || 100);
    await fetch(`${API_URL}/subjects/${s.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject_name, class_name, teacher_name, full_marks }) });
    renderView('classes');
}
async function editRoutine(r) {
    const day_name = prompt('Edit Day:', r.day_name); if (!day_name) return;
    const time_slot = prompt('Edit Time Slot:', r.time_slot);
    const subject_name = prompt('Edit Subject:', r.subject_name);
    const teacher_name = prompt('Edit Teacher:', r.teacher_name);
    await fetch(`${API_URL}/routines/${r.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...r, day_name, time_slot, subject_name, teacher_name }) });
    renderView('classes');
}
async function editExam(ex) {
    const exam_name = prompt('Edit Exam Title:', ex.exam_name); if (!exam_name) return;
    const class_name = prompt('Edit Class:', ex.class_name);
    const exam_date = prompt('Edit Date (YYYY-MM-DD):', ex.exam_date);
    const full_marks = prompt('Edit Full Marks:', ex.full_marks);
    const pass_marks = prompt('Edit Pass Marks:', ex.pass_marks);
    await fetch(`${API_URL}/exams/${ex.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exam_name, class_name, exam_date, full_marks, pass_marks }) });
    renderView('exams');
}
async function editFee(f) {
    const title = prompt('Edit Fee Title:', f.title); if (!title) return;
    const amount = prompt('Edit Amount:', f.amount);
    const status = prompt('Edit Status (Paid/Unpaid):', f.status);
    await fetch(`${API_URL}/fees/${f.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, amount, status }) });
    renderView('fees');
}
async function editNotice(n, view) {
    const title = prompt('Edit Title:', n.title); if (!title) return;
    const description = prompt('Edit Details:', n.description);
    const target_class = prompt('Edit Target Class:', n.target_class);
    await fetch(`${API_URL}/notices/${n.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, description, target_class }) });
    renderView(view);
}
async function editMark(id, fullMarks, view) {
    const marks = prompt(`Enter updated marks (Out of ${fullMarks}):`);
    if (marks === null || marks === '') return;
    await fetch(`${API_URL}/results/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ marks, full_marks: fullMarks }) });
    renderView(view);
}
async function approveResult(id) { await fetch(`${API_URL}/results/${id}/approve`, { method: 'PUT' }); renderView('results'); }
async function approveAllResults() { await fetch(`${API_URL}/results/approve-all`, { method: 'PUT' }); renderView('results'); }
async function markFeePaid(id) { await fetch(`${API_URL}/fees/${id}/pay`, { method: 'PUT' }); renderView('fees'); }
async function updateLeave(id, status) { await fetch(`${API_URL}/leaves/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); renderView('leaves'); }

// ==========================================
// EXTRA PRO FEATURES (DARK MODE, CSV EXPORT, CHANGE PASSWORD, ADMIT CARD)
// ==========================================

function exportTableToCSV(filename = 'edumanage-export.csv') {
    const table = document.querySelector('.data-table');
    if (!table) return alert('No table found to export!');
    const rows = Array.from(table.querySelectorAll('tr'));
    const csv = rows.map(row =>
        Array.from(row.querySelectorAll('th, td'))
            .map(cell => `"${cell.innerText.replace(/"/g, '""').trim()}"`)
            .join(',')
    ).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

async function openChangePasswordModal() {
    if (!currentUser) return alert('Please login first.');
    const oldPassword = prompt('Enter your CURRENT password:');
    if (!oldPassword) return;
    const newPassword = prompt('Enter your NEW password (min 4 characters):');
    if (!newPassword || newPassword.length < 4) return alert('Password must be at least 4 characters.');

    try {
        const res = await fetch(`${API_URL}/auth/change-password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id, oldPassword, newPassword })
        });
        const data = await res.json();
        alert(data.message);
    } catch {
        alert('Error updating password. Make sure server is running.');
    }
}

function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('edumanage_dark', isDark ? '1' : '0');
    document.body.style.filter = isDark ? 'invert(0.9) hue-rotate(180deg)' : '';
}

if (localStorage.getItem('edumanage_dark') === '1') {
    document.body.classList.add('dark-mode');
    document.body.style.filter = 'invert(0.9) hue-rotate(180deg)';
}

async function printAdmitCard() {
    const settings = await getSettings();
    const exams = await (await fetch(`${API_URL}/exams`)).json();
    const examName = exams[0]?.exam_name || 'Final Examination';
    const win = window.open('', '_blank', 'width=700,height=500');
    win.document.write(`
        <html><head><title>Admit Card - ${currentUser.name}</title>
        <style>
            body { font-family: Arial, sans-serif; padding: 30px; }
            .card { border: 2px solid #5c3ec2; border-radius: 12px; padding: 24px; max-width: 600px; margin: auto; }
            h2, p { margin: 6px 0; }
            .header { text-align: center; border-bottom: 2px solid #5c3ec2; padding-bottom: 12px; margin-bottom: 16px; }
            .sig { display: flex; justify-content: space-between; margin-top: 50px; font-size: 13px; }
        </style></head><body>
        <div class="card">
            <div class="header">
                <h2 style="color:#5c3ec2;">${settings.school_name || 'EduManage High School'}</h2>
                <p>${settings.school_address || ''} | ${settings.school_phone || ''}</p>
                <h3>EXAM ADMIT CARD — ${examName}</h3>
            </div>
            <p><b>Student Name:</b> ${currentUser.name}</p>
            <p><b>Class & Section:</b> ${currentUser.class_name || '-'} (${currentUser.section || '-'})</p>
            <p><b>Roll No:</b> ${currentUser.roll_no || '-'}</p>
            <p><b>Guardian Name:</b> ${currentUser.guardian_name || '-'}</p>
            <p><b>Academic Year:</b> ${settings.academic_year || '2026'}</p>
            <div class="sig">
                <div>____________________<br>Class Teacher</div>
                <div>____________________<br>Headmaster Signature</div>
            </div>
        </div>
        <script>window.print();<\/script>
        </body></html>
    `);
    win.document.close();
}

(function injectProToolbar() {
    if (document.getElementById('proToolbar')) return;
    const bar = document.createElement('div');
    bar.id = 'proToolbar';
    bar.style.cssText = 'position:fixed; bottom:18px; right:18px; display:flex; gap:8px; z-index:9999; flex-wrap:wrap;';
    bar.innerHTML = `
        <button onclick="exportTableToCSV()" class="btn-sm btn-approve" title="Export current table to Excel/CSV">⬇ Export CSV</button>
        <button onclick="openChangePasswordModal()" class="btn-sm btn-print" title="Change Password">🔑 Password</button>
        <button onclick="toggleDarkMode()" class="btn-sm btn-print" title="Toggle Dark Mode">🌓 Theme</button>
    `;
    document.body.appendChild(bar);
})();

if (currentUser) initDashboard();