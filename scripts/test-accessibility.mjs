import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("style.css", "utf8");

function luminance(hex) {
  const value = hex.replace("#", "");
  assert.match(value, /^[0-9a-f]{6}$/i, "Expected a six-digit hex color: " + hex);
  const channels = [0, 2, 4].map(index => parseInt(value.slice(index, index + 2), 16) / 255);
  const linear = channels.map(channel =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

const checks = [
  ["Dark primary text", "#edf4ff", "#0b1120", 4.5],
  ["Dark muted text", "#a8b6ca", "#151f32", 4.5],
  ["Light primary text", "#172033", "#f1f5f9", 4.5],
  ["Light muted text on white", "#5b6b80", "#ffffff", 4.5],
  ["Light muted text on soft surface", "#5b6b80", "#eef3fa", 4.5],
  ["Light theme eyebrow", "#1d4ed8", "#f1f5f9", 4.5],
  ["Skip link text", "#ffffff", "#1d4ed8", 4.5],
  ["Header supporting text", "#d7e5ff", "#142b55", 4.5]
];

for (const [label, foreground, background, minimum] of checks) {
  const value = contrast(foreground, background);
  assert.ok(value >= minimum, label + " contrast " + value.toFixed(2) + ":1 is below " + minimum + ":1");
  console.log("PASS " + label + ": " + value.toFixed(2) + ":1");
}

assert.match(html, /class="skip-link" href="#mainContent"/, "Skip link must target main content");
assert.match(css, /\.skip-link:focus\s*\{[^}]*transform:\s*translateY\(0\)/s, "Skip link must become visible on focus");
assert.match(css, /\.lesson-list label\s*\{[^}]*min-height:\s*44px/s, "Lesson labels need a 44px minimum target");
assert.match(css, /\.lesson-list input\s*\{[^}]*width:\s*20px/s, "Checkboxes need a 20px width");
assert.match(css, /button\s*\{[^}]*min-height:\s*44px/s, "Buttons need a 44px minimum target");
assert.match(css, /:focus-visible/, "Visible keyboard focus styles must be present");
assert.match(html, /aria-labelledby="welcomeHeading"/, "Welcome section needs an accessible name");
assert.match(html, /aria-live="polite"/, "Dynamic updates need a polite live region");

console.log("Accessibility checks passed: " + checks.length + " WCAG AA text contrast pairs and required keyboard/touch semantics.");
