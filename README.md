# RZX FreeCodeCamp — Learning Dashboard

A responsive learning dashboard built with HTML, CSS and vanilla JavaScript.

## Features
- Overall progress across 20 starter lessons
- HTML, CSS, JavaScript and Python lesson checklists
- Course-level progress bars and started-course count
- Manual daily goal check-in and consecutive-day streak
- Recent lesson activity
- Dark/light theme toggle, live clock and JavaScript practice counter
- Browser-local progress persistence with input validation

## Run locally
Open `index.html` in a modern browser. No build step or backend is required.

## Data and limitations
- Progress is stored in this browser using `localStorage`; clearing site data removes it.
- Daily goal completion is a manual check-in, not an automatic study-time measurement.
- Lesson titles are starter placeholders and can be replaced as the curriculum is written.
- This version has no account, cloud sync or cross-device progress sync.
- The dashboard does not claim to track official freeCodeCamp certification progress.

## Validation
With Node.js 22 or later installed, run:

```sh
node --check app.js
node scripts/validate-dashboard.mjs
node scripts/test-dashboard-runtime.mjs
node scripts/test-accessibility.mjs
```

The accessibility test suite checks WCAG AA normal-text contrast ratios and essential keyboard navigation, focus visibility, live-region and touch-target markup. The runtime test suite uses a lightweight DOM harness to check stored-data validation, lesson interactions, LocalStorage failure rollback, theme persistence, daily goals and safe initialization. It does not replace visual testing in real mobile browsers.

GitHub Actions runs these checks for pushes to the dashboard fix branch and pull requests targeting `main`, the dashboard feature branch or the dashboard hardening branch.

## Branches
- Feature base: `feature/learning-dashboard-2026-12`
- Fix branch: `fix/dashboard-hardening-2026-12`

This work is isolated from `main` and has not been merged or deployed.
