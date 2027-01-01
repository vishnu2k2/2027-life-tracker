# 2027 Personal Progress, Tasks & Journal Tracker

A zero-dependency, responsive web application built from your 2027 Personal Progress Excel workbook, enhanced with **Daily Tasks**, **Daily Journaling**, **Interactive Progressive Charts**, and **Cross-Device Cloud Sync (GitHub Gist / JSON)**.

## Features
- **Interactive Dashboard**: Live KPIs (Emergency Fund, Bangalore Trip Fund, Career Learning Hours, Workouts, Quarterly Reviews, Today's Tasks, EMI Countdown) and progressive charts.
- **Daily Tasks**: Add tasks by category (`Career / AI`, `Fitness`, `Finance`, `Wellbeing`, `Personal`), priority, and estimated minutes; quick-add goal templates; 14-day completion chart.
- **Daily Journal**: Mood (1–5), Stress (1–5), Sleep (hrs), structured reflection prompts (Wins, Learned/Built, Challenges/Gratitude), tags, and searchable timeline.
- **Finance Tracker**: All 12 months of 2027 with planned vs actual Emergency Fund, Trip Fund, EMI schedule, Bike Servicing, and live formulas.
- **Career & Applied AI Learning**: All 53 weeks of 2027 with 8h/week target, variance calculation, topics, experiments, portfolio links, and job-search actions.
- **Fitness & Wellbeing**: All 53 weeks of 2027 tracking workouts, minutes, sleep, mood, stress, weight (starting 58 kg, 165 cm), and trend charts.
- **2027 Goals & Quarterly Reviews**: Editable goals, financial assumptions (updates Finance & Dashboard live), and Q1–Q4 review snapshots.
- **Cross-Device Sync**: Works offline via `localStorage`, plus **Export/Import JSON** and optional **GitHub Gist Sync** to use seamlessly across phone, tablet, and laptop.

## Free Hosting (Access on Any Device)

### Option 1: Netlify Drop (Fastest — 30 seconds, no Git required)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) in your browser and sign in (free).
2. Drag and drop the entire `2027-life-tracker` folder onto the page.
3. Netlify gives you an instant `https://your-site.netlify.app` URL you can bookmark on your phone and laptop.

### Option 2: GitHub Pages (Free forever, easy updates)
1. Create a new repository on [github.com](https://github.com) (e.g., `2027-life-tracker`).
2. Inside this folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial 2027 tracker"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/2027-life-tracker.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
4. Your site will be live at `https://<YOUR_USERNAME>.github.io/2027-life-tracker/`.

### Syncing Data Across Devices
Since static sites store data in your browser (`localStorage`), you can sync between phone and laptop in two ways:
- **Quick**: Click **Sync & Backup → Export JSON** on one device and **Import JSON** on the other.
- **Automatic Cloud Sync (Free)**: Create a GitHub Personal Access Token (classic, `gist` scope only), paste it in **Sync & Backup → GitHub Gist Sync**, and click **Push to Cloud** / **Pull from Cloud** from any device.
