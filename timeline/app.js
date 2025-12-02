document.addEventListener('DOMContentLoaded', () => {
    // ログインページ用の処理
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            if (username) {
                localStorage.setItem('username', username);
                window.location.href = 'timeline.html';
            }
        });
    }

    // ログイン状態を確認し、未ログインならログインページへリダイレクト
    const username = localStorage.getItem('username');
    if (!username && window.location.pathname.endsWith('timeline.html')) {
        window.location.href = 'index.html';
        return;
    }

    // メインページ用の処理
    if (window.location.pathname.endsWith('timeline.html')) {
        document.getElementById('display-username').textContent = `ようこそ、${username}さん`;
        document.getElementById('timeline-form').addEventListener('submit', addTimelineItem);
        document.getElementById('logout-button').addEventListener('click', logout);

        document.getElementById('search-keyword').addEventListener('input', filterAndRender);
        document.getElementById('filter-partner').addEventListener('input', filterAndRender);
        document.getElementById('filter-status').addEventListener('change', filterAndRender);

        renderTimeline();
    }
});

function getTimelineData() {
    const data = localStorage.getItem('timelineData');
    return data ? JSON.parse(data) : [];
}

function saveTimelineData(data) {
    localStorage.setItem('timelineData', JSON.stringify(data));
}

function addTimelineItem(e) {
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

    document.getElementById('timeline-form').reset();
    renderTimeline();
}

function filterAndRender() {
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

    renderTimeline(data);
}

function renderTimeline(filteredData = null) {
    const timelineContainer = document.getElementById('timeline-container');
    const data = filteredData !== null ? filteredData : getTimelineData();

    const groupedData = data.reduce((acc, item) => {
        const title = item.title;
        if (!acc[title]) {
            acc[title] = [];
        }
        acc[title].push(item);
        return acc;
    }, {});

    timelineContainer.innerHTML = '<h2>タイムライン</h2>';

    Object.keys(groupedData).sort().forEach(title => {
        const caseCard = document.createElement('div');
        caseCard.className = 'case-card';

        const caseTitle = document.createElement('h3');
        caseTitle.textContent = title;
        caseCard.appendChild(caseTitle);

        groupedData[title].sort((a, b) => new Date(b.date) - new Date(a.date));

        groupedData[title].forEach(item => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            timelineItem.innerHTML = `
                <p><strong>日付:</strong> ${item.date}</p>
                <p><strong>相手:</strong> ${item.partner}</p>
                <p><strong>ステータス:</strong> ${item.status}</p>
                <p><strong>概要:</strong> ${item.summary}</p>
                <p><strong>対応内容:</strong> ${item.details}</p>
            `;
            caseCard.appendChild(timelineItem);
        });
        timelineContainer.appendChild(caseCard);
    });
}

function logout() {
    localStorage.removeItem('username');
    window.location.href = 'index.html';
}
