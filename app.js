// 2027 Personal Progress, Tasks & Journal Tracker - Main Application

let state = loadState();
let currentTab = 'dashboard';
let selectedTaskDate = getTodayISO();
let selectedJournalDate = getTodayISO();
let taskFilterStatus = 'all';
let taskFilterCategory = 'all';
let careerQuarterFilter = 'all';
let fitnessQuarterFilter = 'all';
let journalSearch = '';
let activeCharts = [];

const PAGE_META = {
  dashboard: {
    title: '2027 Personal Progress Dashboard',
    subtitle: 'A practical year tracker for financial stability, fitness, mental wellbeing and career growth.'
  },
  tasks: {
    title: 'Daily Tasks & Habit Tracker',
    subtitle: 'Plan daily actions aligned with your 2027 goals and track your consistency.'
  },
  journal: {
    title: 'Daily Journal & Reflection',
    subtitle: 'Log daily mood, sleep, stress, wins, learnings, and gratitude.'
  },
  finance: {
    title: '2027 Finance, EMIs & Bike Servicing',
    subtitle: 'Track actual savings, emergency-fund balance, Bangalore trip fund, EMIs, and bike servicing.'
  },
  career: {
    title: '2027 Career & Applied AI Learning',
    subtitle: 'Weekly target: 8.0 hours. Track Computer Vision, Applied AI, outputs, and job-switch actions.'
  },
  fitness: {
    title: '2027 Fitness & Mental Wellbeing',
    subtitle: 'Baseline: 58 kg, 165 cm, home workouts (~60 min), 6–7h sleep. Track weekly trends.'
  },
  goals: {
    title: '2027 Goals & Planning Assumptions',
    subtitle: 'Edit annual goals and baseline financial/EMI assumptions. Changes update Finance & Dashboard.'
  },
  reviews: {
    title: '2027 Quarterly Reviews',
    subtitle: 'Review finances, fitness, wellbeing and career progress at the end of each quarter.'
  },
  sync: {
    title: 'Cross-Device Sync & Free Hosting',
    subtitle: 'Back up your data, sync across devices via GitHub Gist, or host free online.'
  }
};

function destroyCharts() {
  activeCharts.forEach((c) => {
    try { c.destroy(); } catch {}
  });
  activeCharts = [];
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}

const PENDING_SYNC_KEY = 'tracker_2027_pending_sync';
let autoSyncTimer = null;

function persist(msg) {
  saveState(state);
  if (msg) showToast(msg);
  const statusEl = document.getElementById('syncStatusText');
  statusEl.textContent = navigator.onLine
    ? 'Saved ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Offline (saved locally)';

  const cfg = loadSyncConfig();
  if (!navigator.onLine) {
    if (cfg.sheetsUrl) localStorage.setItem(PENDING_SYNC_KEY, '1');
    return;
  }

  if (cfg.autoSyncSheets && cfg.sheetsUrl) {
    clearTimeout(autoSyncTimer);
    statusEl.textContent = 'Syncing to Sheets...';
    autoSyncTimer = setTimeout(async () => {
      try {
        await pushToGoogleSheets(state, cfg.sheetsUrl, cfg.sheetsSecret);
        localStorage.removeItem(PENDING_SYNC_KEY);
        statusEl.textContent = 'Synced to Sheets ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } catch (err) {
        localStorage.setItem(PENDING_SYNC_KEY, '1');
        statusEl.textContent = 'Pending sync (offline)';
        console.error('Auto-sync error:', err);
      }
    }, 1200);
  }
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  const meta = PAGE_META[tab] || PAGE_META.dashboard;
  document.getElementById('pageTitle').textContent = meta.title;
  document.getElementById('pageSubtitle').textContent = meta.subtitle;
  document.getElementById('sidebar').classList.remove('open');
  render();
}

function render() {
  destroyCharts();
  const container = document.getElementById('mainContent');
  switch (currentTab) {
    case 'dashboard': renderDashboard(container); break;
    case 'tasks': renderTasks(container); break;
    case 'journal': renderJournal(container); break;
    case 'finance': renderFinance(container); break;
    case 'career': renderCareer(container); break;
    case 'fitness': renderFitness(container); break;
    case 'goals': renderGoals(container); break;
    case 'reviews': renderReviews(container); break;
    case 'sync': renderSync(container); break;
  }
}

/* ==================== 1. DASHBOARD ==================== */
function renderDashboard(el) {
  const kpi = computeDashboardKPIs(state);
  const efPct = Math.min(100, Math.round((kpi.efActual / Math.max(1, kpi.efTarget)) * 100));
  const tripPct = Math.min(100, Math.round((kpi.tripActual / Math.max(1, kpi.tripTarget)) * 100));
  const taskPct = kpi.todaysTotal ? Math.round((kpi.todaysDone / kpi.todaysTotal) * 100) : 0;

  el.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Emergency Fund</div>
        <div class="kpi-value">${formatINR(kpi.efActual)}</div>
        <div class="kpi-sub">Target: ${formatINR(kpi.efTarget)} (${efPct}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${efPct}%"></div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Bangalore Trip Fund</div>
        <div class="kpi-value">${formatINR(kpi.tripActual)}</div>
        <div class="kpi-sub">Budget: ${formatINR(kpi.tripTarget)} (${tripPct}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${tripPct}%; background:#2563eb"></div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Career Learning Hours</div>
        <div class="kpi-value">${kpi.learningHours.toFixed(1)} hrs</div>
        <div class="kpi-sub">Weeks with 8+ hrs: <strong>${kpi.weeks8Plus}</strong> / 53</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${Math.min(100, Math.round((kpi.weeks8Plus / 52) * 100))}%; background:#d97706"></div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Workouts & Reviews</div>
        <div class="kpi-value">${kpi.workoutsLogged} workouts</div>
        <div class="kpi-sub">Quarterly reviews: <strong>${kpi.reviewsCompleted}</strong> / 4 · Today's tasks: <strong>${kpi.todaysDone}/${kpi.todaysTotal}</strong> (${taskPct}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${taskPct}%; background:#16a34a"></div></div>
      </div>
    </div>

    <div class="focus-banner">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <h3>2027 North Star Focus</h3>
        <button class="btn btn-outline btn-sm" id="editFocusBtn">Edit Focus</button>
      </div>
      <p id="focusDisplay">${escapeHtml(state.focusText)}</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Emergency Fund: Planned vs Actual (₹)</h3>
          <button class="btn btn-outline btn-sm" onclick="switchTab('finance')">Open Finance</button>
        </div>
        <div class="chart-box"><canvas id="chartEfProgress"></canvas></div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Career Learning: Weekly Hours vs 8h Target</h3>
          <button class="btn btn-outline btn-sm" onclick="switchTab('career')">Open Career</button>
        </div>
        <div class="chart-box"><canvas id="chartCareerProgress"></canvas></div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Fitness & Wellbeing Progressive Trend</h3>
          <button class="btn btn-outline btn-sm" onclick="switchTab('fitness')">Open Fitness</button>
        </div>
        <div class="chart-box"><canvas id="chartFitnessProgress"></canvas></div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Daily Tasks: Last 14 Days Completion</h3>
          <button class="btn btn-outline btn-sm" onclick="switchTab('tasks')">Open Tasks</button>
        </div>
        <div class="chart-box"><canvas id="chartTasks14d"></canvas></div>
      </div>
    </div>
  `;

  document.getElementById('editFocusBtn').addEventListener('click', () => {
    const next = prompt('Edit your 2027 Focus statement:', state.focusText);
    if (next !== null && next.trim()) {
      state.focusText = next.trim();
      persist('2027 Focus updated');
      render();
    }
  });

  // Chart 1: Emergency Fund Planned vs Actual
  const finRows = kpi.finRows;
  activeCharts.push(new Chart(document.getElementById('chartEfProgress'), {
    type: 'line',
    data: {
      labels: finRows.map((r) => r.month),
      datasets: [
        {
          label: 'Planned EF Closing (₹)',
          data: finRows.map((r) => r.plannedEFClosing),
          borderColor: '#94a3b8',
          borderDash: [6, 4],
          tension: 0.25,
          fill: false
        },
        {
          label: 'Actual EF Closing (₹)',
          data: finRows.map((r) => r.actualEFClosing),
          borderColor: '#0f766e',
          backgroundColor: 'rgba(15, 118, 110, 0.14)',
          tension: 0.25,
          fill: true
        }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));

  // Chart 2: Career Learning (first 26 weeks or logged weeks)
  const loggedCareer = state.careerLearning.filter((w) => w.actualHours !== null && w.actualHours !== '');
  const careerSlice = loggedCareer.length > 0 ? state.careerLearning.slice(0, Math.max(12, loggedCareer[loggedCareer.length - 1].week)) : state.careerLearning.slice(0, 12);
  activeCharts.push(new Chart(document.getElementById('chartCareerProgress'), {
    type: 'bar',
    data: {
      labels: careerSlice.map((w) => 'W' + w.week),
      datasets: [
        {
          label: 'Actual Hours',
          data: careerSlice.map((w) => Number(w.actualHours) || 0),
          backgroundColor: '#2563eb',
          borderRadius: 4
        },
        {
          label: 'Target (8h)',
          data: careerSlice.map((w) => Number(w.targetHours) || 8),
          type: 'line',
          borderColor: '#d97706',
          borderDash: [5, 5],
          pointRadius: 0
        }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));

  // Chart 3: Fitness & Wellbeing
  const loggedFit = state.fitnessWellbeing.filter((w) => w.workoutsCompleted !== null || w.avgSleep !== null || w.avgMood !== null);
  const fitSlice = loggedFit.length > 0 ? loggedFit : state.fitnessWellbeing.slice(0, 8);
  activeCharts.push(new Chart(document.getElementById('chartFitnessProgress'), {
    type: 'line',
    data: {
      labels: fitSlice.map((w) => 'W' + w.week),
      datasets: [
        { label: 'Workouts', data: fitSlice.map((w) => w.workoutsCompleted), borderColor: '#0f766e', tension: 0.3 },
        { label: 'Avg Sleep (hrs)', data: fitSlice.map((w) => w.avgSleep), borderColor: '#2563eb', tension: 0.3 },
        { label: 'Mood (1–5)', data: fitSlice.map((w) => w.avgMood), borderColor: '#16a34a', tension: 0.3 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));

  // Chart 4: Last 14 days task completion
  const last14 = getLastNDaysStats(14);
  activeCharts.push(new Chart(document.getElementById('chartTasks14d'), {
    type: 'bar',
    data: {
      labels: last14.map((d) => d.label),
      datasets: [
        { label: 'Completed', data: last14.map((d) => d.done), backgroundColor: '#16a34a', borderRadius: 4 },
        { label: 'Pending', data: last14.map((d) => d.total - d.done), backgroundColor: '#cbd5e1', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } }
    }
  }));
}

function getLastNDaysStats(n) {
  const result = [];
  const base = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(base.getTime() - i * 86400000);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const list = state.dailyTasks[iso] || [];
    result.push({
      iso,
      label: iso.slice(5),
      total: list.length,
      done: list.filter((t) => t.completed).length
    });
  }
  return result;
}

/* ==================== 2. DAILY TASKS ==================== */
function renderTasks(el) {
  const tasks = state.dailyTasks[selectedTaskDate] || [];
  const filtered = tasks.filter((t) => {
    if (taskFilterStatus === 'pending' && t.completed) return false;
    if (taskFilterStatus === 'completed' && !t.completed) return false;
    if (taskFilterCategory !== 'all' && t.category !== taskFilterCategory) return false;
    return true;
  });
  const doneCount = tasks.filter((t) => t.completed).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <label style="font-weight:600; font-size:0.85rem;">Date:</label>
          <input type="date" id="taskDateInput" value="${selectedTaskDate}" />
          <button class="btn btn-outline btn-sm" id="taskTodayBtn">Today</button>
        </div>
        <div style="font-size:0.88rem; font-weight:600;">
          Completed: ${doneCount} / ${tasks.length} (${pct}%)
        </div>
      </div>
      <div class="progress-bar" style="margin-bottom:16px;"><div class="progress-fill" style="width:${pct}%"></div></div>

      <div class="template-chips">
        <span style="font-size:0.78rem; color:var(--text-muted); align-self:center;">Quick-add 2027 habits:</span>
        <button class="chip" data-tpl="30 min Computer Vision / AI study|Career / AI|High|30">+ 30m CV Study</button>
        <button class="chip" data-tpl="60 min Home Workout|Fitness|High|60">+ 60m Workout</button>
        <button class="chip" data-tpl="Log daily expenses & savings|Finance|Medium|10">+ Expense Check</button>
        <button class="chip" data-tpl="Evening reflection & sleep prep|Wellbeing|Medium|15">+ Sleep & Mood Log</button>
      </div>

      <form class="task-form" id="addTaskForm">
        <input type="text" id="newTaskTitle" placeholder="Add a daily task..." required />
        <select id="newTaskCategory">
          <option value="Career / AI">Career / AI</option>
          <option value="Fitness">Fitness</option>
          <option value="Finance">Finance</option>
          <option value="Wellbeing">Wellbeing</option>
          <option value="Personal">Personal</option>
        </select>
        <select id="newTaskPriority">
          <option value="High">High Priority</option>
          <option value="Medium" selected>Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
        <input type="number" id="newTaskMins" placeholder="Mins" min="1" value="30" />
        <button type="submit" class="btn btn-primary">+ Add Task</button>
      </form>

      <div style="display:flex; gap:10px; margin-bottom:14px; flex-wrap:wrap;">
        <select id="filterTaskStatus">
          <option value="all" ${taskFilterStatus === 'all' ? 'selected' : ''}>All Statuses</option>
          <option value="pending" ${taskFilterStatus === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="completed" ${taskFilterStatus === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
        <select id="filterTaskCat">
          <option value="all" ${taskFilterCategory === 'all' ? 'selected' : ''}>All Categories</option>
          <option value="Career / AI" ${taskFilterCategory === 'Career / AI' ? 'selected' : ''}>Career / AI</option>
          <option value="Fitness" ${taskFilterCategory === 'Fitness' ? 'selected' : ''}>Fitness</option>
          <option value="Finance" ${taskFilterCategory === 'Finance' ? 'selected' : ''}>Finance</option>
          <option value="Wellbeing" ${taskFilterCategory === 'Wellbeing' ? 'selected' : ''}>Wellbeing</option>
          <option value="Personal" ${taskFilterCategory === 'Personal' ? 'selected' : ''}>Personal</option>
        </select>
      </div>

      <div class="task-list">
        ${filtered.length === 0 ? `<p style="color:var(--text-muted); padding:16px 0;">No tasks for ${selectedTaskDate}. Add one above or click a quick-add habit chip!</p>` : ''}
        ${filtered.map((t) => `
          <div class="task-item ${t.completed ? 'done' : ''}">
            <div class="task-left">
              <input type="checkbox" ${t.completed ? 'checked' : ''} data-toggle-task="${t.id}" />
              <div>
                <div class="task-title" style="font-weight:600;">${escapeHtml(t.title)}</div>
                <div class="task-meta">
                  <span class="badge badge-blue">${escapeHtml(t.category)}</span>
                  <span class="badge ${t.priority === 'High' ? 'badge-red' : t.priority === 'Medium' ? 'badge-amber' : 'badge-gray'}">${t.priority}</span>
                  ${t.minutes ? `<span style="font-size:0.76rem; color:var(--text-muted);">⏱ ${t.minutes} min</span>` : ''}
                </div>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" data-del-task="${t.id}">🗑</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('taskDateInput').addEventListener('change', (e) => {
    selectedTaskDate = e.target.value || getTodayISO();
    render();
  });
  document.getElementById('taskTodayBtn').addEventListener('click', () => {
    selectedTaskDate = getTodayISO();
    render();
  });
  document.getElementById('filterTaskStatus').addEventListener('change', (e) => {
    taskFilterStatus = e.target.value;
    render();
  });
  document.getElementById('filterTaskCat').addEventListener('change', (e) => {
    taskFilterCategory = e.target.value;
    render();
  });

  document.querySelectorAll('.chip[data-tpl]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const [title, category, priority, mins] = chip.dataset.tpl.split('|');
      if (!state.dailyTasks[selectedTaskDate]) state.dailyTasks[selectedTaskDate] = [];
      state.dailyTasks[selectedTaskDate].push({
        id: 't_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        title, category, priority, minutes: Number(mins), completed: false
      });
      persist('Task added');
      render();
    });
  });

  document.getElementById('addTaskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('newTaskTitle').value.trim();
    if (!title) return;
    if (!state.dailyTasks[selectedTaskDate]) state.dailyTasks[selectedTaskDate] = [];
    state.dailyTasks[selectedTaskDate].push({
      id: 't_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title,
      category: document.getElementById('newTaskCategory').value,
      priority: document.getElementById('newTaskPriority').value,
      minutes: Number(document.getElementById('newTaskMins').value) || 0,
      completed: false
    });
    persist('Task added');
    render();
  });

  document.querySelectorAll('[data-toggle-task]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const list = state.dailyTasks[selectedTaskDate] || [];
      const item = list.find((x) => x.id === cb.dataset.toggleTask);
      if (item) item.completed = cb.checked;
      persist();
      render();
    });
  });

  document.querySelectorAll('[data-del-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const list = state.dailyTasks[selectedTaskDate] || [];
      state.dailyTasks[selectedTaskDate] = list.filter((x) => x.id !== btn.dataset.delTask);
      persist('Task removed');
      render();
    });
  });
}

/* ==================== 3. DAILY JOURNAL ==================== */
function renderJournal(el) {
  const entry = state.journals[selectedJournalDate] || {
    mood: 4, stress: 2, sleep: 6.5, wins: '', learned: '', challenges: '', notes: '', tags: ''
  };
  const allDates = Object.keys(state.journals).sort((a, b) => b.localeCompare(a));
  const filteredDates = allDates.filter((d) => {
    if (!journalSearch.trim()) return true;
    const j = state.journals[d];
    const hay = `${d} ${j.wins} ${j.learned} ${j.challenges} ${j.notes} ${j.tags}`.toLowerCase();
    return hay.includes(journalSearch.toLowerCase());
  });

  el.innerHTML = `
    <div class="journal-grid">
      <div class="card">
        <div class="card-header">
          <div style="display:flex; align-items:center; gap:10px;">
            <label style="font-weight:600; font-size:0.85rem;">Entry Date:</label>
            <input type="date" id="journalDateInput" value="${selectedJournalDate}" />
          </div>
          <button class="btn btn-primary btn-sm" id="saveJournalBtn">💾 Save Entry</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:14px;">
          <div class="journal-field">
            <label>Mood (1–5)</label>
            <input type="number" id="jMood" min="1" max="5" step="0.5" value="${entry.mood ?? 4}" />
          </div>
          <div class="journal-field">
            <label>Stress (1–5)</label>
            <input type="number" id="jStress" min="1" max="5" step="0.5" value="${entry.stress ?? 2}" />
          </div>
          <div class="journal-field">
            <label>Sleep (hrs)</label>
            <input type="number" id="jSleep" min="0" max="16" step="0.5" value="${entry.sleep ?? 6.5}" />
          </div>
        </div>

        <div class="journal-field">
          <label>🏆 Today's Wins</label>
          <textarea id="jWins" rows="2" placeholder="What went well today?">${escapeHtml(entry.wins)}</textarea>
        </div>
        <div class="journal-field">
          <label>🧠 What I Learned / Built (CV, AI, Career)</label>
          <textarea id="jLearned" rows="2" placeholder="Topics studied, experiments, or code shipped...">${escapeHtml(entry.learned)}</textarea>
        </div>
        <div class="journal-field">
          <label>🙏 Challenges & Gratitude</label>
          <textarea id="jChallenges" rows="2" placeholder="Blockers faced or things you are grateful for...">${escapeHtml(entry.challenges)}</textarea>
        </div>
        <div class="journal-field">
          <label>📝 Freeform Journal</label>
          <textarea id="jNotes" rows="4" placeholder="Write freely about your day, thoughts, or tomorrow's plan...">${escapeHtml(entry.notes)}</textarea>
        </div>
        <div class="journal-field">
          <label>🏷 Tags (comma separated)</label>
          <input type="text" id="jTags" placeholder="#CV, #Workout, #Mindset" value="${escapeHtml(entry.tags)}" />
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Past Entries (${allDates.length})</h3>
          <input type="text" id="jSearchInput" placeholder="Search entries..." value="${escapeHtml(journalSearch)}" style="max-width:180px;" />
        </div>
        ${filteredDates.length === 0 ? `<p style="color:var(--text-muted);">No saved journal entries yet. Write your first entry on the left and click Save!</p>` : ''}
        ${filteredDates.map((d) => {
          const j = state.journals[d];
          return `
            <div class="journal-entry-card" data-open-journal="${d}">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong>${d}</strong>
                <span style="font-size:0.78rem; color:var(--text-muted);">Mood ${j.mood}/5 · Stress ${j.stress}/5 · Sleep ${j.sleep}h</span>
              </div>
              <p style="font-size:0.82rem; color:var(--text-muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                ${escapeHtml(j.wins || j.learned || j.notes || 'No summary text')}
              </p>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  document.getElementById('journalDateInput').addEventListener('change', (e) => {
    selectedJournalDate = e.target.value || getTodayISO();
    render();
  });
  document.getElementById('jSearchInput').addEventListener('input', (e) => {
    journalSearch = e.target.value;
    render();
  });
  document.getElementById('saveJournalBtn').addEventListener('click', () => {
    state.journals[selectedJournalDate] = {
      mood: Number(document.getElementById('jMood').value) || 3,
      stress: Number(document.getElementById('jStress').value) || 3,
      sleep: Number(document.getElementById('jSleep').value) || 6.5,
      wins: document.getElementById('jWins').value.trim(),
      learned: document.getElementById('jLearned').value.trim(),
      challenges: document.getElementById('jChallenges').value.trim(),
      notes: document.getElementById('jNotes').value.trim(),
      tags: document.getElementById('jTags').value.trim()
    };
    persist('Journal entry saved for ' + selectedJournalDate);
    render();
  });
  document.querySelectorAll('[data-open-journal]').forEach((card) => {
    card.addEventListener('click', () => {
      selectedJournalDate = card.dataset.openJournal;
      render();
    });
  });
}

/* ==================== 4. FINANCE ==================== */
function renderFinance(el) {
  const rows = computeFinanceRows(state);
  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Emergency Fund & Bangalore Trip Trajectory</h3>
        <span style="font-size:0.8rem; color:var(--text-muted);">Starting EF: ${formatINR(state.assumptions.startingEmergencyFund)} · Highlighted cells are editable</span>
      </div>
      <div class="chart-box" style="height:240px;"><canvas id="finChart"></canvas></div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Monthly Finance Sheet (2027)</h3>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th>Planned EF (₹)</th>
              <th>Actual EF (₹)</th>
              <th>EF Withdraw (₹)</th>
              <th>Actual EF Closing</th>
              <th>Planned EF Closing</th>
              <th>Planned Trip (₹)</th>
              <th>Actual Trip (₹)</th>
              <th>Trip Spend (₹)</th>
              <th>Trip Balance</th>
              <th>EMI 1 (₹)</th>
              <th>EMI 2 (₹)</th>
              <th>Bike Due?</th>
              <th>Bike Cost (₹)</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, idx) => `
              <tr>
                <td><strong>${r.month}</strong></td>
                <td><input class="cell-input" type="number" data-fin="${idx}|plannedEF" value="${r.plannedEF ?? ''}" /></td>
                <td><input class="cell-input" type="number" data-fin="${idx}|actualEF" placeholder="0" value="${r.actualEF ?? ''}" /></td>
                <td><input class="cell-input" type="number" data-fin="${idx}|efWithdrawal" value="${r.efWithdrawal ?? 0}" /></td>
                <td class="cell-calc">${formatINR(r.actualEFClosing)}</td>
                <td class="cell-calc">${formatINR(r.plannedEFClosing)}</td>
                <td><input class="cell-input" type="number" data-fin="${idx}|plannedTrip" value="${r.plannedTrip ?? ''}" /></td>
                <td><input class="cell-input" type="number" data-fin="${idx}|actualTrip" placeholder="0" value="${r.actualTrip ?? ''}" /></td>
                <td><input class="cell-input" type="number" data-fin="${idx}|tripSpend" value="${r.tripSpend ?? 0}" /></td>
                <td class="cell-calc">${formatINR(r.actualTripBalance)}</td>
                <td><input class="cell-input" type="number" data-fin="${idx}|emi1" value="${r.emi1 ?? 0}" /></td>
                <td><input class="cell-input" type="number" data-fin="${idx}|emi2" value="${r.emi2 ?? 0}" /></td>
                <td>
                  <select class="cell-input" data-fin="${idx}|bikeDue">
                    <option value="No" ${r.bikeDue === 'No' ? 'selected' : ''}>No</option>
                    <option value="Yes" ${r.bikeDue === 'Yes' ? 'selected' : ''}>Yes</option>
                  </select>
                </td>
                <td><input class="cell-input" type="number" data-fin="${idx}|bikeCost" placeholder="0" value="${r.bikeCost ?? ''}" /></td>
                <td><input class="cell-input cell-input-wide" type="text" data-fin="${idx}|notes" value="${escapeHtml(r.notes)}" /></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-fin]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const [idxStr, field] = inp.dataset.fin.split('|');
      const idx = Number(idxStr);
      if (field === 'notes' || field === 'bikeDue') {
        state.finance[idx][field] = inp.value;
      } else {
        state.finance[idx][field] = inp.value === '' ? null : Number(inp.value);
      }
      persist('Finance updated');
      render();
    });
  });

  activeCharts.push(new Chart(document.getElementById('finChart'), {
    type: 'line',
    data: {
      labels: rows.map((r) => r.month),
      datasets: [
        { label: 'Actual EF Closing', data: rows.map((r) => r.actualEFClosing), borderColor: '#0f766e', tension: 0.25 },
        { label: 'Planned EF Closing', data: rows.map((r) => r.plannedEFClosing), borderColor: '#94a3b8', borderDash: [5, 5], tension: 0.25 },
        { label: 'Actual Trip Balance', data: rows.map((r) => r.actualTripBalance), borderColor: '#2563eb', tension: 0.25 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));
}

/* ==================== 5. CAREER LEARNING ==================== */
function filterByQuarter(items, q) {
  if (q === 'all') return items;
  if (q === 'Q1') return items.slice(0, 13);
  if (q === 'Q2') return items.slice(13, 26);
  if (q === 'Q3') return items.slice(26, 39);
  if (q === 'Q4') return items.slice(39);
  return items;
}

function renderCareer(el) {
  const rows = filterByQuarter(state.careerLearning, careerQuarterFilter);
  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Weekly Learning Hours vs 8h Target</h3>
        <select id="careerQFilter">
          <option value="all" ${careerQuarterFilter === 'all' ? 'selected' : ''}>All 53 Weeks</option>
          <option value="Q1" ${careerQuarterFilter === 'Q1' ? 'selected' : ''}>Q1 (Weeks 1–13)</option>
          <option value="Q2" ${careerQuarterFilter === 'Q2' ? 'selected' : ''}>Q2 (Weeks 14–26)</option>
          <option value="Q3" ${careerQuarterFilter === 'Q3' ? 'selected' : ''}>Q3 (Weeks 27–39)</option>
          <option value="Q4" ${careerQuarterFilter === 'Q4' ? 'selected' : ''}>Q4 (Weeks 40–53)</option>
        </select>
      </div>
      <div class="chart-box" style="height:220px;"><canvas id="careerChart"></canvas></div>
    </div>

    <div class="card">
      <div class="card-header"><h3 class="card-title">Career & Applied AI Weekly Log</h3></div>
      <div class="table-wrap" style="max-height:520px;">
        <table>
          <thead>
            <tr>
              <th>Week</th>
              <th>Week Starting</th>
              <th>Target (hrs)</th>
              <th>Actual (hrs)</th>
              <th>Variance</th>
              <th>Topics Studied</th>
              <th>Practical Output / Experiment</th>
              <th>Portfolio Link</th>
              <th>Job-Search Action</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r) => {
              const idx = r.week - 1;
              const hasActual = r.actualHours !== null && r.actualHours !== '';
              const variance = hasActual ? (Number(r.actualHours) - Number(r.targetHours)).toFixed(1) : '—';
              const varColor = hasActual ? (Number(variance) >= 0 ? 'var(--green)' : 'var(--red)') : 'var(--text-muted)';
              return `
                <tr>
                  <td><strong>${r.week}</strong></td>
                  <td style="white-space:nowrap;">${r.weekStarting}</td>
                  <td><input class="cell-input" type="number" step="0.5" data-car="${idx}|targetHours" value="${r.targetHours}" /></td>
                  <td><input class="cell-input" type="number" step="0.5" data-car="${idx}|actualHours" placeholder="0.0" value="${r.actualHours ?? ''}" /></td>
                  <td class="cell-calc" style="color:${varColor};">${variance}</td>
                  <td><input class="cell-input cell-input-wide" type="text" data-car="${idx}|topics" value="${escapeHtml(r.topics)}" /></td>
                  <td><input class="cell-input cell-input-wide" type="text" data-car="${idx}|practicalOutput" value="${escapeHtml(r.practicalOutput)}" /></td>
                  <td><input class="cell-input cell-input-wide" type="text" data-car="${idx}|portfolioLink" value="${escapeHtml(r.portfolioLink)}" /></td>
                  <td><input class="cell-input cell-input-wide" type="text" data-car="${idx}|jobAction" value="${escapeHtml(r.jobAction)}" /></td>
                  <td><input class="cell-input cell-input-wide" type="text" data-car="${idx}|notes" value="${escapeHtml(r.notes)}" /></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('careerQFilter').addEventListener('change', (e) => {
    careerQuarterFilter = e.target.value;
    render();
  });
  document.querySelectorAll('[data-car]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const [idxStr, field] = inp.dataset.car.split('|');
      const idx = Number(idxStr);
      if (field === 'targetHours' || field === 'actualHours') {
        state.careerLearning[idx][field] = inp.value === '' ? null : Number(inp.value);
      } else {
        state.careerLearning[idx][field] = inp.value;
      }
      persist('Career log updated');
      render();
    });
  });

  activeCharts.push(new Chart(document.getElementById('careerChart'), {
    type: 'bar',
    data: {
      labels: rows.map((r) => 'W' + r.week),
      datasets: [
        { label: 'Actual Hours', data: rows.map((r) => Number(r.actualHours) || 0), backgroundColor: '#2563eb' },
        { label: 'Target Hours', data: rows.map((r) => Number(r.targetHours) || 8), type: 'line', borderColor: '#d97706', pointRadius: 0 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));
}

/* ==================== 6. FITNESS & WELLBEING ==================== */
function renderFitness(el) {
  const rows = filterByQuarter(state.fitnessWellbeing, fitnessQuarterFilter);
  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Fitness & Wellbeing Trends</h3>
        <select id="fitQFilter">
          <option value="all" ${fitnessQuarterFilter === 'all' ? 'selected' : ''}>All 53 Weeks</option>
          <option value="Q1" ${fitnessQuarterFilter === 'Q1' ? 'selected' : ''}>Q1 (Weeks 1–13)</option>
          <option value="Q2" ${fitnessQuarterFilter === 'Q2' ? 'selected' : ''}>Q2 (Weeks 14–26)</option>
          <option value="Q3" ${fitnessQuarterFilter === 'Q3' ? 'selected' : ''}>Q3 (Weeks 27–39)</option>
          <option value="Q4" ${fitnessQuarterFilter === 'Q4' ? 'selected' : ''}>Q4 (Weeks 40–53)</option>
        </select>
      </div>
      <div class="chart-box" style="height:220px;"><canvas id="fitChart"></canvas></div>
    </div>

    <div class="card">
      <div class="card-header"><h3 class="card-title">Weekly Fitness & Wellbeing Log</h3></div>
      <div class="table-wrap" style="max-height:520px;">
        <table>
          <thead>
            <tr>
              <th>Week</th>
              <th>Week Starting</th>
              <th>Workouts Done</th>
              <th>Target</th>
              <th>Total Mins</th>
              <th>Avg Sleep (hrs)</th>
              <th>Mood (1–5)</th>
              <th>Stress (1–5)</th>
              <th>Weight (kg)</th>
              <th>Notes / Reflection</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r) => {
              const idx = r.week - 1;
              return `
                <tr>
                  <td><strong>${r.week}</strong></td>
                  <td style="white-space:nowrap;">${r.weekStarting}</td>
                  <td><input class="cell-input" type="number" data-fit="${idx}|workoutsCompleted" value="${r.workoutsCompleted ?? ''}" /></td>
                  <td><input class="cell-input" type="number" data-fit="${idx}|workoutTarget" value="${r.workoutTarget ?? ''}" /></td>
                  <td><input class="cell-input" type="number" data-fit="${idx}|totalMinutes" value="${r.totalMinutes ?? ''}" /></td>
                  <td><input class="cell-input" type="number" step="0.5" data-fit="${idx}|avgSleep" value="${r.avgSleep ?? ''}" /></td>
                  <td><input class="cell-input" type="number" step="0.5" min="1" max="5" data-fit="${idx}|avgMood" value="${r.avgMood ?? ''}" /></td>
                  <td><input class="cell-input" type="number" step="0.5" min="1" max="5" data-fit="${idx}|avgStress" value="${r.avgStress ?? ''}" /></td>
                  <td><input class="cell-input" type="number" step="0.1" data-fit="${idx}|weightKg" value="${r.weightKg ?? ''}" /></td>
                  <td><input class="cell-input cell-input-wide" type="text" data-fit="${idx}|notes" value="${escapeHtml(r.notes)}" /></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('fitQFilter').addEventListener('change', (e) => {
    fitnessQuarterFilter = e.target.value;
    render();
  });
  document.querySelectorAll('[data-fit]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const [idxStr, field] = inp.dataset.fit.split('|');
      const idx = Number(idxStr);
      state.fitnessWellbeing[idx][field] = field === 'notes' ? inp.value : (inp.value === '' ? null : Number(inp.value));
      persist('Fitness log updated');
      render();
    });
  });

  activeCharts.push(new Chart(document.getElementById('fitChart'), {
    type: 'line',
    data: {
      labels: rows.map((r) => 'W' + r.week),
      datasets: [
        { label: 'Workouts', data: rows.map((r) => r.workoutsCompleted), borderColor: '#0f766e', tension: 0.25 },
        { label: 'Avg Sleep (h)', data: rows.map((r) => r.avgSleep), borderColor: '#2563eb', tension: 0.25 },
        { label: 'Mood (1–5)', data: rows.map((r) => r.avgMood), borderColor: '#16a34a', tension: 0.25 },
        { label: 'Stress (1–5)', data: rows.map((r) => r.avgStress), borderColor: '#dc2626', tension: 0.25 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));
}

/* ==================== 7. 2027 GOALS & ASSUMPTIONS ==================== */
function renderGoals(el) {
  const a = state.assumptions;
  el.innerHTML = `
    <div class="card">
      <div class="card-header"><h3 class="card-title">2027 Annual Goals</h3></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Area</th>
              <th>2027 Goal / Outcome</th>
              <th>Measure / Target</th>
              <th>Starting Point</th>
              <th>Target Date</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${state.goals.map((g, idx) => `
              <tr>
                <td><span class="badge badge-blue">${escapeHtml(g.area)}</span></td>
                <td><input class="cell-input cell-input-wide" type="text" data-goal="${idx}|goal" value="${escapeHtml(g.goal)}" /></td>
                <td><input class="cell-input cell-input-wide" type="text" data-goal="${idx}|target" value="${escapeHtml(g.target)}" /></td>
                <td><input class="cell-input cell-input-wide" type="text" data-goal="${idx}|starting" value="${escapeHtml(g.starting)}" /></td>
                <td><input class="cell-input" type="date" data-goal="${idx}|targetDate" value="${g.targetDate}" /></td>
                <td>
                  <select class="cell-input" data-goal="${idx}|status">
                    <option value="Planned" ${g.status === 'Planned' ? 'selected' : ''}>Planned</option>
                    <option value="In Progress" ${g.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                    <option value="Completed" ${g.status === 'Completed' ? 'selected' : ''}>Completed</option>
                  </select>
                </td>
                <td><input class="cell-input cell-input-wide" type="text" data-goal="${idx}|notes" value="${escapeHtml(g.notes)}" /></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Editable Financial & EMI Assumptions</h3>
        <span style="font-size:0.8rem; color:var(--text-muted);">Updating these immediately recalculates Finance & Dashboard</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:14px;">
        ${[
          ['startingEmergencyFund', 'Starting Emergency Fund (₹)', 'number'],
          ['emergencyFundTarget', 'Emergency Fund Target (₹)', 'number'],
          ['bangaloreTripBudget', 'Bangalore Trip Budget (₹)', 'number'],
          ['essentialExpensesMonthly', 'Monthly Essential Expenses (₹)', 'number'],
          ['emi1Amount', 'EMI 1 Monthly Amount (₹)', 'number'],
          ['emi1FinalMonth', 'EMI 1 Final Month', 'text'],
          ['emi2Amount', 'EMI 2 Monthly Amount (₹)', 'number'],
          ['emi2FinalMonth', 'EMI 2 Final Month', 'text'],
          ['bikeServiceAllowance', 'Bike Service Annual Allowance (₹)', 'number']
        ].map(([key, label, type]) => `
          <div class="journal-field">
            <label>${label}</label>
            <input type="${type}" data-assump="${key}" value="${escapeHtml(a[key])}" style="background:var(--input-highlight);" />
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.querySelectorAll('[data-goal]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const [idxStr, field] = inp.dataset.goal.split('|');
      state.goals[Number(idxStr)][field] = inp.value;
      persist('Goal updated');
    });
  });
  document.querySelectorAll('[data-assump]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const key = inp.dataset.assump;
      state.assumptions[key] = inp.type === 'number' ? Number(inp.value) || 0 : inp.value;
      persist('Assumptions updated');
    });
  });
}

/* ==================== 8. QUARTERLY REVIEWS ==================== */
function renderReviews(el) {
  el.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">2027 Quarterly Reviews</h3>
        <button class="btn btn-primary btn-sm" id="autoFillReviewsBtn">⚡ Auto-Fill Live Snapshots</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Quarter</th>
              <th>Review Date</th>
              <th>EF Balance (₹)</th>
              <th>Trip Balance (₹)</th>
              <th>Learning Hours</th>
              <th>Weeks 8h+</th>
              <th>Workouts</th>
              <th>Avg Sleep</th>
              <th>Career Progress</th>
              <th>Wins</th>
              <th>Challenges / Blockers</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${state.quarterlyReviews.map((q, idx) => `
              <tr>
                <td><strong>${q.quarter}</strong></td>
                <td style="white-space:nowrap;">${q.reviewDate}</td>
                <td><input class="cell-input" type="number" data-rev="${idx}|efBalance" value="${q.efBalance ?? ''}" /></td>
                <td><input class="cell-input" type="number" data-rev="${idx}|tripBalance" value="${q.tripBalance ?? ''}" /></td>
                <td><input class="cell-input" type="number" step="0.5" data-rev="${idx}|learningHours" value="${q.learningHours ?? ''}" /></td>
                <td><input class="cell-input" type="number" data-rev="${idx}|weeksMeeting8h" value="${q.weeksMeeting8h ?? ''}" /></td>
                <td><input class="cell-input" type="number" data-rev="${idx}|workoutsCompleted" value="${q.workoutsCompleted ?? ''}" /></td>
                <td><input class="cell-input" type="number" step="0.1" data-rev="${idx}|avgSleep" value="${q.avgSleep ?? ''}" /></td>
                <td><input class="cell-input cell-input-wide" type="text" data-rev="${idx}|careerProgress" value="${escapeHtml(q.careerProgress)}" /></td>
                <td><input class="cell-input cell-input-wide" type="text" data-rev="${idx}|wins" value="${escapeHtml(q.wins)}" /></td>
                <td><input class="cell-input cell-input-wide" type="text" data-rev="${idx}|challenges" value="${escapeHtml(q.challenges)}" /></td>
                <td>
                  <select class="cell-input" data-rev="${idx}|status">
                    <option value="Not Started" ${q.status === 'Not Started' ? 'selected' : ''}>Not Started</option>
                    <option value="In Progress" ${q.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                    <option value="Completed" ${q.status === 'Completed' ? 'selected' : ''}>Completed</option>
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-rev]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const [idxStr, field] = inp.dataset.rev.split('|');
      const idx = Number(idxStr);
      const numFields = ['efBalance', 'tripBalance', 'learningHours', 'weeksMeeting8h', 'workoutsCompleted', 'avgSleep'];
      state.quarterlyReviews[idx][field] = numFields.includes(field)
        ? (inp.value === '' ? null : Number(inp.value))
        : inp.value;
      persist('Quarterly review updated');
    });
  });

  document.getElementById('autoFillReviewsBtn').addEventListener('click', () => {
    const kpi = computeDashboardKPIs(state);
    const fin = kpi.finRows;
    const qDefs = [
      { idx: 0, finIdx: 2, wStart: 0, wEnd: 13 },
      { idx: 1, finIdx: 5, wStart: 13, wEnd: 26 },
      { idx: 2, finIdx: 8, wStart: 26, wEnd: 39 },
      { idx: 3, finIdx: 11, wStart: 39, wEnd: 53 }
    ];
    qDefs.forEach(({ idx, finIdx, wStart, wEnd }) => {
      const q = state.quarterlyReviews[idx];
      q.efBalance = fin[finIdx].actualEFClosing;
      q.tripBalance = fin[finIdx].actualTripBalance;
      const cSlice = state.careerLearning.slice(wStart, wEnd);
      q.learningHours = cSlice.reduce((s, w) => s + (Number(w.actualHours) || 0), 0);
      q.weeksMeeting8h = cSlice.filter((w) => Number(w.actualHours) >= 8).length;
      const fSlice = state.fitnessWellbeing.slice(wStart, wEnd);
      q.workoutsCompleted = fSlice.reduce((s, w) => s + (Number(w.workoutsCompleted) || 0), 0);
      const sleeps = fSlice.map((w) => w.avgSleep).filter((v) => v !== null && v !== '');
      q.avgSleep = sleeps.length ? Number((sleeps.reduce((a, b) => a + Number(b), 0) / sleeps.length).toFixed(1)) : null;
    });
    persist('Live snapshots populated into Quarterly Reviews');
    render();
  });
}

/* ==================== 9. SYNC & GOOGLE SHEETS ==================== */
function renderSync(el) {
  const cfg = loadSyncConfig();
  el.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3 class="card-title">📊 Google Sheets Live Sync (Recommended)</h3></div>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:12px;">
          Store all your tasks, journal entries, and 2027 trackers directly in your own Google Sheet and sync across phone, tablet, and laptop.
        </p>
        <div class="journal-field">
          <label>Google Apps Script Web App URL</label>
          <input type="url" id="sheetsUrl" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(cfg.sheetsUrl || '')}" />
        </div>
        <div class="journal-field">
          <label>Secret Passphrase (optional — must match SYNC_SECRET in script)</label>
          <input type="password" id="sheetsSecret" placeholder="Leave blank if not set in script" value="${escapeHtml(cfg.sheetsSecret || '')}" />
        </div>
        <label style="display:flex; align-items:center; gap:8px; font-size:0.85rem; margin-bottom:14px; cursor:pointer;">
          <input type="checkbox" id="autoSyncSheets" ${cfg.autoSyncSheets ? 'checked' : ''} />
          Auto-sync to Google Sheets whenever I make changes
        </label>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
          <button class="btn btn-primary" id="pushSheetsBtn">☁ Push to Google Sheets</button>
          <button class="btn btn-outline" id="pullSheetsBtn">⬇ Pull from Google Sheets</button>
        </div>
        <button class="btn btn-outline btn-sm" id="copyDeviceLinkBtn">🔗 Copy One-Click Setup Link for Phone / Other Device</button>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">💾 Local Backup & Reset</h3></div>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:14px;">
          Optional offline backup as a JSON file, or reset back to your original 2027 Excel workbook defaults.
        </p>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:16px;">
          <button class="btn btn-outline" id="exportJsonBtn">⬇ Export JSON</button>
          <label class="btn btn-outline" style="cursor:pointer;">
            ⬆ Import JSON
            <input type="file" id="importJsonInput" accept=".json" style="display:none;" />
          </label>
        </div>
        <hr style="border:none; border-top:1px solid var(--border); margin:16px 0;" />
        <button class="btn btn-danger btn-sm" id="resetDefaultsBtn">Reset to 2027 Excel Defaults</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">🔗 How to Link Google Sheets (4 Simple Steps)</h3>
        <button class="btn btn-outline btn-sm" id="copyScriptBtn">📋 Copy Apps Script Code</button>
      </div>
      <ol style="padding-left:20px; display:flex; flex-direction:column; gap:8px; font-size:0.88rem;">
        <li>Open <a href="https://sheets.new" target="_blank" style="color:var(--teal); font-weight:600;">sheets.new</a> to create a new Google Sheet (e.g., name it <strong>2027 Life Tracker</strong>).</li>
        <li>In Google Sheets, click <strong>Extensions → Apps Script</strong>.</li>
        <li>Delete any existing code, click <strong>Copy Apps Script Code</strong> above (or copy <code>google-apps-script.js</code>), paste it in, and click <strong>Save</strong> (💾).</li>
        <li>Click <strong>Deploy → New deployment → Select type: Web app</strong>, set <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong>, click <strong>Deploy</strong>, authorize access, and paste the <strong>Web app URL</strong> into the box above!</li>
      </ol>
    </div>
  `;

  document.getElementById('pushSheetsBtn').addEventListener('click', async () => {
    const sheetsUrl = document.getElementById('sheetsUrl').value.trim();
    const sheetsSecret = document.getElementById('sheetsSecret').value.trim();
    const autoSyncSheets = document.getElementById('autoSyncSheets').checked;
    try {
      showToast('Syncing to Google Sheets...');
      await pushToGoogleSheets(state, sheetsUrl, sheetsSecret);
      saveSyncConfig({ ...cfg, sheetsUrl, sheetsSecret, autoSyncSheets });
      document.getElementById('syncStatusText').textContent = 'Synced to Sheets ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      showToast('Synced to Google Sheets!');
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('pullSheetsBtn').addEventListener('click', async () => {
    const sheetsUrl = document.getElementById('sheetsUrl').value.trim();
    const sheetsSecret = document.getElementById('sheetsSecret').value.trim();
    const autoSyncSheets = document.getElementById('autoSyncSheets').checked;
    try {
      showToast('Pulling from Google Sheets...');
      const remote = await pullFromGoogleSheets(sheetsUrl, sheetsSecret);
      saveSyncConfig({ ...cfg, sheetsUrl, sheetsSecret, autoSyncSheets });
      state = { ...getDefaultData(), ...remote };
      saveState(state);
      showToast('Loaded latest data from Google Sheets!');
      render();
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('copyDeviceLinkBtn').addEventListener('click', async () => {
    const sheetsUrl = document.getElementById('sheetsUrl').value.trim();
    const sheetsSecret = document.getElementById('sheetsSecret').value.trim();
    if (!sheetsUrl) {
      alert('Enter your Google Apps Script Web App URL first.');
      return;
    }
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify({
      sheetsUrl,
      sheetsSecret,
      autoSyncSheets: true
    }))));
    const setupUrl = `${window.location.origin}${window.location.pathname}#sync=${payload}`;
    try {
      await navigator.clipboard.writeText(setupUrl);
      showToast('One-click setup link copied! Open it on your phone.');
    } catch {
      prompt('Copy this setup link and open it on your phone:', setupUrl);
    }
  });

  document.getElementById('autoSyncSheets').addEventListener('change', (e) => {
    const sheetsUrl = document.getElementById('sheetsUrl').value.trim();
    const sheetsSecret = document.getElementById('sheetsSecret').value.trim();
    saveSyncConfig({ ...cfg, sheetsUrl, sheetsSecret, autoSyncSheets: e.target.checked });
    showToast(e.target.checked ? 'Auto-sync enabled' : 'Auto-sync disabled');
  });

  document.getElementById('copyScriptBtn').addEventListener('click', async () => {
    try {
      const res = await fetch('google-apps-script.js');
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      showToast('Apps Script code copied to clipboard!');
    } catch {
      alert('Could not auto-copy. Open google-apps-script.js in your GitHub repo and copy it.');
    }
  });

  document.getElementById('exportJsonBtn').addEventListener('click', exportJSON);
  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = { ...getDefaultData(), ...parsed };
        persist('Backup imported successfully');
        render();
      } catch {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('resetDefaultsBtn').addEventListener('click', () => {
    if (confirm('Reset all trackers, tasks, and journal entries back to the 2027 Excel defaults?')) {
      state = getDefaultData();
      persist('Reset to 2027 defaults');
      render();
    }
  });
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `2027-tracker-backup-${getTodayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('JSON backup downloaded');
}

async function globalSaveAndSync() {
  saveState(state);
  const cfg = loadSyncConfig();
  const statusEl = document.getElementById('syncStatusText');
  if (!cfg.sheetsUrl) {
    showToast('Saved locally! Link Google Sheets in Sync tab to cloud-sync.');
    switchTab('sync');
    return;
  }
  try {
    statusEl.textContent = 'Syncing to Sheets...';
    showToast('Saving & syncing to Google Sheets...');
    await pushToGoogleSheets(state, cfg.sheetsUrl, cfg.sheetsSecret);
    statusEl.textContent = 'Synced to Sheets ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    showToast('Saved & synced to Google Sheets!');
  } catch (err) {
    statusEl.textContent = 'Sheets sync failed';
    alert('Saved locally, but Google Sheets sync failed: ' + err.message);
  }
}

async function autoPullOnStartup() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#sync=')) {
    try {
      const encoded = hash.slice(6);
      const decoded = JSON.parse(decodeURIComponent(escape(atob(encoded))));
      if (decoded && decoded.sheetsUrl) {
        saveSyncConfig(decoded);
        history.replaceState(null, '', window.location.pathname + window.location.search);
        showToast('Device linked to Google Sheets! Pulling data...');
      }
    } catch (e) {
      console.error('Invalid setup link:', e);
    }
  }

  const cfg = loadSyncConfig();
  if (!cfg.sheetsUrl) return;

  const statusEl = document.getElementById('syncStatusText');
  if (!navigator.onLine) {
    statusEl.textContent = 'Offline (saved locally)';
    return;
  }

  try {
    // If there are unsynced offline edits, push them first before pulling
    if (localStorage.getItem(PENDING_SYNC_KEY) === '1') {
      statusEl.textContent = 'Syncing offline edits...';
      await pushToGoogleSheets(state, cfg.sheetsUrl, cfg.sheetsSecret);
      localStorage.removeItem(PENDING_SYNC_KEY);
      statusEl.textContent = 'Synced offline edits ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      showToast('Offline changes synced to Google Sheets!');
      return;
    }

    statusEl.textContent = 'Pulling from Sheets...';
    const remote = await pullFromGoogleSheets(cfg.sheetsUrl, cfg.sheetsSecret);
    state = { ...getDefaultData(), ...remote };
    saveState(state);
    statusEl.textContent = 'Synced from Sheets ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    render();
  } catch (err) {
    console.warn('Auto-pull skipped/failed:', err.message);
    statusEl.textContent = 'Offline / Local';
  }
}

window.addEventListener('online', () => {
  autoPullOnStartup();
});

window.addEventListener('offline', () => {
  const statusEl = document.getElementById('syncStatusText');
  if (statusEl) statusEl.textContent = 'Offline (saved locally)';
});

/* ==================== INIT ==================== */
document.addEventListener('DOMContentLoaded', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW register failed:', err));
  }
  document.getElementById('todayBadge').textContent = new Date().toLocaleDateString('en-IN', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('openSidebarBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
  });
  document.getElementById('closeSidebarBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
  });

  document.getElementById('globalSaveSyncBtn').addEventListener('click', globalSaveAndSync);
  document.getElementById('quickExportBtn').addEventListener('click', exportJSON);

  const themeBtn = document.getElementById('themeToggleBtn');
  if (localStorage.getItem('tracker_2027_dark') === '1') {
    document.body.classList.add('dark');
    themeBtn.textContent = '☀ Light Mode';
  }
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('tracker_2027_dark', isDark ? '1' : '0');
    themeBtn.textContent = isDark ? '☀ Light Mode' : '🌙 Dark Mode';
  });

  render();
  autoPullOnStartup();
});
