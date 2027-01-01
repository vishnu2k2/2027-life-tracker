// 2027 Personal Progress, Tasks & Journal Tracker - Data & State Store
// Mirrors the 2027 Personal Progress Excel workbook + Daily Tasks + Journaling + Cloud Sync

const STORAGE_KEY = 'tracker_2027_v1';
const SYNC_CFG_KEY = 'tracker_2027_sync_cfg';

function generate2027Weeks() {
  const weeks = [];
  const start = new Date(Date.UTC(2027, 0, 1)); // 01-Jan-2027
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 0; i < 53; i++) {
    const d = new Date(start.getTime() + i * 7 * 86400000);
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mmm = months[d.getUTCMonth()];
    const yyyy = d.getUTCFullYear();
    const iso = d.toISOString().slice(0, 10);
    weeks.push({
      week: i + 1,
      weekStarting: `${dd}-${mmm}-${yyyy}`,
      isoDate: iso
    });
  }
  return weeks;
}

const WEEKS_2027 = generate2027Weeks();

function getDefaultData() {
  return {
    version: 1,
    lastUpdated: new Date().toISOString(),
    focusText:
      'Build a ₹50,000 emergency fund, set aside ₹12,000 for the June Bangalore trip, build an athletic physique, improve consistency and mental wellbeing, and steadily develop Computer Vision + Applied AI skills toward a higher-paying role.',
    assumptions: {
      startingEmergencyFund: 20000,
      emergencyFundTarget: 50000,
      bangaloreTripBudget: 12000,
      monthlySavingsJanFeb: 7000,
      monthlySavingsMarJun: 7000,
      tripAllocMarJun: 3000,
      efAllocMarJun: 4000,
      essentialExpensesMonthly: 35000,
      emi1Amount: 3500,
      emi1FinalMonth: 'February',
      emi2Amount: 7500,
      emi2FinalMonth: 'September',
      bikeServiceAllowance: 10000
    },
    goals: [
      {
        id: 'g1',
        area: 'Finance',
        goal: 'Build an emergency fund',
        target: '₹50,000',
        starting: '₹20,000 currently set aside for immediate emergency use',
        targetDate: '2027-12-31',
        notes: 'The remaining gap is ₹30,000 if the starting balance is still ₹20,000.',
        status: 'In Progress'
      },
      {
        id: 'g2',
        area: 'Finance',
        goal: 'Save for the Bangalore trip',
        target: '₹12,000',
        starting: '₹0 tracked here',
        targetDate: '2027-06-30',
        notes: 'Planned contribution: ₹3,000/month from March through June.',
        status: 'Planned'
      },
      {
        id: 'g3',
        area: 'Finance',
        goal: 'Manage existing EMIs',
        target: '₹3,500 EMI ends Feb; ₹7,500 EMI ends Sep',
        starting: 'Approx. ₹11,000/month combined',
        targetDate: '2027-09-30',
        notes: 'Amounts and closure months are editable assumptions.',
        status: 'In Progress'
      },
      {
        id: 'g4',
        area: 'Finance',
        goal: 'Plan bike servicing',
        target: '3 services: Jun, Sep, Dec',
        starting: '₹10,000 annual allowance',
        targetDate: '2027-12-31',
        notes: 'Assumed ₹10,000 is the total annual allowance, not per service; change if needed.',
        status: 'Planned'
      },
      {
        id: 'g5',
        area: 'Fitness',
        goal: 'Build muscle and an athletic physique',
        target: 'Track weekly workouts, duration and body weight',
        starting: '58 kg; 165 cm; home workouts; about 60 minutes',
        targetDate: '2027-12-31',
        notes: 'No fixed weight target assumed. Set a realistic target after tracking.',
        status: 'In Progress'
      },
      {
        id: 'g6',
        area: 'Wellbeing',
        goal: 'Improve consistency and mental wellbeing',
        target: 'Track sleep, mood and stress weekly',
        starting: 'Usually 6–7 hours sleep',
        targetDate: '2027-12-31',
        notes: 'Use the weekly log to notice patterns, not to judge individual days.',
        status: 'In Progress'
      },
      {
        id: 'g7',
        area: 'Career',
        goal: 'Learn Computer Vision with Applied AI',
        target: 'At least 8 learning hours/week',
        starting: 'Weekdays 30 min/day; weekends 3 hours/day planned',
        targetDate: '2027-12-31',
        notes: 'Your planned schedule totals about 8.5 hours/week; tracker target is 8.',
        status: 'In Progress'
      },
      {
        id: 'g8',
        area: 'Career',
        goal: 'Prepare for a higher-paying job switch',
        target: 'Build skills, portfolio and interview readiness',
        starting: 'Working toward a company switch',
        targetDate: '2027-12-31',
        notes: 'Record projects, applications and interview actions in Career Learning.',
        status: 'In Progress'
      }
    ],
    finance: [
      { month: 'Jan', plannedEF: 7000, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 3500, emi2: 7500, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Feb', plannedEF: 7000, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 3500, emi2: 7500, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Mar', plannedEF: 4000, actualEF: null, efWithdrawal: 0, plannedTrip: 3000, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 7500, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Apr', plannedEF: 4000, actualEF: null, efWithdrawal: 0, plannedTrip: 3000, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 7500, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'May', plannedEF: 4000, actualEF: null, efWithdrawal: 0, plannedTrip: 3000, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 7500, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Jun', plannedEF: 4000, actualEF: null, efWithdrawal: 0, plannedTrip: 3000, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 7500, bikeDue: 'Yes', bikeCost: null, notes: '' },
      { month: 'Jul', plannedEF: 0, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 7500, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Aug', plannedEF: 0, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 7500, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Sep', plannedEF: 0, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 7500, bikeDue: 'Yes', bikeCost: null, notes: '' },
      { month: 'Oct', plannedEF: 0, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 0, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Nov', plannedEF: 0, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 0, bikeDue: 'No', bikeCost: null, notes: '' },
      { month: 'Dec', plannedEF: 0, actualEF: null, efWithdrawal: 0, plannedTrip: 0, actualTrip: null, tripSpend: 0, emi1: 0, emi2: 0, bikeDue: 'Yes', bikeCost: null, notes: '' }
    ],
    careerLearning: WEEKS_2027.map((w) => ({
      week: w.week,
      weekStarting: w.weekStarting,
      isoDate: w.isoDate,
      targetHours: 8.0,
      actualHours: null,
      topics: '',
      practicalOutput: '',
      portfolioLink: '',
      jobAction: '',
      notes: ''
    })),
    fitnessWellbeing: WEEKS_2027.map((w) => ({
      week: w.week,
      weekStarting: w.weekStarting,
      isoDate: w.isoDate,
      workoutsCompleted: null,
      workoutTarget: null,
      totalMinutes: null,
      avgSleep: null,
      avgMood: null,
      avgStress: null,
      weightKg: null,
      notes: ''
    })),
    quarterlyReviews: [
      {
        quarter: 'Q1',
        reviewDate: '31-Mar-2027',
        efBalance: null,
        tripBalance: null,
        learningHours: null,
        weeksMeeting8h: null,
        workoutsCompleted: null,
        avgSleep: null,
        careerProgress: '',
        wins: '',
        challenges: '',
        status: 'Not Started'
      },
      {
        quarter: 'Q2',
        reviewDate: '30-Jun-2027',
        efBalance: null,
        tripBalance: null,
        learningHours: null,
        weeksMeeting8h: null,
        workoutsCompleted: null,
        avgSleep: null,
        careerProgress: '',
        wins: '',
        challenges: '',
        status: 'Not Started'
      },
      {
        quarter: 'Q3',
        reviewDate: '30-Sep-2027',
        efBalance: null,
        tripBalance: null,
        learningHours: null,
        weeksMeeting8h: null,
        workoutsCompleted: null,
        avgSleep: null,
        careerProgress: '',
        wins: '',
        challenges: '',
        status: 'Not Started'
      },
      {
        quarter: 'Q4',
        reviewDate: '31-Dec-2027',
        efBalance: null,
        tripBalance: null,
        learningHours: null,
        weeksMeeting8h: null,
        workoutsCompleted: null,
        avgSleep: null,
        careerProgress: '',
        wins: '',
        challenges: '',
        status: 'Not Started'
      }
    ],
    // Daily tasks keyed by YYYY-MM-DD
    dailyTasks: {},
    // Daily journal entries keyed by YYYY-MM-DD
    journals: {}
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const def = getDefaultData();
      saveState(def);
      return def;
    }
    const parsed = JSON.parse(raw);
    return { ...getDefaultData(), ...parsed };
  } catch (e) {
    console.error('Failed to load state, using defaults:', e);
    return getDefaultData();
  }
}

function saveState(state) {
  state.lastUpdated = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function computeFinanceRows(state) {
  const startEF = Number(state.assumptions.startingEmergencyFund) || 0;
  let cumActualEF = 0;
  let cumWithdrawal = 0;
  let cumPlannedEF = 0;
  let cumActualTrip = 0;
  let cumTripSpend = 0;

  return state.finance.map((row) => {
    const pEF = Number(row.plannedEF) || 0;
    const aEF = row.actualEF === null || row.actualEF === '' ? 0 : Number(row.actualEF) || 0;
    const wEF = Number(row.efWithdrawal) || 0;
    const aTrip = row.actualTrip === null || row.actualTrip === '' ? 0 : Number(row.actualTrip) || 0;
    const sTrip = Number(row.tripSpend) || 0;

    cumPlannedEF += pEF;
    cumActualEF += aEF;
    cumWithdrawal += wEF;
    cumActualTrip += aTrip;
    cumTripSpend += sTrip;

    return {
      ...row,
      actualEFClosing: startEF + cumActualEF - cumWithdrawal,
      plannedEFClosing: startEF + cumPlannedEF,
      actualTripBalance: cumActualTrip - cumTripSpend
    };
  });
}

function computeDashboardKPIs(state) {
  const finRows = computeFinanceRows(state);
  const lastFin = finRows[finRows.length - 1];

  const totalLearningHours = state.careerLearning.reduce(
    (sum, w) => sum + (w.actualHours !== null && w.actualHours !== '' ? Number(w.actualHours) || 0 : 0),
    0
  );
  const weeks8Plus = state.careerLearning.filter(
    (w) => w.actualHours !== null && w.actualHours !== '' && Number(w.actualHours) >= 8
  ).length;

  const totalWorkouts = state.fitnessWellbeing.reduce(
    (sum, w) => sum + (w.workoutsCompleted !== null && w.workoutsCompleted !== '' ? Number(w.workoutsCompleted) || 0 : 0),
    0
  );

  const completedReviews = state.quarterlyReviews.filter((q) => q.status === 'Completed').length;

  const todayISO = getTodayISO();
  const todaysTasks = state.dailyTasks[todayISO] || [];
  const todaysDone = todaysTasks.filter((t) => t.completed).length;

  return {
    efActual: lastFin.actualEFClosing,
    efTarget: Number(state.assumptions.emergencyFundTarget) || 50000,
    tripActual: lastFin.actualTripBalance,
    tripTarget: Number(state.assumptions.bangaloreTripBudget) || 12000,
    learningHours: totalLearningHours,
    weeks8Plus,
    workoutsLogged: totalWorkouts,
    reviewsCompleted: completedReviews,
    todaysDone,
    todaysTotal: todaysTasks.length,
    finRows
  };
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatINR(num) {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return '₹0';
  const n = Math.round(Number(num));
  const sign = n < 0 ? '-' : '';
  return `${sign}₹${Math.abs(n).toLocaleString('en-IN')}`;
}

// Sync Config & GitHub Gist Cloud Sync
function loadSyncConfig() {
  try {
    return JSON.parse(localStorage.getItem(SYNC_CFG_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveSyncConfig(cfg) {
  localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
}

async function pushToGitHubGist(state, token, gistId) {
  if (!token) throw new Error('GitHub Personal Access Token is required.');
  const payload = {
    description: '2027 Personal Progress, Tasks & Journal Tracker Backup',
    public: false,
    files: {
      '2027-tracker-data.json': {
        content: JSON.stringify(state, null, 2)
      }
    }
  };

  const url = gistId ? `https://api.github.com/gists/${gistId}` : 'https://api.github.com/gists';
  const method = gistId ? 'PATCH' : 'POST';

  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub API error (${res.status}): ${errText}`);
  }
  const data = await res.json();
  return data.id;
}

async function pullFromGitHubGist(token, gistId) {
  if (!token || !gistId) throw new Error('Both GitHub Token and Gist ID are required to pull.');
  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json'
    }
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub API error (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const file = data.files && data.files['2027-tracker-data.json'];
  if (!file || !file.content) {
    throw new Error('Could not find 2027-tracker-data.json inside that Gist.');
  }
  return JSON.parse(file.content);
}

// Google Sheets (Apps Script Web App) Sync
async function pushToGoogleSheets(state, webAppUrl, secret) {
  if (!webAppUrl) throw new Error('Google Apps Script Web App URL is required.');
  const res = await fetch(webAppUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ secret: secret || '', state })
  });
  if (!res.ok) {
    throw new Error(`Google Sheets HTTP error (${res.status})`);
  }
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.error || 'Failed to sync to Google Sheets.');
  }
  return data;
}

async function pullFromGoogleSheets(webAppUrl, secret) {
  if (!webAppUrl) throw new Error('Google Apps Script Web App URL is required.');
  const sep = webAppUrl.includes('?') ? '&' : '?';
  const url = secret ? `${webAppUrl}${sep}secret=${encodeURIComponent(secret)}` : webAppUrl;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Google Sheets HTTP error (${res.status})`);
  }
  const data = await res.json();
  if (!data.ok || !data.state) {
    throw new Error(data.error || 'Failed to pull data from Google Sheets.');
  }
  return data.state;
}
