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

    // 各案件の最新バージョンのみを表示
    const latestData = Object.values(
        data.reduce((acc, item) => {
            if (!acc[item.id] || acc[item.id].modifiedAt < item.modifiedAt) {
                acc[item.id] = item;
            }
            return acc;
        }, {})
    );

    const tableBody = document.querySelector('#results-table tbody');
    tableBody.innerHTML = '';
    latestData.sort((a, b) => new Date(b.date) - new Date(a.date)); // 日付で降順ソート
    latestData.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><a href="casetimeline.html?id=${item.id}">${item.title}</a></td>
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
        const now = Date.now();
        const newItem = {
            id: now,
            modifiedAt: now,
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
    // 編集対象の案件の、最新のレコードを取得
    const item = data
        .filter(d => d.id === caseId)
        .sort((a, b) => b.modifiedAt - a.modifiedAt)[0];

    if (item) {
        const form = document.getElementById('edit-form');
        const fields = ['case-title', 'case-date', 'case-partner', 'case-summary', 'case-details', 'case-status'];
        const originalValues = {};

        document.getElementById('case-id').value = item.id;
        fields.forEach(field => {
            const element = document.getElementById(field);
            element.value = item[field.replace('case-', '')];
            originalValues[field] = element.value;

            element.addEventListener('input', () => {
                if (element.value !== originalValues[field]) {
                    element.classList.add('changed');
                } else {
                    element.classList.remove('changed');
                }
            });
        });
    }

    document.getElementById('edit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const editedItem = {
            id: caseId,
            modifiedAt: Date.now(),
            title: document.getElementById('case-title').value,
            date: document.getElementById('case-date').value,
            partner: document.getElementById('case-partner').value,
            summary: document.getElementById('case-summary').value,
            details: document.getElementById('case-details').value,
            status: document.getElementById('case-status').value,
        };
        const newData = getTimelineData();
        newData.push(editedItem);
        saveTimelineData(newData);
        window.location.href = 'search.html';
    });
}

// --- Case Timeline Page ---
function setupCaseTimelinePage() {
    const urlParams = new URLSearchParams(window.location.search);
    const caseIdParam = urlParams.get('id');

    if (!caseIdParam) {
        document.getElementById('case-timeline-title').textContent = 'エラー: 案件IDが指定されていません';
        return;
    }
    const caseId = parseInt(caseIdParam);

    const caseHistory = getTimelineData()
        .filter(item => item.id === caseId)
        .sort((a, b) => a.modifiedAt - b.modifiedAt);

    if (caseHistory.length === 0) {
        document.getElementById('case-timeline-title').textContent = 'エラー: 該当する案件が見つかりません';
        return;
    }

    const latestVersion = caseHistory[caseHistory.length - 1];
    document.getElementById('case-timeline-title').textContent = `案件タイムライン: ${latestVersion.title}`;

    const timelineContainer = document.getElementById('timeline-container');
    timelineContainer.innerHTML = '';

    caseHistory.forEach((item, index) => {
        const historyEntry = document.createElement('div');
        historyEntry.className = 'timeline-item';

        if (index === 0) {
            historyEntry.innerHTML = `
                <h4>作成日時: ${new Date(item.modifiedAt).toLocaleString()}</h4>
                <p><strong>案件タイトル:</strong> ${item.title}</p>
                <p><strong>日付:</strong> ${item.date}</p>
                <p><strong>相手:</strong> ${item.partner}</p>
                <p><strong>ステータス:</strong> ${item.status}</p>
                <p><strong>概要:</strong> ${item.summary}</p>
                <p><strong>対応内容:</strong> ${item.details}</p>
            `;
        } else {
            const prevItem = caseHistory[index - 1];
            let changesHtml = `<h4>更新日時: ${new Date(item.modifiedAt).toLocaleString()}</h4>`;
            const fields = { title: '案件タイトル', date: '日付', partner: '相手', summary: '概要', details: '対応内容', status: 'ステータス' };
            let hasChanges = false;

            for (const key in fields) {
                if (item[key] !== prevItem[key]) {
                    hasChanges = true;
                    changesHtml += `<p><strong>${fields[key]}が変更されました:</strong></p>
                                    <p class="change-old">変更前: ${prevItem[key]}</p>
                                    <p class="change-new">変更後: ${item[key]}</p>`;
                }
            }
            if (hasChanges) {
                historyEntry.innerHTML = changesHtml;
            } else {
                return;
            }
        }
        timelineContainer.appendChild(historyEntry);
    });
}
