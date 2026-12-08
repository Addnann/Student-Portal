
// ==========================================
// EDUMANAGE - SCHOOL MANAGEMENT SYSTEM
// Dashboard JavaScript
// ==========================================


// ---------- ELEMENTS ----------

const menuToggle = document.getElementById("menuToggle");

const sidebar = document.getElementById("sidebar");

const sidebarOverlay = document.getElementById("sidebarOverlay");

const todayDate = document.getElementById("todayDate");

const globalSearch = document.getElementById("globalSearch");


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
