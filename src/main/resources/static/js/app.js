const API = "/api/v1";
const diseases = ["Fever", "Diabetes", "Asthma", "Heart Disease", "Hypertension", "Blood Pressure", "Migraine", "Arthritis", "Infection", "Anemia", "Allergy", "Other"];
let doctors = [];
let patients = [];
let currentReport = [];
let authMode = "login";
let editingId = null;

const $ = (id) => document.getElementById(id);
const patientModal = () => bootstrap.Modal.getOrCreateInstance($("patientModal"));
const deleteModal = () => bootstrap.Modal.getOrCreateInstance($("deleteModal"));

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function showAlert(target, message, type = "danger") {
  $(target).innerHTML = `<div class="alert alert-${type} py-2">${escapeHtml(message)}</div>`;
}
function clearAlert(target) { $(target).innerHTML = ""; }

async function api(url, options = {}) {
  const config = {...options, headers: {...(options.body ? {"Content-Type":"application/json"} : {}), ...(options.headers || {})}, credentials:"same-origin"};
  const response = await fetch(url, config);
  if (response.status === 204) {
    if (!response.ok) throw new Error("Request failed");
    return null;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !url.includes("/auth/")) showAuth();
    const details = data.errors ? Object.values(data.errors).join(". ") : data.message;
    throw new Error(details || `Request failed (${response.status})`);
  }
  return data;
}

function showAuth() {
  $("authScreen").classList.remove("d-none");
  $("appScreen").classList.add("d-none");
  $("authPassword").value = "";
}
function showApp(username) {
  $("authScreen").classList.add("d-none");
  $("appScreen").classList.remove("d-none");
  $("sideUsername").textContent = username || "Admin";
  loadAll();
}
function setAuthMode(mode) {
  authMode = mode;
  const registering = mode === "register";
  $("authTitle").textContent = registering ? "Create administrator account" : "Hospital admin login";
  $("authSubmit").textContent = registering ? "Create account" : "Login";
  $("authSwitchText").textContent = registering ? "Already registered?" : "New to CarePoint?";
  $("toggleAuth").textContent = registering ? "Login" : "Create account";
  $("authPassword").autocomplete = registering ? "new-password" : "current-password";
  clearAlert("authAlert");
}

$("toggleAuth").addEventListener("click", () => setAuthMode(authMode === "login" ? "register" : "login"));
$("authForm").addEventListener("submit", async event => {
  event.preventDefault();
  clearAlert("authAlert");
  const payload = {username:$("authUsername").value.trim(), password:$("authPassword").value};
  try {
    const result = await api(`${API}/auth/${authMode}`, {method:"POST", body:JSON.stringify(payload)});
    showApp(result.username);
  } catch (error) { showAlert("authAlert", error.message); }
});

$("logoutBtn").addEventListener("click", async () => {
  try { await api(`${API}/auth/logout`, {method:"POST"}); } catch (_) {}
  showAuth();
});
$("mobileMenu").addEventListener("click", () => $("sidebar").classList.toggle("open"));

document.querySelectorAll(".side-link[data-page]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});
document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.go)));

function navigate(page) {
  document.querySelectorAll(".page-section").forEach(section => section.classList.add("d-none"));
  $(`page-${page}`).classList.remove("d-none");
  document.querySelectorAll(".side-link[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  $("sidebar").classList.remove("open");
  if (page === "reports") loadDoctorCounts();
  if (page === "doctors") renderDoctors();
}

async function loadAll() {
  try {
    const [summary, patientData, doctorData] = await Promise.all([
      api(`${API}/dashboard/summary`), api(`${API}/patients`), api(`${API}/doctors`)
    ]);
    patients = patientData;
    doctors = doctorData;
    $("totalPatients").textContent = summary.totalPatients ?? 0;
    $("totalDoctors").textContent = summary.totalDoctors ?? 0;
    $("todayAdmissions").textContent = summary.todayAdmissions ?? 0;
    populateDropdowns();
    renderPatients();
    renderRecentPatients();
    renderDoctors();
  } catch (error) { showAlert("globalAlert", error.message); }
}

function populateDropdowns() {
  const doctorOptions = doctors.map(d => `<option value="${escapeHtml(d.doctorName)}">${escapeHtml(d.doctorName)} — ${escapeHtml(d.specialization)}</option>`).join("");
  $("assignedDoctor").innerHTML = `<option value="">Select available doctor</option>${doctorOptions}`;
  $("doctorFilter").innerHTML = `<option value="">All doctors</option>${doctors.map(d => `<option value="${escapeHtml(d.doctorName)}">${escapeHtml(d.doctorName)}</option>`).join("")}`;
  $("reportDoctor").innerHTML = `<option value="">Select doctor</option>${doctors.map(d => `<option value="${escapeHtml(d.doctorName)}">${escapeHtml(d.doctorName)}</option>`).join("")}`;
  const diseaseOptions = diseases.map(d => `<option>${escapeHtml(d)}</option>`).join("");
  $("ailment").innerHTML = `<option value="">Select disease or ailment</option>${diseaseOptions}`;
  $("reportAilment").innerHTML = `<option value="">Select ailment</option>${diseaseOptions}`;
}

function patientRow(p, actions = true) {
  const actionCell = actions ? `<td class="text-end"><button class="action-btn" data-edit="${p.patientId}">Edit</button><button class="action-btn delete" data-delete="${p.patientId}">Delete</button></td>` : "";
  return `<tr><td>#${p.patientId}</td><td><div class="patient-name">${escapeHtml(p.patientName)}</div><div class="patient-sub">Patient ID ${p.patientId}</div></td><td>${p.age} / ${escapeHtml(p.gender)}</td><td>${escapeHtml(p.admissionDate)}</td><td>${escapeHtml(p.ailment)}</td><td>${escapeHtml(p.assignedDoctor)}</td>${actionCell}</tr>`;
}
function renderPatients() {
  const term = $("quickSearch").value.trim().toLowerCase();
  const gender = $("genderFilter").value;
  const doctor = $("doctorFilter").value;
  const filtered = patients.filter(p => {
    const text = `${p.patientName} ${p.ailment} ${p.assignedDoctor} ${p.patientId}`.toLowerCase();
    return (!term || text.includes(term)) && (!gender || p.gender === gender) && (!doctor || p.assignedDoctor === doctor);
  });
  $("patientTable").innerHTML = filtered.length ? filtered.map(p => patientRow(p)).join("") : `<tr><td colspan="7" class="empty-state">No matching patient records found.</td></tr>`;
  $("recordCount").textContent = `${filtered.length} records`;
}
function renderRecentPatients() {
  const recent = [...patients].sort((a,b) => b.patientId - a.patientId).slice(0,5);
  $("recentPatients").innerHTML = recent.length ? recent.map(p => `<tr><td><div class="patient-name">${escapeHtml(p.patientName)}</div><div class="patient-sub">#${p.patientId}</div></td><td>${p.age} / ${escapeHtml(p.gender)}</td><td>${escapeHtml(p.admissionDate)}</td><td>${escapeHtml(p.ailment)}</td><td>${escapeHtml(p.assignedDoctor)}</td></tr>`).join("") : `<tr><td colspan="5" class="empty-state">No patient records yet. Register your first patient.</td></tr>`;
}
function renderDoctors() {
  $("doctorCards").innerHTML = doctors.length ? doctors.map(d => `<div class="col-12 col-sm-6 col-xl-4"><div class="doctor-card"><div class="doctor-avatar">⚕</div><h3>${escapeHtml(d.doctorName)}</h3><p>${escapeHtml(d.specialization)}</p><div class="mt-3"><span class="badge-soft">Available</span></div></div></div>`).join("") : `<div class="col-12"><div class="empty-state">No available doctors.</div></div>`;
}

$("addPatientBtn").addEventListener("click", openAddPatient);
$("dashboardAddPatient").addEventListener("click", openAddPatient);
$("refreshBtn").addEventListener("click", loadAll);
$("quickSearch").addEventListener("input", renderPatients);
$("genderFilter").addEventListener("change", renderPatients);
$("doctorFilter").addEventListener("change", renderPatients);

function openAddPatient() {
  editingId = null;
  $("patientForm").reset();
  $("patientId").value = "";
  $("modalTitle").textContent = "Register new patient";
  $("saveBtn").textContent = "Save patient";
  clearAlert("formAlert");
  patientModal().show();
}
$("patientTable").addEventListener("click", async event => {
  const edit = event.target.closest("[data-edit]");
  const del = event.target.closest("[data-delete]");
  if (edit) {
    const p = patients.find(item => item.patientId === Number(edit.dataset.edit));
    if (!p) return;
    editingId = p.patientId;
    $("patientId").value = p.patientId;
    $("patientName").value = p.patientName;
    $("age").value = p.age;
    $("gender").value = p.gender;
    $("admissionDate").value = p.admissionDate;
    $("ailment").value = p.ailment;
    $("assignedDoctor").value = p.assignedDoctor;
    $("modalTitle").textContent = "Update patient record";
    $("saveBtn").textContent = "Update patient";
    clearAlert("formAlert");
    patientModal().show();
  }
  if (del) {
    const p = patients.find(item => item.patientId === Number(del.dataset.delete));
    if (!p) return;
    $("deletePatientName").textContent = p.patientName;
    $("confirmDeleteBtn").dataset.id = p.patientId;
    deleteModal().show();
  }
});

$("patientName").addEventListener("input", event => {
  const input = event.target;
  const start = input.selectionStart;
  input.value = input.value.replace(/[0-9]/g, "");
  input.setSelectionRange(Math.min(start, input.value.length), Math.min(start, input.value.length));
});

$("patientForm").addEventListener("submit", async event => {
  event.preventDefault();
  clearAlert("formAlert");
  const payload = {
    patientName:$("patientName").value.trim(),
    age:Number($("age").value),
    gender:$("gender").value,
    admissionDate:$("admissionDate").value,
    ailment:$("ailment").value,
    assignedDoctor:$("assignedDoctor").value
  };
  if (!/^[A-Za-z]+([ .'-][A-Za-z]+)*$/.test(payload.patientName)) {
    showAlert("formAlert", "Patient name must contain letters only. Numbers are not accepted."); return;
  }
  if (!Number.isInteger(payload.age) || payload.age < 0 || payload.age > 120) {
    showAlert("formAlert", "Age must be a whole number between 0 and 120."); return;
  }
  if (!payload.admissionDate || payload.admissionDate > new Date().toISOString().slice(0,10)) {
    showAlert("formAlert", "Please select a valid admission date (today or earlier)."); return;
  }
  try {
    await api(editingId ? `${API}/patients/${editingId}` : `${API}/patients`, {
      method:editingId ? "PUT" : "POST", body:JSON.stringify(payload)
    });
    patientModal().hide();
    showAlert("globalAlert", editingId ? "Patient record updated successfully." : "Patient registered successfully.", "success");
    await loadAll();
  } catch (error) { showAlert("formAlert", error.message); }
});

$("confirmDeleteBtn").addEventListener("click", async event => {
  const id = event.currentTarget.dataset.id;
  try {
    await api(`${API}/patients/${id}`, {method:"DELETE"});
    deleteModal().hide();
    showAlert("globalAlert", "Patient record deleted successfully.", "success");
    await loadAll();
  } catch (error) { showAlert("globalAlert", error.message); }
});

async function loadDoctorCounts() {
  try {
    const counts = await api(`${API}/patients/reports/doctor-counts`);
    const entries = Object.entries(counts);
    $("doctorCounts").innerHTML = entries.length ? entries.map(([name,count]) => `<div class="doctor-count-item"><span>${escapeHtml(name)}</span><strong>${count} patients</strong></div>`).join("") : "No assigned patient records yet.";
  } catch (error) { $("doctorCounts").textContent = error.message; }
}

function renderReport(rows, title, subtitle) {
  currentReport = rows;
  $("reportTitle").textContent = title;
  $("reportSubtitle").textContent = subtitle;
  $("reportCount").textContent = `${rows.length} records`;
  $("reportResults").innerHTML = rows.length ? rows.map(p => patientRow(p, false)).join("") : `<tr><td colspan="6" class="empty-state">No matching patient records found.</td></tr>`;
}
$("dateReportBtn").addEventListener("click", async () => {
  const start = $("reportStart").value, end = $("reportEnd").value;
  if (!start || !end || end < start) { showAlert("globalAlert", "Please select a valid start and end date."); return; }
  try {
    const params = new URLSearchParams({start,end});
    const rows = await api(`${API}/patients/reports/admissions?${params}`);
    renderReport(rows, "Admission date report", `${start} to ${end}`);
  } catch (error) { showAlert("globalAlert", error.message); }
});
$("ailmentReportBtn").addEventListener("click", async () => {
  const ailment = $("reportAilment").value;
  if (!ailment) { showAlert("globalAlert", "Please select an ailment."); return; }
  try {
    const params = new URLSearchParams({ailment});
    const rows = await api(`${API}/patients/reports/ailment?${params}`);
    renderReport(rows, `Ailment report: ${ailment}`, "Patients matching the selected ailment.");
  } catch (error) { showAlert("globalAlert", error.message); }
});
$("doctorReportBtn").addEventListener("click", async () => {
  const doctor = $("reportDoctor").value;
  if (!doctor) { showAlert("globalAlert", "Please select a doctor."); return; }
  try {
    const params = new URLSearchParams({doctor});
    const rows = await api(`${API}/patients/reports/doctor?${params}`);
    renderReport(rows, `Doctor report: ${doctor}`, "Patients assigned to the selected doctor.");
  } catch (error) { showAlert("globalAlert", error.message); }
});
$("printReportBtn").addEventListener("click", () => {
  if (!currentReport.length) { showAlert("globalAlert", "Generate a report before printing."); return; }
  window.print();
});

async function initialize() {
  try {
    const user = await api(`${API}/auth/me`);
    showApp(user.username);
  } catch (_) { showAuth(); }
}
initialize();
