const token = localStorage.getItem('token');
if (!token || localStorage.getItem('role') !== 'ADMIN') window.location.href = '/login.html';

const headers = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token };

function logout() {
    localStorage.clear();
    window.location.href = '/login.html';
}

function showStatus(msg, color) {
    const el = document.getElementById('statusMsg');
    el.textContent = msg;
    el.style.color = color || 'green';
    setTimeout(() => el.textContent = '', 3000);
}

async function loadDashboard() {
    const res = await fetch('/api/admin/dashboard', { headers });
    const data = await res.json();
    document.getElementById('totalBatches').textContent = data.totalBatches;
    document.getElementById('activeBatches').textContent = data.activeBatches;
    document.getElementById('completedBatches').textContent = data.completedBatches;
    document.getElementById('totalTrainers').textContent = data.totalTrainers;
}

async function loadBatchProgress() {
    const res = await fetch('/api/admin/batch-progress', { headers });
    const list = await res.json();
    const container = document.getElementById('batchProgressList');
    container.innerHTML = list.length === 0
        ? '<p>No batches yet.</p>'
        : list.map(b => `
        <div class="progress-bar-container">
            <div class="progress-label">
                <span>${b.batchName} <span class="badge badge-${b.status.toLowerCase().replace(' ', '-')}">${b.status}</span></span>
                <span>${b.progress.toFixed(1)}%</span>
            </div>
            <progress value="${b.progress}" max="100"></progress>
        </div>
    `).join('');
}

async function loadUsers() {
    const res = await fetch('/api/admin/users', { headers });
    const users = await res.json();
    document.getElementById('usersBody').innerHTML = users.map(u => `
        <tr>
            <td>${u.id}</td>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.role}</td>
            <td><button onclick="deleteUser(${u.id})">Delete</button></td>
        </tr>
    `).join('');
}

async function loadBatches() {
    const res = await fetch('/api/admin/batches', { headers });
    const batches = await res.json();
    document.getElementById('batchesBody').innerHTML = batches.length === 0
        ? '<tr><td colspan="5">No batches yet.</td></tr>'
        : batches.map(b => `
        <tr>
            <td>${b.id}</td>
            <td>${b.batchName}</td>
            <td>${b.trainer ? b.trainer.name : '-'}</td>
            <td><span class="badge badge-${b.status ? b.status.toLowerCase() : ''}">${b.status || '-'}</span></td>
            <td>
                <progress value="${b.progressPercentage}" max="100"></progress>
                ${b.progressPercentage.toFixed(1)}%
            </td>
        </tr>
    `).join('');
}

function showCreateUserForm() {
    const form = document.getElementById('createUserForm');
    form.style.display = form.style.display === 'none' ? 'flex' : 'none';
}

async function createUser() {
    const name = document.getElementById('newName').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;
    if (!name || !email || !password) { showStatus('Please fill all fields.', 'red'); return; }
    const user = { name, email, password, role: document.getElementById('newRole').value };
    const res = await fetch('/api/admin/create-user', { method: 'POST', headers, body: JSON.stringify(user) });
    if (res.ok) {
        showStatus('User created successfully!');
        document.getElementById('createUserForm').style.display = 'none';
        document.getElementById('newName').value = '';
        document.getElementById('newEmail').value = '';
        document.getElementById('newPassword').value = '';
        loadUsers();
        loadDashboard();
    } else {
        showStatus('Failed to create user.', 'red');
    }
}

async function deleteUser(id) {
    const res = await fetch(`/api/admin/delete-user/${id}`, { method: 'DELETE', headers });
    if (res.ok) {
        showStatus('User deleted.');
        loadUsers();
        loadDashboard();
    } else {
        showStatus('Failed to delete user.', 'red');
    }
}

loadDashboard();
loadBatchProgress();
loadUsers();
loadBatches();
