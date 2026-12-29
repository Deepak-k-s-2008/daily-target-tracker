# Daily Target Tracker

A cinematic, deeply animated, fully customizable local-first fitness tracking web app built with **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Recharts**, and **Lucide Icons**.

## Features

- **100% Editable Lineup & Targets**: Starts with **Steps** + 10 pre-populated editable exercises (Push-ups, Squats, Pull-ups, Planks, Lunges, Burpees, Sit-ups, Jumping Jacks, Cycling, Stretching). Add custom exercises, edit names/units/targets/quick-steps/colors, reorder via drag-and-drop or arrow buttons, and archive/restore deleted items without breaking historical charts.
- **Snapshot-Aware Daily Logging**: Log, edit, or reset entries for any date (`YYYY-MM-DD`). Each date freezes its own `targetSnapshot` so adjusting today's or global targets never rewrites past completion percentages.
- **Interactive Hero Power Ring**: Multi-layered animated SVG readiness ring displaying overall Completion %, Pending Steps, Targets Met, and active Streak counter with a glowing flame icon.
- **Celebration Effects**: Gold/emerald spark burst and card pulse whenever a target hits `0` pending, plus a full-screen confetti shower and victory banner when all daily targets reach `100%`.
- **Focus / Live Workout Timer Mode**: Click any exercise title, ring, or play button to launch a full-screen countdown/stopwatch overlay with live rep/set counters, keyboard shortcuts (`Space`, `R`, `↑/↓`, `Esc`), and one-tap logging.
- **Weekly & Monthly Animated Graphs**: Interactive Recharts area chart (Actual vs. Target reference line) and stacked bar chart (Completed vs. Pending) with a dynamic dropdown covering Overall %, Steps, active exercises, and archived exercises with history.
- **16-Week Activity Heatmap**: GitHub-style momentum grid with live hover breakdowns and click-to-jump navigation.
- **Personal Records & Badges**: Automatically detects highest single-day Steps, longest streak, most targets hit, exercise PRs, and unlockable milestone badges.
- **Local-First Data Controls**: Automatic `localStorage` persistence plus Settings controls for **Seed sample 30-day data** (generates 90 days of realistic streaks & PRs), **Export JSON**, **Import JSON**, **Clear all logs**, and **Reset to defaults**.

## Getting Started

```bash
cd daily-target-tracker
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
