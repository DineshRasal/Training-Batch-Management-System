const token = localStorage.getItem('token');
if (!token || localStorage.getItem('role') !== 'TRAINER') window.location.href = '/login.html';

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

async function createBatch() {
    const batch = {
        batchName: document.getElementById('batchName').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        status: document.getElementById('batchStatus').value
    };
    const res = await fetch('/api/trainer/create-batch', { method: 'POST', headers, body: JSON.stringify(batch) });
    if (res.ok) {
        showStatus('Batch created successfully!');
        document.getElementById('batchName').value = '';
        loadMyBatches();
    } else {
        showStatus('Failed to create batch.', 'red');
    }
}

async function loadMyBatches() {
    const res = await fetch('/api/trainer/all-batches', { headers });
    if (!res.ok) return;
    const batches = await res.json();
    document.getElementById('myBatches').innerHTML = batches.length === 0
        ? '<p>No batches found.</p>'
        : batches.map(b => `
        <div class="progress-bar-container">
            <div class="progress-label">
                <strong>${b.batchName}</strong> (ID: ${b.id})
                <span class="badge badge-${b.status ? b.status.toLowerCase() : ''}">${b.status || '-'}</span>
                <span>${b.progressPercentage.toFixed(1)}%</span>
            </div>
            <progress value="${b.progressPercentage}" max="100"></progress>
        </div>
    `).join('');
}

async function addActivity() {
    const batchId = document.getElementById('actBatchId').value;
    if (!batchId) { showStatus('Please enter a Batch ID.', 'red'); return; }
    const activity = {
        batch: { id: parseInt(batchId) },
        type: document.getElementById('actType').value,
        description: document.getElementById('actDesc').value,
        date: document.getElementById('actDate').value
    };
    const res = await fetch('/api/trainer/add-activity', { method: 'POST', headers, body: JSON.stringify(activity) });
    if (res.ok) {
        showStatus('Activity added!');
        document.getElementById('actDesc').value = '';
    } else {
        showStatus('Failed to add activity.', 'red');
    }
}

async function addTopic() {
    const batchId = document.getElementById('topicBatchId').value;
    if (!batchId) { showStatus('Please enter a Batch ID.', 'red'); return; }
    const topic = {
        batch: { id: parseInt(batchId) },
        topicName: document.getElementById('topicName').value,
        description: document.getElementById('topicDesc').value,
        completed: false
    };
    const res = await fetch('/api/trainer/add-topic', { method: 'POST', headers, body: JSON.stringify(topic) });
    if (res.ok) {
        showStatus('Topic added!');
        document.getElementById('topicName').value = '';
        document.getElementById('topicDesc').value = '';
        loadMyBatches();
    } else {
        showStatus('Failed to add topic.', 'red');
    }
}

async function loadTopics() {
    const batchId = document.getElementById('viewTopicBatchId').value;
    if (!batchId) { showStatus('Please enter a Batch ID.', 'red'); return; }
    const res = await fetch(`/api/trainer/topics/${batchId}`, { headers });
    if (!res.ok) { showStatus('Failed to load topics.', 'red'); return; }
    const topics = await res.json();
    document.getElementById('topicsList').innerHTML = topics.length === 0
        ? '<p>No topics found for this batch.</p>'
        : topics.map(t => `
        <div class="topic-item ${t.completed ? 'completed' : ''}">
            <span>${t.topicName} - ${t.description || ''}</span>
            ${!t.completed
                ? `<button onclick="completeTopic(${t.id})">Mark Complete</button>`
                : `<span style="color:green">✓ Completed ${t.completionDate || ''}</span>`
            }
        </div>
    `).join('');
}

async function completeTopic(id) {
    const res = await fetch(`/api/trainer/complete-topic/${id}`, { method: 'PUT', headers });
    if (res.ok) {
        showStatus('Topic marked as completed!');
        loadTopics();
        loadMyBatches();
    } else {
        showStatus('Failed to complete topic.', 'red');
    }
}

async function sendNotification() {
    const batchId = document.getElementById('notifBatchId').value;
    const message = document.getElementById('notifMessage').value;
    if (!batchId || !message) { showStatus('Please fill Batch ID and message.', 'red'); return; }
    const res = await fetch(`/api/trainer/send-notification/${batchId}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(message)
    });
    if (res.ok) {
        showStatus('Notification sent!');
        document.getElementById('notifMessage').value = '';
    } else {
        showStatus('Failed to send notification.', 'red');
    }
}

loadMyBatches();
