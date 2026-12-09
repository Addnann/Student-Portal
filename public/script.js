// ==========================================
// EDUMANAGE - SCHOOL MANAGEMENT SYSTEM
// Dashboard & Auth JavaScript
// ==========================================


// ---------- ELEMENTS ----------

const menuToggle = document.getElementById("menuToggle");

const sidebar = document.getElementById("sidebar");

const sidebarOverlay = document.getElementById("sidebarOverlay");

const todayDate = document.getElementById("todayDate");

const globalSearch = document.getElementById("globalSearch");


// ---------- AUTH ELEMENTS ----------

const authView = document.getElementById("authView");
const appShell = document.getElementById("appShell");

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const goToSignup = document.getElementById("goToSignup");
const goToLogin = document.getElementById("goToLogin");
const logoutBtn = document.getElementById("logoutBtn");


// ---------- AUTH TAB SWITCHING ----------

function showLoginTab() {
    loginTab?.classList.add("active");
    signupTab?.classList.remove("active");
    loginForm?.classList.add("active");
    signupForm?.classList.remove("active");
}

function showSignupTab() {
    signupTab?.classList.add("active");
    loginTab?.classList.remove("active");
    signupForm?.classList.add("active");
    loginForm?.classList.remove("active");
}

loginTab?.addEventListener("click", showLoginTab);
signupTab?.addEventListener("click", showSignupTab);

goToSignup?.addEventListener("click", (e) => {
    e.preventDefault();
    showSignupTab();
});

goToLogin?.addEventListener("click", (e) => {
    e.preventDefault();
    showLoginTab();
});


// ---------- SHOW / HIDE PASSWORD ----------

document.querySelectorAll(".auth-toggle-pass").forEach(btn => {
    btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const input = document.getElementById(targetId);

        if (input.type === "password") {
            input.type = "text";
            btn.textContent = "🙈";
        } else {
            input.type = "password";
            btn.textContent = "👁";
        }
    });
});


// ---------- ENTER & EXIT DASHBOARD ----------

function enterDashboard(name, role) {
    const profileName = document.getElementById("profileName");
    const profileRole = document.getElementById("profileRole");
    const profileAvatar = document.getElementById("profileAvatar");
    const welcomeUserName = document.getElementById("welcomeUserName");

    if (name) {
        const firstName = name.trim().split(" ")[0];
        const initials = name.trim().split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

        if (profileName) profileName.textContent = name;
        if (welcomeUserName) welcomeUserName.textContent = firstName + "!";
        if (profileAvatar && initials) profileAvatar.textContent = initials;
    }

    if (role && profileRole) {
        profileRole.textContent = role;
    }

    authView?.classList.add("hidden");
    appShell?.classList.remove("hidden");
}

loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const role = document.getElementById("loginRole").value;
    const nameFromEmail = email.split("@")[0].replace(/[._]/g, " ");
    const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);

    enterDashboard(formattedName || "Admin User", role);
});

signupForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value;
    const role = document.getElementById("signupRole").value;

    enterDashboard(name, role);
});

logoutBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    closeSidebar();
    appShell?.classList.add("hidden");
    authView?.classList.remove("hidden");
});


// ---------- CURRENT DATE ----------

function updateDate() {

    if (!todayDate) return;

    const now = new Date();

    const formattedDate = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    }).format(now);

    todayDate.textContent = formattedDate.toUpperCase();

}

updateDate();


// ---------- OPEN MOBILE SIDEBAR ----------

function openSidebar() {

    sidebar?.classList.add("open");

    sidebarOverlay?.classList.add("show");

    document.body.style.overflow = "hidden";

}


// ---------- CLOSE MOBILE SIDEBAR ----------

function closeSidebar() {

    sidebar?.classList.remove("open");

    sidebarOverlay?.classList.remove("show");

    document.body.style.overflow = "";

}


// ---------- SIDEBAR TOGGLE ----------

menuToggle?.addEventListener("click", () => {

    if (sidebar?.classList.contains("open")) {

        closeSidebar();

    } else {

        openSidebar();

    }

});


// ---------- OVERLAY CLICK ----------

sidebarOverlay?.addEventListener("click", closeSidebar);


// ---------- NAVIGATION ACTIVE STATE ----------

const navLinks = document.querySelectorAll(
    ".nav-link[data-page]"
);

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        // Remove previous active state

        navLinks.forEach(item => {

            item.classList.remove("active");

        });

        // Add active state

        link.classList.add("active");


        // Close mobile sidebar

        if (window.innerWidth <= 800) {

            closeSidebar();

        }

    });

});


// ---------- CLOSE SIDEBAR WITH ESCAPE ----------

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeSidebar();

    }

});


// ---------- SEARCH SHORTCUT: CTRL + K ----------

document.addEventListener("keydown", event => {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();

        globalSearch?.focus();

    }

});


// ---------- SEARCH INPUT ----------

globalSearch?.addEventListener("input", event => {

    const searchValue = event.target.value.trim();

    if (searchValue.length > 0) {

        console.log("Search:", searchValue);

    }

});


// ---------- WINDOW RESIZE ----------

window.addEventListener("resize", () => {

    if (window.innerWidth > 800) {

        closeSidebar();

    }

});


// ---------- CONSOLE MESSAGE ----------

console.log(
    "%c EduManage Dashboard Loaded Successfully! ",
    "background: #9560e8; color: white; padding: 10px; border-radius: 5px; font-weight: bold;"
);