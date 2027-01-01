// Paste this entire code into Google Sheets -> Extensions -> Apps Script
// Then click Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone)

const SYNC_SECRET = ''; // Optional: set a passphrase here (e.g. 'my2027secret') and enter the same in the web app

function doGet(e) {
  try {
    if (SYNC_SECRET && (!e || !e.parameter || e.parameter.secret !== SYNC_SECRET)) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid secret key.' });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const stateSheet = ss.getSheetByName('_AppState');
    if (!stateSheet) {
      return jsonResponse({ ok: false, error: 'No synced data found yet. Push from the web app first.' });
    }
    const chunks = stateSheet.getRange('A1:A' + Math.max(1, stateSheet.getLastRow())).getValues();
    const raw = chunks.map(function (r) { return r[0]; }).join('');
    if (!raw) {
      return jsonResponse({ ok: false, error: 'No state data in _AppState.' });
    }
    return jsonResponse({ ok: true, state: JSON.parse(raw) });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (SYNC_SECRET && body.secret !== SYNC_SECRET) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid secret key.' });
    }
    const state = body.state;
    if (!state) {
      return jsonResponse({ ok: false, error: 'Missing state payload.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Save full JSON state in hidden/internal _AppState tab (chunked to stay under 50k chars/cell)
    let stateSheet = ss.getSheetByName('_AppState');
    if (!stateSheet) stateSheet = ss.insertSheet('_AppState');
    stateSheet.clearContents();
    const jsonStr = JSON.stringify(state);
    const chunkSize = 45000;
    const rows = [];
    for (let i = 0; i < jsonStr.length; i += chunkSize) {
      rows.push([jsonStr.slice(i, i + chunkSize)]);
    }
    stateSheet.getRange(1, 1, rows.length, 1).setValues(rows);

    // 2. Write human-readable tabs so you can also view everything in Google Sheets
    writeTable(ss, 'Finance',
      ['Month', 'Planned EF', 'Actual EF', 'EF Withdrawal', 'Planned Trip', 'Actual Trip', 'Trip Spend', 'EMI 1', 'EMI 2', 'Bike Due', 'Bike Cost', 'Notes'],
      (state.finance || []).map(function (r) {
        return [r.month, r.plannedEF, r.actualEF, r.efWithdrawal, r.plannedTrip, r.actualTrip, r.tripSpend, r.emi1, r.emi2, r.bikeDue, r.bikeCost, r.notes];
      })
    );

    writeTable(ss, 'Career Learning',
      ['Week', 'Week Starting', 'Target Hours', 'Actual Hours', 'Topics', 'Practical Output', 'Portfolio Link', 'Job Action', 'Notes'],
      (state.careerLearning || []).map(function (r) {
        return [r.week, r.weekStarting, r.targetHours, r.actualHours, r.topics, r.practicalOutput, r.portfolioLink, r.jobAction, r.notes];
      })
    );

    writeTable(ss, 'Fitness & Wellbeing',
      ['Week', 'Week Starting', 'Workouts', 'Target', 'Minutes', 'Avg Sleep', 'Avg Mood', 'Avg Stress', 'Weight (kg)', 'Notes'],
      (state.fitnessWellbeing || []).map(function (r) {
        return [r.week, r.weekStarting, r.workoutsCompleted, r.workoutTarget, r.totalMinutes, r.avgSleep, r.avgMood, r.avgStress, r.weightKg, r.notes];
      })
    );

    const taskRows = [];
    Object.keys(state.dailyTasks || {}).sort().forEach(function (date) {
      (state.dailyTasks[date] || []).forEach(function (t) {
        taskRows.push([date, t.title, t.category, t.priority, t.minutes, t.completed ? 'Done' : 'Pending']);
      });
    });
    writeTable(ss, 'Daily Tasks', ['Date', 'Task', 'Category', 'Priority', 'Minutes', 'Status'], taskRows);

    const journalRows = Object.keys(state.journals || {}).sort().map(function (date) {
      const j = state.journals[date];
      return [date, j.mood, j.stress, j.sleep, j.wins, j.learned, j.challenges, j.notes, j.tags];
    });
    writeTable(ss, 'Daily Journal', ['Date', 'Mood', 'Stress', 'Sleep (hrs)', 'Wins', 'Learned / Built', 'Challenges & Gratitude', 'Notes', 'Tags'], journalRows);

    return jsonResponse({ ok: true, syncedAt: new Date().toISOString() });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function writeTable(ss, name, headers, rows) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  sheet.clearContents();
  const data = [headers].concat(rows);
  if (data.length > 0) {
    sheet.getRange(1, 1, data.length, headers.length).setValues(data);
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
