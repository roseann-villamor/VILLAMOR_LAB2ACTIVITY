let users = [
    { username: "Admin User", email: "admin@example.com", role: "Admin", verified: true }
];
let currentUser = null;
let pendingUser = null;
let departments = [
  { id: 1, name: "Engineering", description: "Software team" },
  { id: 2, name: "HR", description: "Human Resources" }
];
let employees = []; 
let requests = []; 
let deptModal;
let requestModal;

window.addEventListener('DOMContentLoaded', () => {
  deptModal = new bootstrap.Modal(document.getElementById('deptModal'));
  requestModal = new bootstrap.Modal(document.getElementById('requestModal'));
  renderDepartments();
  renderAccounts();
  renderEmployees();
});

function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id)?.classList.add("active");
}

function updateNavbar() {
  document.querySelectorAll(".role-logged-in").forEach(e => e.classList.toggle("d-none", !currentUser));
  document.querySelectorAll(".role-logged-out").forEach(e => e.classList.toggle("d-none", !!currentUser));
  if (!currentUser) return;
  document.getElementById("navbarDropdown").textContent = currentUser.username;
  const isAdmin = currentUser.role === "Admin";
  document.querySelectorAll(".role-admin").forEach(e => e.classList.toggle("d-none", !isAdmin));
}

/* --- REQUEST FUNCTIONS --- */
function openRequestModal() {
  const container = document.getElementById('items-container');
  container.innerHTML = ''; 
  addRequestItemRow(true); 
  requestModal.show();
}

function addRequestItemRow(isFirst = false) {
  const container = document.getElementById('items-container');
  const row = document.createElement('div');
  row.className = 'row g-2 item-row align-items-center';
  row.innerHTML = `
    <div class="col-7">
      <input type="text" class="form-control item-name" placeholder="Item name">
    </div>
    <div class="col-3">
      <input type="number" class="form-control item-qty" value="1">
    </div>
    <div class="col-2 text-end">
      ${isFirst 
        ? `<button type="button" class="btn btn-outline-secondary w-100" onclick="addRequestItemRow(false)">+</button>` 
        : `<button type="button" class="btn btn-outline-danger w-100" onclick="this.closest('.row').remove()">×</button>`
      }
    </div>
  `;
  container.appendChild(row);
}

function submitRequest() {
  const type = document.getElementById('req-type').value;
  const itemRows = document.querySelectorAll('.item-row');
  const items = [];

  itemRows.forEach(row => {
      const name = row.querySelector('.item-name').value;
      const qty = row.querySelector('.item-qty').value;
      if(name) items.push(`${qty}x ${name}`);
  });

  if(items.length === 0) return alert("Please add at least one item.");

  requests.push({
      type: type,
      items: items.join(', '),
      status: 'Pending'
  });

  alert("Request Submitted Successfully!");
  requestModal.hide();
  renderRequests();
}

function renderRequests() {
  const list = document.getElementById("requests-list");
  const container = document.getElementById("requests-list-container");
  const emptyState = document.getElementById("requests-empty-state");

  if (requests.length === 0) {
    container.classList.add("d-none");
    emptyState.classList.remove("d-none");
    return;
  }

  container.classList.remove("d-none");
  emptyState.classList.add("d-none");
  list.innerHTML = "";

  requests.forEach(req => {
    list.innerHTML += `
      <tr>
        <td>${req.type}</td>
        <td>${req.items}</td>
        <td><span class="badge bg-warning text-dark">${req.status}</span></td>
      </tr>`;
  });
}

/* --- PROFILE FUNCTIONS --- */
function updateProfileUI() {
  if (!currentUser) return;
  document.getElementById("profile-name").textContent = currentUser.username;
  document.getElementById("profile-email").textContent = currentUser.email;
  document.getElementById("profile-role").textContent = currentUser.role;
}

function toggleProfileEdit(isEditing) {
  document.getElementById("profile-view-mode").style.display = isEditing ? "none" : "block";
  document.getElementById("profile-edit-mode").style.display = isEditing ? "block" : "none";
  if (isEditing) {
    document.getElementById("edit-username").value = currentUser.username;
    document.getElementById("edit-email").value = currentUser.email;
    document.getElementById("edit-role").value = currentUser.role;
  }
}

function saveProfile(e) {
  e.preventDefault();
  currentUser.username = document.getElementById("edit-username").value;
  currentUser.email = document.getElementById("edit-email").value;
  currentUser.role = document.getElementById("edit-role").value;
  updateProfileUI();
  updateNavbar();
  toggleProfileEdit(false);
}

/* --- ACCOUNTS FUNCTIONS --- */
function renderAccounts() {
  const list = document.getElementById("accounts-list");
  list.innerHTML = "";
  users.forEach((acc, index) => {
      list.innerHTML += `
          <tr>
              <td>${acc.username}</td>
              <td>${acc.email}</td>
              <td>${acc.role}</td>
              <td>${acc.verified ? '<span class="text-success">✅</span>' : '❌'}</td>
              <td>
                  <button class="btn btn-sm btn-outline-primary" onclick="editAccount(${index})">Edit</button>
                  <button class="btn btn-sm btn-outline-warning" style="color: #ffc107; border-color: #ffc107;" onclick="alert('Reset link sent!')">Reset Password</button>
                  <button class="btn btn-sm btn-outline-danger" onclick="deleteAccount(${index})">Delete</button>
              </td>
          </tr>`;
  });
}

function prepareAddAccount() {
  document.getElementById("account-form").reset();
  document.getElementById("acc-id").value = "";
  document.getElementById("account-form-container").classList.remove("d-none");
  window.scrollTo(0, document.body.scrollHeight);
}

function hideAccountForm() {
  document.getElementById("account-form-container").classList.add("d-none");
}

function editAccount(index) {
  const acc = users[index];
  const names = acc.username.split(" ");
  document.getElementById("acc-id").value = index;
  document.getElementById("acc-fname").value = names[0] || "";
  document.getElementById("acc-lname").value = names.slice(1).join(" ") || "";
  document.getElementById("acc-email").value = acc.email;
  document.getElementById("acc-role").value = acc.role;
  document.getElementById("acc-verified").checked = acc.verified;
  document.getElementById("account-form-container").classList.remove("d-none");
  window.scrollTo(0, document.body.scrollHeight);
}

function saveAccount(e) {
  e.preventDefault();
  const id = document.getElementById("acc-id").value;
  const fname = document.getElementById("acc-fname").value;
  const lname = document.getElementById("acc-lname").value;
  
  const accData = {
      username: `${fname} ${lname}`.trim(),
      email: document.getElementById("acc-email").value,
      role: document.getElementById("acc-role").value,
      verified: document.getElementById("acc-verified").checked
  };

  if (id !== "") users[id] = accData;
  else users.push(accData);
  
  renderAccounts();
  hideAccountForm();
}

function deleteAccount(index) {
  if(confirm("Delete this account?")) {
      users.splice(index, 1);
      renderAccounts();
  }
}

/* --- EMPLOYEE FUNCTIONS --- */
function renderEmployees() {
  const list = document.getElementById("employees-list");
  if (employees.length === 0) {
    list.innerHTML = `<tr><td colspan="5" class="py-3 text-muted">No employees.</td></tr>`;
    return;
  }
  list.innerHTML = "";
  employees.forEach((emp, index) => {
    list.innerHTML += `
      <tr>
        <td>${emp.empId}</td>
        <td>${emp.email.split('@')[0]}</td>
        <td>${emp.position}</td>
        <td>${emp.dept}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editEmployee(${index})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteEmployee(${index})">Delete</button>
        </td>
      </tr>`;
  });
}

function prepareAddEmployee() {
  document.getElementById("employee-form").reset();
  document.getElementById("emp-internal-idx").value = "";
  const deptSelect = document.getElementById("emp-dept");
  deptSelect.innerHTML = departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('');
  document.getElementById("employee-form-container").classList.remove("d-none");
  window.scrollTo(0, document.body.scrollHeight);
}

function hideEmployeeForm() {
  document.getElementById("employee-form-container").classList.add("d-none");
}

function saveEmployee(e) {
  e.preventDefault();
  const idx = document.getElementById("emp-internal-idx").value;
  const data = {
    empId: document.getElementById("emp-id").value,
    email: document.getElementById("emp-email").value,
    position: document.getElementById("emp-pos").value,
    dept: document.getElementById("emp-dept").value,
    hireDate: document.getElementById("emp-date").value
  };
  if (idx !== "") employees[idx] = data;
  else employees.push(data);
  renderEmployees();
  hideEmployeeForm();
}

function editEmployee(index) {
  const emp = employees[index];
  prepareAddEmployee();
  document.getElementById("emp-internal-idx").value = index;
  document.getElementById("emp-id").value = emp.empId;
  document.getElementById("emp-email").value = emp.email;
  document.getElementById("emp-pos").value = emp.position;
  document.getElementById("emp-dept").value = emp.dept;
  document.getElementById("emp-date").value = emp.hireDate;
}

function deleteEmployee(index) {
  if(confirm("Delete this employee?")) {
    employees.splice(index, 1);
    renderEmployees();
  }
}

/* --- DEPT FUNCTIONS --- */
function renderDepartments() {
  const list = document.getElementById("departments-list");
  list.innerHTML = "";
  departments.forEach(dept => {
    list.innerHTML += `
      <tr>
        <td class="fw-bold">${dept.name}</td>
        <td>${dept.description}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary" onclick="editDept(${dept.id})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteDept(${dept.id})">Delete</button>
        </td>
      </tr>`;
  });
}

function openDepartmentModal() {
  document.getElementById("edit-dept-id").value = "";
  document.getElementById("dept-name").value = "";
  document.getElementById("dept-desc").value = "";
  document.getElementById("deptModalLabel").textContent = "Add Department";
  deptModal.show();
}

function saveDepartment() {
  const id = document.getElementById("edit-dept-id").value;
  const name = document.getElementById("dept-name").value;
  const desc = document.getElementById("dept-desc").value;
  if (id) {
    const idx = departments.findIndex(d => d.id == id);
    departments[idx] = { id, name, description: desc };
  } else {
    departments.push({ id: Date.now(), name, description: desc });
  }
  renderDepartments();
  deptModal.hide();
}

function editDept(id) {
  const dept = departments.find(d => d.id == id);
  document.getElementById("edit-dept-id").value = dept.id;
  document.getElementById("dept-name").value = dept.name;
  document.getElementById("dept-desc").value = dept.description;
  deptModal.show();
}

function deleteDept(id) {
  departments = departments.filter(d => d.id != id);
  renderDepartments();
}

/* --- AUTH --- */
function registerUser(e) {
  e.preventDefault();
  const user = {
    username: document.getElementById("reg-username").value,
    email: document.getElementById("reg-email").value,
    role: document.getElementById("reg-role").value,
    verified: false
  };
  users.push(user);
  pendingUser = user;
  document.getElementById("verify-email-text").textContent = user.email;
  showPage("verify-email-page");
}

function simulateVerification() {
  pendingUser.verified = true;
  showPage("login-page");
}

function loginUser(e) {
  e.preventDefault();
  const user = users.find(u => u.username === document.getElementById("login-username").value);
  if (!user) return alert("Invalid credentials");
  currentUser = user;
  updateNavbar();
  updateProfileUI();
  showPage("home-page");
}

function logoutUser() {
  currentUser = null;
  updateNavbar();
  showPage("home-page");
}

/* --- ROUTER --- */
document.addEventListener("click", e => {
  if (!e.target.matches("a")) return;
  const href = e.target.getAttribute("href");
  if (!href?.startsWith("#/")) return;
  e.preventDefault();
  if (href === "#/logout") return logoutUser();
  const routes = {
    "#/home": "home-page",
    "#/login": "login-page",
    "#/register": "register-page",
    "#/profile": "profile-page",
    "#/my-requests": "my-requests-page",
    "#/employees": "employees-page",
    "#/accounts": "accounts-page",
    "#/departments": "departments-page"
  };
  if (routes[href]) showPage(routes[href]);
  if (href === "#/accounts") renderAccounts();
  if (href === "#/employees") renderEmployees();
  if (href === "#/profile") updateProfileUI();
  if (href === "#/my-requests") renderRequests();
});