
let currentUser = null;
let authRole = "student";
let authMode = "login";

let announcements = [
    {
        title: "Semester Examination Schedule",
        description: "The upcoming semester examination timetable will be available shortly.",
        priority: "Important",
        author: "Academic Office",
        views: 24
    },
    {
        title: "Department Workshop",
        description: "Registration is open for the upcoming technical workshop.",
        priority: "Normal",
        author: "CSE Department",
        views: 18
    }
];

let events = [
    {
        title: "Technical Symposium",
        description: "A university-level technical symposium with exciting events.",
        date: "2026-12-28",
        venue: "Main Auditorium",
        views: 45
    }
];

let materials = [
    {
        title: "DBMS Unit 1 Notes",
        description: "Introduction to database management systems.",
        views: 32
    }
];

let users = [];

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });
    document.getElementById(pageId).classList.add("active");
}

function showAuth(role, mode) {
    authRole = role;
    authMode = mode;

    showPage("authPage");

    document.getElementById("authTitle").textContent =
        mode === "login" ? role + " Login" : role + " Signup";

    document.getElementById("authSubtitle").textContent =
        "Access your InfoZone account";

    document.getElementById("nameField").classList.toggle("hidden", mode === "login");
    document.getElementById("regField").classList.toggle("hidden", mode === "login" || role !== "student");
    document.getElementById("deptField").classList.toggle("hidden", mode === "login" || role !== "teacher");
    document.getElementById("confirmField").classList.toggle("hidden", mode === "login");

    document.getElementById("authSubmit").textContent =
        mode === "login" ? "Login" : "Create Account";

    document.getElementById("switchText").innerHTML =
        mode === "login"
        ? `New user? <a href="#" onclick="showAuth('${role}','signup')">Sign up</a>`
        : `Already registered? <a href="#" onclick="showAuth('${role}','login')">Login</a>`;
}

document.getElementById("authForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const name = document.getElementById("name").value.trim();
    const regNo = document.getElementById("regNo").value.trim();
    const department = document.getElementById("department").value.trim();

    let user;

    if (authMode === "signup") {
        const confirm = document.getElementById("confirmPassword").value;

        if (password.length < 6) {
            return toast("Password must contain at least 6 characters");
        }

        if (password !== confirm) {
            return toast("Passwords do not match");
        }

        if (authRole === "student" && !regNo) {
            return toast("Enter your registration number");
        }

        if (users.some(u => u.email === email ||
            (authRole === "student" && u.regNo === regNo))) {
            return toast("Account already exists");
        }

        user = {
            name, email, regNo, department,
            password,
            role: authRole
        };

        users.push(user);
        toast("Account created successfully!");
    } else {
        const identifier = email;
        user = users.find(u =>
            (u.email === identifier ||
            (u.role === "student" && u.regNo.toLowerCase() === identifier)) &&
            u.password === password &&
            u.role === authRole
        );

        if (!user) {
            return toast("Invalid login details. Sign up first.");
        }
    }

    currentUser = user;
    document.getElementById("authForm").reset();
    loadDashboard();
});

function loadDashboard() {
    showPage("dashboardPage");

    document.getElementById("welcomeText").textContent =
        "Welcome, " + currentUser.name;

    document.getElementById("profileIcon").textContent =
        currentUser.name.charAt(0).toUpperCase();

    document.getElementById("userRole").textContent =
        currentUser.role.toUpperCase();

    const canPublish = ["teacher", "clubhead", "admin"].includes(currentUser.role);

    document.getElementById("createNav").classList.toggle("hidden", !canPublish);
    document.getElementById("analyticsNav").classList.toggle("hidden", !canPublish);

    updateDashboard();
    showSection("overview");
}

function showSection(sectionId) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionId).classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.remove("selected");
    });

    const buttons = document.querySelectorAll(".nav-item");
    buttons.forEach(button => {
        if (button.getAttribute("onclick")?.includes(`'${sectionId}'`)) {
            button.classList.add("selected");
        }
    });

    if (sectionId === "create") updateCreateForm();
    if (sectionId === "analytics") renderAnalytics();
}

function updateDashboard() {
    document.getElementById("announcementCount").textContent = announcements.length;
    document.getElementById("eventCount").textContent = events.length;
    document.getElementById("materialCount").textContent = materials.length;

    const all = [...announcements, ...events, ...materials];
    const views = all.reduce((sum, item) => sum + item.views, 0);

    document.getElementById("totalViews").textContent = views;

    renderAnnouncements();
    renderEvents();
    renderMaterials();
}

function renderAnnouncements() {
    const html = announcements.map((item, index) => `
        <div class="content-card">
            <small>📢 ${escapeHTML(item.priority)}</small>
            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <p>Published by: ${escapeHTML(item.author)}</p>
            <small>👁 ${item.views} views</small>
            <button class="primary-btn" onclick="viewContent('announcement',${index})">View Details</button>
        </div>
    `).join("");

    document.getElementById("announcementList").innerHTML = html;
    document.getElementById("recentAnnouncements").innerHTML =
        announcements.slice(0, 2).map((item, index) => `
        <div class="content-card">
            <small>📢 ${escapeHTML(item.priority)}</small>
            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <button class="primary-btn" onclick="viewContent('announcement',${index})">View</button>
        </div>`).join("");
}

function renderEvents() {
    document.getElementById("eventList").innerHTML =
        events.map((item, index) => `
        <div class="content-card">
            <small>📅 CAMPUS EVENT</small>
            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <p>📍 ${escapeHTML(item.venue)}</p>
            <p>📆 ${escapeHTML(item.date)}</p>
            <small>👁 ${item.views} views</small>
            <button class="primary-btn" onclick="viewContent('event',${index})">View Details</button>
        </div>`).join("");
}

function renderMaterials() {
    document.getElementById("materialList").innerHTML =
        materials.map((item, index) => `
        <div class="content-card">
            <small>📚 STUDY MATERIAL</small>
            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <small>👁 ${item.views} views</small>
            <button class="primary-btn" onclick="viewContent('material',${index})">View Material</button>
            ${item.fileData ? `<a href="${item.fileData}" download="${escapeHTML(item.fileName)}">Download</a>` : ""}
        </div>`).join("");
}

function updateCreateForm() {
    const type = document.getElementById("contentType").value;

    let html = `
        <label>Title</label>
        <input id="itemTitle" placeholder="Enter title">
        <label>Description</label>
        <textarea id="itemDescription" placeholder="Enter description"></textarea>
    `;

    if (type === "announcement") {
        html += `
            <label>Priority</label>
            <select id="itemPriority">
                <option>Normal</option>
                <option>Important</option>
                <option>Urgent</option>
            </select>
        `;
    }

    if (type === "event") {
        html += `
            <label>Event Date</label>
            <input id="itemDate" type="date">
            <label>Venue</label>
            <input id="itemVenue" placeholder="Enter venue">
        `;
    }

    if (type === "material") {
        html += `
            <label>Upload File</label>
            <input id="itemFile" type="file" accept=".pdf,.ppt,.pptx,.doc,.docx">
        `;
    }

    document.getElementById("dynamicFields").innerHTML = html;
}

function publishContent() {
    if (!["teacher", "clubhead", "admin"].includes(currentUser.role)) {
        return toast("You do not have permission to publish");
    }

    const type = document.getElementById("contentType").value;
    const title = document.getElementById("itemTitle").value.trim();
    const description = document.getElementById("itemDescription").value.trim();

    if (!title || !description) {
        return toast("Please complete all required fields");
    }

    if (type === "announcement") {
        announcements.unshift({
            title, description,
            priority: document.getElementById("itemPriority").value,
            author: currentUser.name,
            views: 0
        });
    }

    if (type === "event") {
        const date = document.getElementById("itemDate").value;
        const venue = document.getElementById("itemVenue").value.trim();

        if (!date || !venue) return toast("Enter event date and venue");

        events.unshift({
            title, description, date, venue, views: 0
        });
    }

    if (type === "material") {
        const file = document.getElementById("itemFile").files[0];

        if (!file) return toast("Please select a file");

        if (file.size > 5 * 1024 * 1024) {
            return toast("File must be smaller than 5 MB");
        }

        const reader = new FileReader();

        reader.onload = function() {
            materials.unshift({
                title, description,
                fileData: reader.result,
                fileName: file.name,
                views: 0
            });

            finishPublish();
        };

        reader.readAsDataURL(file);
        return;
    }

    finishPublish();
}

function finishPublish() {
    toast("Content published successfully!");
    updateDashboard();
    showSection("overview");
}

function viewContent(type, index) {
    const collection = type === "announcement" ? announcements :
        type === "event" ? events : materials;

    collection[index].views++;
    updateDashboard();

    toast("Content viewed successfully!");
}

function renderAnalytics() {
    const items = [
        ...announcements.map(i => ({...i, type: "Announcement"})),
        ...events.map(i => ({...i, type: "Event"})),
        ...materials.map(i => ({...i, type: "Material"}))
    ];

    document.getElementById("analyticsList").innerHTML =
        items.map(item => `
        <div class="content-card">
            <small>${item.type}</small>
            <h3>${escapeHTML(item.title)}</h3>
            <h2>${item.views} 👁</h2>
            <p>Total content views</p>
        </div>`).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    })[char]);
}

function logout() {
    currentUser = null;
    showPage("homePage");
    toast("Logged out successfully");
}

function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.style.display = "block";

    setTimeout(() => {
        el.style.display = "none";
    }, 2500);
}

updateCreateForm();
