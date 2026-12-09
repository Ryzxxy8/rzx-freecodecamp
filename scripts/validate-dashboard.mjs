import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("style.css", "utf8");
const js = readFileSync("app.js", "utf8");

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
  assert.ok(js.includes('"' + "#" + id + '"'), "JavaScript does not reference #" + id);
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
assert.match(js, /localStorage/, "Progress persistence must use localStorage");
assert.match(js, /aria-valuenow/, "Progress bar must expose its current value accessibly");

console.log("Dashboard static validation passed.");
console.log("- Required HTML/JS element IDs: " + requiredIds.length);
console.log("- Unique lesson checkboxes: " + lessonIds.length);
console.log("- Course cards: 4");
console.log("- Responsive and theme styles: present");
