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
- Skip navigation, visible keyboard focus and mobile-friendly touch targets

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

The runtime test suite uses a lightweight DOM harness to check stored-data validation, lesson interactions, LocalStorage failure rollback, theme persistence, daily goals and safe initialization.

The accessibility test suite reads the dark- and light-theme color tokens from CSS, calculates WCAG AA normal-text contrast for configured text/surface pairs, and checks skip-link visibility, focus styles, live-region markup and minimum touch-target dimensions. These are source-level checks; they do not replace a full assistive-technology audit or real-browser keyboard testing. Real mobile-browser testing is still recommended.

GitHub Actions runs syntax, dashboard validation, runtime and accessibility checks on pushes to the dashboard branches and on pull requests targeting the configured dashboard branches, including `main`.

## Branches
- Feature base: `feature/learning-dashboard-2026-12`
- Hardening branch: `fix/dashboard-hardening-2026-12`
- Light-theme contrast branch: `fix/dashboard-light-theme-contrast-2026-12`
- Accessibility QA branch: `feature/accessibility-wcag-qa-2026-12`

The Accessibility QA branch is based on `fix/dashboard-light-theme-contrast-2026-12`. It is separate from `main` and has not been merged or deployed.
