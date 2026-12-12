import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("style.css", "utf8");
const js = readFileSync("app.js", "utf8");
const workflow = readFileSync(".github/workflows/dashboard-ci.yml", "utf8");
const readme = readFileSync("README.md", "utf8");

assert.match(html, /href="style\.css"/, "HTML must load style.css");
assert.match(html, /src="app\.js" defer/, "HTML must load app.js with defer");

const requiredIds = [
  "liveClock", "themeButton", "goalButton", "goalStatus", "streakText",
  "overallPercent", "completedLessons", "overallProgress",
  "coursesInProgress", "activityList", "messageButton", "countButton",
  "resetButton", "clickCount", "message"
];
for (const id of requiredIds) {
  assert.ok(html.includes('id="' + id + '"'), "Missing HTML element id: " + id);
  assert.ok(js.includes('"#' + id + '"'), "JavaScript does not reference #" + id);
}

const lessonIds = [...html.matchAll(/data-lesson="([^"]+)"/g)].map(match => match[1]);
assert.equal(lessonIds.length, 20, "Expected exactly 20 lesson checkboxes");
assert.equal(new Set(lessonIds).size, 20, "Lesson IDs must be unique");

for (const course of ["html", "css", "javascript", "python"]) {
  assert.ok(html.includes('data-course="' + course + '"'), "Missing course card: " + course);
  assert.ok(js.includes(course + ":"), "Missing course configuration: " + course);
}

assert.match(css, /@media\s*\(max-width:\s*700px\)/, "Missing mobile responsive breakpoint");
assert.match(css, /body\.light-mode/, "Missing light theme styles");
assert.match(css, /body\.light-mode \.dashboard \.eyebrow\{color:#1d4ed8\}/, "Dashboard eyebrow text must use a higher-contrast color in light theme");
assert.match(css, /\.site-header h1\{color:#edf4ff\}/, "Header text must retain contrast in light mode");
assert.match(js, /VALID_LESSON_IDS/, "Progress must be limited to known lesson IDs");
assert.match(js, /isValidDateKey/, "Stored goal dates must be validated");
assert.match(js, /Number\.isFinite\(Date\.parse\(item\.at\)\)/, "Activity timestamps must be validated");
assert.match(js, /aria-valuenow/, "Progress bars must expose current values accessibly");
assert.match(workflow, /pull_request:[\s\S]*?branches:\s*\n(?:\s+- .*\n)*\s+- fix\/dashboard-light-theme-contrast-2026-12\s*\n/, "Pull requests targeting the PR #3 base branch must run CI");
assert.match(readme, /localStorage/, "README must explain local browser storage");
assert.equal(css.includes("\\n"), false, "CSS must not contain literal \\n separators");
assert.ok(workflow.includes("node scripts/test-dashboard-runtime.mjs"), "CI must run runtime tests");
assert.ok(readme.includes("test-dashboard-runtime.mjs"), "README must document runtime tests");


console.log("Dashboard static validation passed.");
console.log("- Required HTML/JS element IDs: " + requiredIds.length);
console.log("- Unique lesson checkboxes: " + lessonIds.length);
console.log("- Course cards: 4");
console.log("- Data validation, accessibility, theme contrast and CI coverage: present");

