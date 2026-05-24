const STORAGE_KEY = 'habit-tracker-v1';

function getToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadHabits() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHabits(habits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function addHabit(name) {
  const habits = loadHabits();
  habits.push({ id: String(Date.now()), name, completedDates: [] });
  saveHabits(habits);
  render();
}

function clearCompleted() {
  const today = getToday();
  saveHabits(loadHabits().filter(h => !h.completedDates.includes(today)));
  render();
}

function deleteHabit(id) {
  saveHabits(loadHabits().filter(h => h.id !== id));
  render();
}

function toggleHabit(id) {
  const today = getToday();
  const habits = loadHabits().map(h => {
    if (h.id !== id) return h;
    const dates = h.completedDates.includes(today)
      ? h.completedDates.filter(d => d !== today)
      : [...h.completedDates, today];
    return { ...h, completedDates: dates };
  });
  saveHabits(habits);
  render();
}

function render() {
  const habits = loadHabits();
  const today = getToday();
  const list = document.getElementById('habit-list');
  const progressWrap = document.getElementById('progress-wrap');
  const progressLabel = document.getElementById('progress-label');
  const progressFill = document.getElementById('progress-bar-fill');
  const listFooter = document.getElementById('list-footer');

  list.innerHTML = '';

  if (habits.length === 0) {
    progressWrap.hidden = true;
    listFooter.hidden = true;
    const msg = document.createElement('p');
    msg.className = 'empty-state';
    msg.textContent = 'No habits yet. Add one above to get started.';
    list.appendChild(msg);
    return;
  }

  const doneCount = habits.filter(h => h.completedDates.includes(today)).length;
  progressWrap.hidden = false;
  progressLabel.textContent = `${doneCount} of ${habits.length} done today`;
  progressFill.style.width = `${Math.round((doneCount / habits.length) * 100)}%`;

  listFooter.hidden = doneCount === 0;
  document.getElementById('clear-completed-btn').onclick = clearCompleted;

  habits.forEach(habit => {
    const done = habit.completedDates.includes(today);

    const li = document.createElement('li');
    li.className = `habit-item${done ? ' done' : ''}`;

    const completeBtn = document.createElement('button');
    completeBtn.className = 'complete-btn';
    completeBtn.setAttribute('aria-label', done ? 'Mark incomplete' : 'Mark complete');
    completeBtn.setAttribute('aria-pressed', done ? 'true' : 'false');
    completeBtn.textContent = done ? '✓' : '';
    completeBtn.addEventListener('click', () => toggleHabit(habit.id));

    const nameSpan = document.createElement('span');
    nameSpan.className = 'habit-name';
    nameSpan.textContent = habit.name;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.setAttribute('aria-label', `Delete "${habit.name}"`);
    deleteBtn.textContent = '✕';
    deleteBtn.addEventListener('click', () => deleteHabit(habit.id));

    li.appendChild(completeBtn);
    li.appendChild(nameSpan);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });
}

// Set date in header
document.getElementById('today-date').textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// Add habit form
document.getElementById('add-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('habit-input');
  const name = input.value.trim();
  if (!name) return;
  addHabit(name);
  input.value = '';
  input.focus();
});

render();
