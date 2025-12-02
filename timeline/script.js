document.addEventListener('DOMContentLoaded', () => {
  const historyForm = document.getElementById('history-form');
  const timelineContainer = document.getElementById('timeline-container');

  // Load history from localStorage on page load
  loadHistory();

  historyForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const historyItem = {
      date: document.getElementById('date').value,
      counterpart: document.getElementById('counterpart').value,
      summary: document.getElementById('summary').value,
      response: document.getElementById('response').value,
      id: Date.now() // Simple unique ID
    };

    saveHistory(historyItem);
    renderHistoryItem(historyItem);
    historyForm.reset();
  });

  function getHistory() {
    return JSON.parse(localStorage.getItem('correspondenceHistory')) || [];
  }

  function saveHistory(item) {
    const history = getHistory();
    history.push(item);
    localStorage.setItem('correspondenceHistory', JSON.stringify(history));
  }

  function loadHistory() {
    const history = getHistory();
    // Sort by date, newest first
    history.sort((a, b) => new Date(b.date) - new Date(a.date));
    history.forEach(item => renderHistoryItem(item));
  }

  function renderHistoryItem(item) {
    const itemElement = document.createElement('div');
    itemElement.classList.add('timeline-item');

    itemElement.innerHTML = `
      <h3>${item.date} - ${item.counterpart}</h3>
      <p><strong>概要:</strong> ${item.summary}</p>
      <p><strong>対応:</strong> ${item.response}</p>
    `;

    // Insert the new item at the beginning of the container
    timelineContainer.insertBefore(itemElement, timelineContainer.firstChild);
  }
});
