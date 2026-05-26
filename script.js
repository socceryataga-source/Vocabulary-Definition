const rowsEl = document.getElementById('activityRows');
const totalScoreEl = document.getElementById('totalScore');
const pairNameEl = document.getElementById('pairName');
const clearBtn = document.getElementById('clearBtn');

const STORAGE_KEY = 'vocab-definition-challenge-v1';

function createRow(index) {
  const maxPoint = index === 5 ? 3 : 1;
  const tr = document.createElement('tr');
  tr.dataset.index = index;
  tr.dataset.maxPoint = maxPoint;
  tr.innerHTML = `
    <td class="no-col">
      <span class="row-number ${index === 5 ? 'bonus' : ''}">${index}</span>
      ${index === 5 ? '<span class="bonus-note">Self-made<br>3 points</span>' : ''}
    </td>
    <td>
      <input class="word-input" type="text" placeholder="word ${index}" data-field="word" />
    </td>
    <td>
      <textarea class="hint-box" rows="5" placeholder="Paste three English hints here.&#10;・Hint 1&#10;・Hint 2&#10;・Hint 3" data-field="hints"></textarea>
    </td>
    <td class="correct-col">
      <select data-field="correct" aria-label="Correct for word ${index}">
        <option value="">—</option>
        <option value="yes">○</option>
      </select>
    </td>
    <td class="point-col">
      <span class="points" data-point>0</span>
    </td>
  `;
  return tr;
}

function renderRows() {
  rowsEl.innerHTML = '';
  for (let i = 1; i <= 5; i++) {
    rowsEl.appendChild(createRow(i));
  }
}

function updateScores() {
  let total = 0;
  document.querySelectorAll('tbody tr').forEach((row) => {
    const maxPoint = Number(row.dataset.maxPoint);
    const correct = row.querySelector('[data-field="correct"]').value === 'yes';
    const point = correct ? maxPoint : 0;
    const pointEl = row.querySelector('[data-point]');
    pointEl.textContent = point;
    pointEl.classList.toggle('on', point > 0);
    total += point;
  });
  totalScoreEl.textContent = total;
}

function collectData() {
  const rows = Array.from(document.querySelectorAll('tbody tr')).map((row) => {
    const data = {};
    row.querySelectorAll('[data-field]').forEach((field) => {
      data[field.dataset.field] = field.value;
    });
    return data;
  });
  return {
    pairName: pairNameEl.value,
    rows,
  };
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(collectData()));
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    pairNameEl.value = data.pairName || '';
    document.querySelectorAll('tbody tr').forEach((row, index) => {
      const rowData = data.rows?.[index];
      if (!rowData) return;
      row.querySelectorAll('[data-field]').forEach((field) => {
        field.value = rowData[field.dataset.field] || '';
      });
    });
  } catch (error) {
    console.warn('Saved data could not be loaded.', error);
  }
}

function resetAll() {
  const ok = confirm('入力内容をすべて消しますか？');
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  pairNameEl.value = '';
  document.querySelectorAll('input, textarea, select').forEach((field) => {
    field.value = '';
  });
  updateScores();
}

renderRows();
loadData();
updateScores();

document.addEventListener('input', () => {
  updateScores();
  saveData();
});

document.addEventListener('change', () => {
  updateScores();
  saveData();
});

clearBtn.addEventListener('click', resetAll);
