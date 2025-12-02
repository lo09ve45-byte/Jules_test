document.addEventListener('DOMContentLoaded', () => {
    handleAuth();
    const path = window.location.pathname;

    if (path.endsWith('index.html') || path.endsWith('/')) {
        setupLoginPage();
    } else if (path.endsWith('search.html')) {
        setupSearchPage();
    } else if (path.endsWith('add.html')) {
        setupAddPage();
    } else if (path.endsWith('edit.html')) {
        setupEditPage();
    } else if (path.endsWith('casetimeline.html')) {
        setupCaseTimelinePage();
    }
});

// --- Authentication ---
function handleAuth() {
    const username = localStorage.getItem('username');
    const path = window.location.pathname;

    if (!username && !path.endsWith('index.html') && !path.endsWith('/')) {
        window.location.href = 'index.html';
        return;
    }

    if (username && !path.endsWith('index.html') && !path.endsWith('/')) {
        document.getElementById('display-username').textContent = `ようこそ、${username}さん`;
        document.getElementById('logout-button').addEventListener('click', logout);
    }
}

function setupLoginPage() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            if (username) {
                localStorage.setItem('username', username);
                window.location.href = 'search.html';
            }
        });
    }
}

function logout() {
    localStorage.removeItem('username');
    window.location.href = 'index.html';
}

// --- Data Management ---
function getTimelineData() {
    const data = localStorage.getItem('timelineData');
    return data ? JSON.parse(data) : [];
}

function saveTimelineData(data) {
    localStorage.setItem('timelineData', JSON.stringify(data));
}

// --- Search Page ---
function setupSearchPage() {
    document.getElementById('search-button').addEventListener('click', renderSearchResults);
    renderSearchResults(); // 初期表示
}

function renderSearchResults() {
    const keyword = document.getElementById('search-keyword').value.toLowerCase();
    const partner = document.getElementById('filter-partner').value.toLowerCase();
    const status = document.getElementById('filter-status').value;

    let data = getTimelineData();

    if (keyword) {
        data = data.filter(item =>
            item.title.toLowerCase().includes(keyword) ||
            item.summary.toLowerCase().includes(keyword) ||
            item.details.toLowerCase().includes(keyword)
        );
    }
    if (partner) {
        data = data.filter(item => item.partner.toLowerCase().includes(partner));
    }
    if (status) {
        data = data.filter(item => item.status === status);
    }

    const tableBody = document.querySelector('#results-table tbody');
    tableBody.innerHTML = '';
    data.sort((a, b) => new Date(b.date) - new Date(a.date)); // 日付で降順ソート
    data.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><a href="casetimeline.html?title=${encodeURIComponent(item.title)}">${item.title}</a></td>
            <td>${item.date}</td>
            <td>${item.partner}</td>
            <td>${item.status}</td>
            <td><a href="edit.html?id=${item.id}" class="button">編集</a></td>
        `;
        tableBody.appendChild(row);
    });
}

// --- Add Page ---
function setupAddPage() {
    document.getElementById('add-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newItem = {
            id: Date.now(),
            title: document.getElementById('case-title').value,
            date: document.getElementById('case-date').value,
            partner: document.getElementById('case-partner').value,
            summary: document.getElementById('case-summary').value,
            details: document.getElementById('case-details').value,
            status: document.getElementById('case-status').value,
        };
        const data = getTimelineData();
        data.push(newItem);
        saveTimelineData(data);
        window.location.href = 'search.html';
    });
}

// --- Edit Page ---
function setupEditPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const caseId = parseInt(urlParams.get('id'));
    const data = getTimelineData();
    const item = data.find(d => d.id === caseId);

    if (item) {
        document.getElementById('case-id').value = item.id;
        document.getElementById('case-title').value = item.title;
        document.getElementById('case-date').value = item.date;
        document.getElementById('case-partner').value = item.partner;
        document.getElementById('case-summary').value = item.summary;
        document.getElementById('case-details').value = item.details;
        document.getElementById('case-status').value = item.status;
    }

    document.getElementById('edit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const updatedItem = {
            id: caseId,
            title: document.getElementById('case-title').value,
            date: document.getElementById('case-date').value,
            partner: document.getElementById('case-partner').value,
            summary: document.getElementById('case-summary').value,
            details: document.getElementById('case-details').value,
            status: document.getElementById('case-status').value,
        };
        const updatedData = data.map(d => (d.id === caseId ? updatedItem : d));
        saveTimelineData(updatedData);
        window.location.href = 'search.html';
    });
}

// --- Case Timeline Page ---
function setupCaseTimelinePage() {
    const urlParams = new URLSearchParams(window.location.search);
    const titleParam = urlParams.get('title');

    if (!titleParam) {
        document.getElementById('case-timeline-title').textContent = 'エラー: 案件が指定されていません';
        return;
    }

    const title = decodeURIComponent(titleParam);
    document.getElementById('case-timeline-title').textContent = `案件タイムライン: ${title}`;

    const data = getTimelineData().filter(item => item.title === title);
    const timelineContainer = document.getElementById('timeline-container');
    timelineContainer.innerHTML = '';

    data.sort((a, b) => new Date(b.date) - new Date(a.date));
    data.forEach(item => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        timelineItem.innerHTML = `
            <p><strong>日付:</strong> ${item.date}</p>
            <p><strong>相手:</strong> ${item.partner}</p>
            <p><strong>ステータス:</strong> ${item.status}</p>
            <p><strong>概要:</strong> ${item.summary}</p>
            <p><strong>対応内容:</strong> ${item.details}</p>
        `;
        timelineContainer.appendChild(timelineItem);
    });
}
