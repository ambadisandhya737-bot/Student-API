const API_BASE = "/api/StudentM";
const ALLOWED_COURSES = ["Dotnet", "java", "SQL", "Python", "Testing"];

const state = {
  students: [],
  activeLookupId: null,
  modalMode: "create", // "create" | "edit"
  pendingDeleteStudent: null,
};

// DOM references
const tableBody = document.getElementById("studentTableBody");
const searchInput = document.getElementById("searchInput");
const courseFilter = document.getElementById("courseFilter");
const lookupForm = document.getElementById("lookupForm");
const lookupIdInput = document.getElementById("lookupIdInput");
const clearLookupBtn = document.getElementById("clearLookupBtn");
const statusBanner = document.getElementById("statusBanner");
const refreshBtn = document.getElementById("refreshBtn");
const addStudentBtn = document.getElementById("addStudentBtn");

// KPI refs
const statTotalStudents = document.getElementById("statTotalStudents");
const statTotalFees = document.getElementById("statTotalFees");
const statAvgFees = document.getElementById("statAvgFees");
const statCourses = document.getElementById("statCourses");
const recordCountLabel = document.getElementById("recordCountLabel");

// Student modal refs
const studentModal = document.getElementById("studentModal");
const studentModalTitle = document.getElementById("studentModalTitle");
const studentForm = document.getElementById("studentForm");
const studentFormError = document.getElementById("studentFormError");
const studentSubmitBtn = document.getElementById("studentSubmitBtn");
const fieldSid = document.getElementById("fieldSid");
const fieldSname = document.getElementById("fieldSname");
const fieldCourse = document.getElementById("fieldCourse");
const fieldFees = document.getElementById("fieldFees");
const fieldMobile = document.getElementById("fieldMobile");

// Patch modal refs
const patchModal = document.getElementById("patchModal");
const patchForm = document.getElementById("patchForm");
const patchFormError = document.getElementById("patchFormError");
const patchStudentLabel = document.getElementById("patchStudentLabel");
const patchSid = document.getElementById("patchSid");
const patchCourse = document.getElementById("patchCourse");
const patchFees = document.getElementById("patchFees");
const patchSubmitBtn = document.getElementById("patchSubmitBtn");

// Delete modal refs
const deleteModal = document.getElementById("deleteModal");
const deleteStudentLabel = document.getElementById("deleteStudentLabel");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

const toastContainer = document.getElementById("toastContainer");

// Helpers
function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function normalizeCourse(course) {
  const found = ALLOWED_COURSES.find(
    (c) => c.toLowerCase() === String(course ?? "").toLowerCase()
  );
  return found ?? String(course ?? "");
}

function getCourseBadgeClass(course) {
  switch (String(course ?? "").toLowerCase()) {
    case "dotnet":
      return "course-dotnet";
    case "java":
      return "course-java";
    case "sql":
      return "course-sql";
    case "python":
      return "course-python";
    case "testing":
      return "course-testing";
    default:
      return "course-default";
  }
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3600);
}

function showModal(modalEl) {
  modalEl.classList.remove("hidden");
}

function hideModal(modalEl) {
  modalEl.classList.add("hidden");
}

function setStatusBanner(message) {
  if (!message) {
    statusBanner.classList.add("hidden");
    statusBanner.textContent = "";
    return;
  }
  statusBanner.textContent = message;
  statusBanner.classList.remove("hidden");
}

function updateStats(students) {
  const count = students.length;
  const totalFees = students.reduce((sum, s) => sum + Number(s.fees || 0), 0);
  const avgFees = count > 0 ? Math.round(totalFees / count) : 0;
  const uniqueCourses = new Set(
    students.map((s) => String(s.course || "").toLowerCase())
  ).size;

  statTotalStudents.textContent = String(count);
  statTotalFees.textContent = formatINR(totalFees);
  statAvgFees.textContent = formatINR(avgFees);
  statCourses.textContent = String(uniqueCourses);
}

function getFilteredStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCourse = courseFilter.value.toLowerCase();

  return state.students.filter((student) => {
    const matchesCourse =
      selectedCourse === "all" ||
      String(student.course ?? "").toLowerCase() === selectedCourse;
    if (!matchesCourse) return false;
    if (!query) return true;

    return (
      String(student.sid).includes(query) ||
      String(student.sname ?? "").toLowerCase().includes(query) ||
      String(student.course ?? "").toLowerCase().includes(query) ||
      String(student.mobile ?? "").toLowerCase().includes(query)
    );
  });
}

function getCourseDotClass(course) {
  switch (String(course ?? "").toLowerCase()) {
    case "dotnet":
      return "dot-dotnet";
    case "java":
      return "dot-java";
    case "sql":
      return "dot-sql";
    case "python":
      return "dot-python";
    case "testing":
      return "dot-testing";
    default:
      return "";
  }
}

function getAvatarClass(sid) {
  const index = Math.abs(Number(sid) || 0) % 5;
  return `av-${index}`;
}

function getInitials(name) {
  const clean = String(name ?? "").trim();
  if (!clean) return "?";
  return clean.slice(0, 2).toUpperCase();
}

function renderTable() {
  const rows = getFilteredStudents();

  if (recordCountLabel) {
    const total = state.students.length;
    recordCountLabel.textContent =
      rows.length === total
        ? `Showing ${total} ${total === 1 ? "student" : "students"}`
        : `Showing ${rows.length} of ${total} students`;
  }

  if (rows.length === 0) {
    const emptyMsg =
      state.students.length === 0
        ? "No students found in the database. Click \"Add Student\" to create one."
        : "No students match your current search or filter.";
    tableBody.innerHTML = `<tr><td colspan="6" class="empty-cell">${escapeHtml(emptyMsg)}</td></tr>`;
    return;
  }

  tableBody.innerHTML = rows
    .map((s) => {
      const sid = Number(s.sid);
      const badgeClass = getCourseBadgeClass(s.course);
      const dotClass = getCourseDotClass(s.course);
      const avatarClass = getAvatarClass(sid);
      const initials = getInitials(s.sname);
      return `
        <tr>
          <td><span class="id-pill">#${escapeHtml(sid)}</span></td>
          <td>
            <div class="student-cell">
              <span class="avatar ${avatarClass}" aria-hidden="true">${escapeHtml(initials)}</span>
              <span class="student-name">${escapeHtml(s.sname)}</span>
            </div>
          </td>
          <td><span class="course-badge ${badgeClass}"><i class="dot ${dotClass}" aria-hidden="true"></i>${escapeHtml(s.course)}</span></td>
          <td class="text-right fees-cell">${escapeHtml(formatINR(s.fees))}</td>
          <td class="mobile-cell">${escapeHtml(s.mobile)}</td>
          <td class="text-right">
            <div class="row-actions">
              <button class="btn btn-sm btn-patch" type="button" data-action="patch" data-sid="${sid}" title="Update course and fees (PATCH)">Patch</button>
              <button class="btn btn-sm btn-edit" type="button" data-action="edit" data-sid="${sid}" title="Edit all details (PUT)">Edit</button>
              <button class="btn btn-sm btn-delete" type="button" data-action="delete" data-sid="${sid}" title="Delete student (DELETE)">Delete</button>
            </div>
          </td>
        </tr>`;
    })
    .join("");
}

// Validation mirroring studentdb1.dbo.student CHECK constraints
function validateStudentFields({ sid, sname, course, fees, mobile }) {
  if (!Number.isInteger(sid) || sid <= 0) {
    return "Student ID must be a positive whole number (> 0).";
  }
  if (!sname || !/^[A-Za-z]+$/.test(sname)) {
    return "Student Name must contain letters only (A-Z) with no spaces or digits.";
  }
  if (!ALLOWED_COURSES.includes(course)) {
    return `Course must be one of: ${ALLOWED_COURSES.join(", ")}.`;
  }
  if (!Number.isInteger(fees) || fees <= 0) {
    return "Fees must be a positive whole number (> 0).";
  }
  if (!/^[0-9]{10}$/.test(mobile)) {
    return "Mobile number must be exactly 10 digits.";
  }
  return null;
}

// API calls
async function loadStudents({ silent = false } = {}) {
  try {
    state.activeLookupId = null;
    clearLookupBtn.classList.add("hidden");
    lookupIdInput.value = "";
    setStatusBanner("");

    const response = await fetch(API_BASE);
    if (response.status === 404) {
      state.students = [];
      updateStats([]);
      renderTable();
      if (!silent) showToast("No student records found.", "info");
      return;
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Request failed (${response.status})`);
    }

    const data = await response.json();
    state.students = Array.isArray(data) ? data : [];
    updateStats(state.students);
    renderTable();
  } catch (err) {
    state.students = [];
    updateStats([]);
    tableBody.innerHTML = `<tr><td colspan="6" class="empty-cell">Failed to load students: ${escapeHtml(err.message)}</td></tr>`;
    showToast(`Failed to load students: ${err.message}`, "error");
  }
}

async function lookupStudentById(sid) {
  try {
    const response = await fetch(`${API_BASE}/${encodeURIComponent(sid)}`);
    if (response.status === 404) {
      state.students = [];
      state.activeLookupId = sid;
      clearLookupBtn.classList.remove("hidden");
      setStatusBanner(`Showing lookup result for Student ID #${sid}: not found.`);
      renderTable();
      showToast(`No student found with ID #${sid}.`, "info");
      return;
    }
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Lookup failed (${response.status})`);
    }

    const data = await response.json();
    state.students = Array.isArray(data) ? data : [];
    state.activeLookupId = sid;
    clearLookupBtn.classList.remove("hidden");
    setStatusBanner(`Showing lookup result for Student ID #${sid}.`);
    renderTable();
  } catch (err) {
    showToast(`Lookup error: ${err.message}`, "error");
  }
}

async function saveStudent(payload, mode) {
  const params = new URLSearchParams({
    Sid: String(payload.sid),
    Sname: payload.sname,
    Course: payload.course,
    Fees: String(payload.fees),
    Mobile: payload.mobile,
  });
  const method = mode === "edit" ? "PUT" : "POST";
  const response = await fetch(`${API_BASE}?${params.toString()}`, { method });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(text || `${method} failed (${response.status})`);
  }
  return text;
}

async function patchStudent(sid, course, fees) {
  const params = new URLSearchParams({
    Sid: String(sid),
    Course: course,
    Fees: String(fees),
  });
  const response = await fetch(`${API_BASE}?${params.toString()}`, {
    method: "PATCH",
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(text || `PATCH failed (${response.status})`);
  }
  return text;
}

async function removeStudent(sid) {
  const response = await fetch(`${API_BASE}/${encodeURIComponent(sid)}`, {
    method: "DELETE",
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(text || `DELETE failed (${response.status})`);
  }
  return text;
}

// Modal openers
function openCreateModal() {
  state.modalMode = "create";
  studentModalTitle.textContent = "Add Student";
  studentSubmitBtn.textContent = "Add Student";
  studentFormError.classList.add("hidden");

  fieldSid.disabled = false;
  fieldSid.value = "";
  fieldSname.value = "";
  fieldCourse.value = "";
  fieldFees.value = "";
  fieldMobile.value = "";

  showModal(studentModal);
  fieldSid.focus();
}

function openEditModal(student) {
  state.modalMode = "edit";
  studentModalTitle.textContent = `Edit Student #${student.sid}`;
  studentSubmitBtn.textContent = "Save Changes";
  studentFormError.classList.add("hidden");

  fieldSid.disabled = true;
  fieldSid.value = String(student.sid);
  fieldSname.value = String(student.sname ?? "");
  fieldCourse.value = normalizeCourse(student.course);
  fieldFees.value = String(student.fees ?? "");
  fieldMobile.value = String(student.mobile ?? "");

  showModal(studentModal);
  fieldSname.focus();
}

function openPatchModal(student) {
  patchFormError.classList.add("hidden");
  patchSid.value = String(student.sid);
  patchStudentLabel.textContent = `${student.sname} (#${student.sid})`;
  patchCourse.value = normalizeCourse(student.course);
  patchFees.value = String(student.fees ?? "");
  showModal(patchModal);
  patchCourse.focus();
}

function openDeleteModal(student) {
  state.pendingDeleteStudent = student;
  deleteStudentLabel.textContent = `${student.sname} (#${student.sid})`;
  showModal(deleteModal);
}

// Event listeners
refreshBtn.addEventListener("click", () => loadStudents());
addStudentBtn.addEventListener("click", openCreateModal);
searchInput.addEventListener("input", renderTable);
courseFilter.addEventListener("change", renderTable);

lookupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const sid = Number(lookupIdInput.value);
  if (!Number.isInteger(sid) || sid <= 0) {
    showToast("Enter a valid positive Student ID to look up.", "error");
    return;
  }
  lookupStudentById(sid);
});

clearLookupBtn.addEventListener("click", () => loadStudents({ silent: true }));

tableBody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const sid = Number(btn.dataset.sid);
  const student = state.students.find((s) => Number(s.sid) === sid);
  if (!student) return;

  const action = btn.dataset.action;
  if (action === "edit") openEditModal(student);
  else if (action === "patch") openPatchModal(student);
  else if (action === "delete") openDeleteModal(student);
});

studentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    sid: Number(fieldSid.value),
    sname: fieldSname.value.trim(),
    course: fieldCourse.value,
    fees: Number(fieldFees.value),
    mobile: fieldMobile.value.trim(),
  };

  const validationError = validateStudentFields(payload);
  if (validationError) {
    studentFormError.textContent = validationError;
    studentFormError.classList.remove("hidden");
    return;
  }

  studentFormError.classList.add("hidden");
  studentSubmitBtn.disabled = true;

  try {
    const msg = await saveStudent(payload, state.modalMode);
    hideModal(studentModal);
    showToast(msg || "Saved successfully.", "success");
    await loadStudents({ silent: true });
  } catch (err) {
    studentFormError.textContent = err.message;
    studentFormError.classList.remove("hidden");
  } finally {
    studentSubmitBtn.disabled = false;
  }
});

patchForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const sid = Number(patchSid.value);
  const course = patchCourse.value;
  const fees = Number(patchFees.value);

  if (!ALLOWED_COURSES.includes(course)) {
    patchFormError.textContent = `Course must be one of: ${ALLOWED_COURSES.join(", ")}.`;
    patchFormError.classList.remove("hidden");
    return;
  }
  if (!Number.isInteger(fees) || fees <= 0) {
    patchFormError.textContent = "Fees must be a positive whole number (> 0).";
    patchFormError.classList.remove("hidden");
    return;
  }

  patchFormError.classList.add("hidden");
  patchSubmitBtn.disabled = true;

  try {
    const msg = await patchStudent(sid, course, fees);
    hideModal(patchModal);
    showToast(msg || "Updated successfully.", "success");
    await loadStudents({ silent: true });
  } catch (err) {
    patchFormError.textContent = err.message;
    patchFormError.classList.remove("hidden");
  } finally {
    patchSubmitBtn.disabled = false;
  }
});

confirmDeleteBtn.addEventListener("click", async () => {
  if (!state.pendingDeleteStudent) return;
  const sid = Number(state.pendingDeleteStudent.sid);
  confirmDeleteBtn.disabled = true;

  try {
    const msg = await removeStudent(sid);
    hideModal(deleteModal);
    state.pendingDeleteStudent = null;
    showToast(msg || "Deleted successfully.", "success");
    await loadStudents({ silent: true });
  } catch (err) {
    showToast(`Delete failed: ${err.message}`, "error");
  } finally {
    confirmDeleteBtn.disabled = false;
  }
});

// Close modal triggers
document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const modal = document.getElementById(btn.dataset.closeModal);
    if (modal) hideModal(modal);
  });
});

[studentModal, patchModal, deleteModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) hideModal(modal);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    [studentModal, patchModal, deleteModal].forEach(hideModal);
  }
});

// Initial load
loadStudents();
