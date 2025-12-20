/* ================= SAFE INITIALIZATION ================= */
let sounds = {};

document.addEventListener("DOMContentLoaded", () => {

  // initialize sounds safely
  sounds = {
    success: new Audio("https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3"),
    error: new Audio("https://assets.mixkit.co/sfx/preview/mixkit-warning-alarm-buzzer-991.mp3"),
    click: new Audio("https://assets.mixkit.co/sfx/preview/mixkit-select-click-1109.mp3")
  };

  // global button click sound (SAFE)
  document.body.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      try {
        sounds.click.currentTime = 0;
        sounds.click.play();
      } catch (err) {
        // silently ignore sound issues
      }
    }
  });
});

/* ================= COMMON HELPERS ================= */
function goHome() {
  window.location.href = "index.html";
}

function getStudents() {
  return JSON.parse(localStorage.getItem("students")) || [];
}

function saveStudents(students) {
  localStorage.setItem("students", JSON.stringify(students));
}

/* ================= STUDENT ================= */
function submitSkill() {
  const name = document.getElementById("name").value.trim();
  const skill = document.getElementById("skill").value.trim();
  const project = document.getElementById("project").value.trim();

  if (!name || !skill) {
    alert("Please fill required fields");
    sounds.error?.play();
    return;
  }

  const students = getStudents();
  students.push({
    id: Date.now(),
    name,
    skill,
    project,
    verified: false
  });

  saveStudents(students);

  document.getElementById("studentStatus").innerText =
    "✅ Submitted for verification";

  document.getElementById("name").value = "";
  document.getElementById("skill").value = "";
  document.getElementById("project").value = "";
}

/* ================= STUDENT DELETE ================= */
function deleteMyAccount() {
  let students = getStudents();
  if (students.length === 0) {
    alert("No account found");
    return;
  }

  students.pop();
  saveStudents(students);
  alert("Your account has been deleted");
}

/* ================= TEACHER AUTH ================= */
function verifyTeacherAuth() {
  const email = document.getElementById("tEmail").value.trim();
  const mobile = document.getElementById("tMobile").value.trim();
  const field = document.getElementById("tField").value.trim();

  const validEmails = [
    "tamannasatsangi16@gmail.com",
    "aryavardhanjain11@gmail.com"
  ];
  const validMobiles = ["7895346141", "6395251333"];

  if (
    validEmails.includes(email) &&
    validMobiles.includes(mobile) &&
    field === "Engineering"
  ) {
    localStorage.setItem("teacherAuth", "true");
    window.location.href = "teacher.html";
  } else {
    document.getElementById("authStatus").innerText =
      "❌ Access denied";
    sounds.error?.play();
  }
}

function checkTeacherAuth() {
  if (localStorage.getItem("teacherAuth") !== "true") {
    alert("Unauthorized access");
    window.location.href = "teacher-auth.html";
  }
}

function teacherLogout() {
  localStorage.removeItem("teacherAuth");
  goHome();
}

/* ================= TEACHER PANEL ================= */
function loadTeacherPanel() {
  const list = document.getElementById("studentList");
  list.innerHTML = "";

  const students = getStudents();
  if (students.length === 0) {
    list.innerHTML = "<p>No students found</p>";
    return;
  }

  students.forEach((s) => {
    const div = document.createElement("div");
    div.className = "card";

    div.innerHTML = `
      <b>${s.name}</b><br>
      Skill: ${s.skill}<br>
      Status: ${s.verified ? "✅ Verified" : "❌ Not Verified"}
    `;

    if (!s.verified) {
      const verifyBtn = document.createElement("button");
      verifyBtn.innerText = "Verify";
      verifyBtn.onclick = () => verifyStudent(s.id);
      div.appendChild(verifyBtn);
    }

    const removeBtn = document.createElement("button");
    removeBtn.innerText = "Remove";
    removeBtn.style.background = "#ff4d4d";
    removeBtn.onclick = () => removeStudent(s.id);
    div.appendChild(removeBtn);

    list.appendChild(div);
  });
}

function verifyStudent(id) {
  const students = getStudents();
  const student = students.find(s => s.id === id);
  if (!student) return;

  student.verified = true;
  saveStudents(students);
  loadTeacherPanel();
}

function removeStudent(id) {
  let students = getStudents();
  students = students.filter(s => s.id !== id);
  saveStudents(students);
  loadTeacherPanel();
}

/* ================= RECRUITER ================= */
function searchBySkill() {
  const skill = document.getElementById("searchSkill").value.trim().toLowerCase();
  const result = document.getElementById("result");
  result.innerHTML = "";

  if (!skill) {
    result.innerHTML = `<div class="no-result">⚠️ Enter a skill</div>`;
    sounds.error?.play();
    return;
  }

  const students = getStudents().filter(s => s.verified);

  if (students.length === 0) {
    result.innerHTML = `<div class="no-result">❌ No verified candidates</div>`;
    sounds.error?.play();
    return;
  }

  const matched = students.filter(s => s.skill.toLowerCase() === skill);

  if (matched.length === 0) {
    result.innerHTML =
      `<div class="no-result">❌ No candidate found with skill <b>${skill}</b></div>`;
    sounds.error?.play();
    return;
  }

  matched.forEach(s => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `<b>${s.name}</b><br>Skill: ${s.skill}`;

    const btn = document.createElement("button");
    btn.innerText = "Select Candidate";
    btn.onclick = () => selectCandidate(s.id);

    div.appendChild(btn);
    result.appendChild(div);
  });
}

function selectCandidate(id) {
  const student = getStudents().find(s => s.id === id);
  if (!student) return;

  launchConfetti();
  boomCrackers();
  sounds.success?.play();

  const overlay = document.createElement("div");
  overlay.className = "overlay";

  const box = document.createElement("div");
  box.className = "selected-box";
  box.innerHTML = `
    <h3>🎉 Candidate Selected</h3>
    <p><b>Name:</b> ${student.name}</p>
    <p><b>Skill:</b> ${student.skill}</p>
    <button onclick="location.reload()">Close</button>
  `;

  document.body.appendChild(overlay);
  document.body.appendChild(box);
}

/* ================= EFFECTS ================= */
function launchConfetti() {
  const colors = ["#ff4d4d", "#ffd633", "#4dff88", "#4da6ff", "#ff66cc"];
  for (let i = 0; i < 120; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.animationDuration = 3 + Math.random() * 3 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}

function boomCrackers() {
  const colors = ["#ff4d4d", "#ffd633", "#4dff88", "#4da6ff", "#ff66cc"];
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;

  for (let i = 0; i < 60; i++) {
    const b = document.createElement("div");
    b.className = "cracker";
    b.style.left = cx + "px";
    b.style.top = cy + "px";
    b.style.background = colors[Math.floor(Math.random() * colors.length)];

    const angle = Math.random() * Math.PI * 2;
    const dist = 150 + Math.random() * 200;
    b.style.setProperty("--x", Math.cos(angle) * dist + "px");
    b.style.setProperty("--y", Math.sin(angle) * dist + "px");

    document.body.appendChild(b);
    setTimeout(() => b.remove(), 1200);
  }
}

