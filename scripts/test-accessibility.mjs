import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("style.css", "utf8");

function readColorTokens(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rule = css.match(new RegExp("(?:^|\\})\\s*" + escaped + "\\s*\\{([^}]*)\\}", "s"));
  assert.ok(rule, "Missing CSS color-token block: " + selector);
  return Object.fromEntries(
    [...rule[1].matchAll(/(--[a-z-]+)\\s*:\\s*(#[0-9a-f]{6})/gi)]
      .map(([, name, value]) => [name, value])
  );
}

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i, "Expected a six-digit CSS hex color: " + hex);
  const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = channels.map(channel =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function checkPair(label, foreground, background) {
  const ratio = contrast(foreground, background);
  assert.ok(
    ratio >= 4.5,
    label + " contrast " + ratio.toFixed(2) + ":1 is below WCAG AA 4.5:1"
  );
  console.log("PASS " + label + ": " + ratio.toFixed(2) + ":1");
}

function requireToken(tokens, name, theme) {
  assert.ok(tokens[name], theme + " theme is missing CSS token " + name);
  return tokens[name];
}

const dark = readColorTokens(":root");
const light = readColorTokens("body.light-mode");
const surfaces = ["--page", "--panel", "--soft"];

for (const surface of surfaces) {
  checkPair(
    "Dark primary text on " + surface,
    requireToken(dark, "--text", "Dark"),
    requireToken(dark, surface, "Dark")
  );
}
for (const surface of ["--panel", "--soft"]) {
  checkPair(
    "Dark muted text on " + surface,
    requireToken(dark, "--muted", "Dark"),
    requireToken(dark, surface, "Dark")
  );
}
for (const surface of ["--page", "--panel"]) {
  checkPair(
    "Dark accent text on " + surface,
    requireToken(dark, "--blue", "Dark"),
    requireToken(dark, surface, "Dark")
  );
}
for (const surface of surfaces) {
  checkPair(
    "Light primary text on " + surface,
    requireToken(light, "--text", "Light"),
    requireToken(light, surface, "Light")
  );
  checkPair(
    "Light muted text on " + surface,
    requireToken(light, "--muted", "Light"),
    requireToken(light, surface, "Light")
  );
}
const lightEyebrow = css.match(/body\\.light-mode \\.dashboard \\.eyebrow\\s*\\{[^}]*color\\s*:\\s*(#[0-9a-f]{6})/i);
assert.ok(lightEyebrow, "Light-theme dashboard eyebrow color must be declared in CSS");
for (const surface of surfaces) {
  checkPair(
    "Light eyebrow text on " + surface,
    lightEyebrow[1],
    requireToken(light, surface, "Light")
  );
}

assert.match(html, /class="skip-link" href="#mainContent"/, "Skip link must target main content");
assert.match(css, /\\.skip-link:focus\\s*\\{[^}]*transform:\\s*translateY\\(0\\)/s, "Skip link must become visible on focus");
assert.match(css, /\\.lesson-list label\\s*\\{[^}]*min-height:\\s*44px/s, "Lesson labels need a 44px minimum target");
assert.match(css, /\\.lesson-list input\\s*\\{[^}]*width:\\s*20px/s, "Checkboxes need a 20px width");
assert.match(css, /button\\s*\\{[^}]*min-height:\\s*44px/s, "Buttons need a 44px minimum target");
assert.match(css, /:focus-visible/, "Visible keyboard focus styles must be present");
assert.match(html, /aria-labelledby="welcomeHeading"/, "Welcome section needs an accessible name");
assert.match(html, /aria-live="polite"/, "Dynamic updates need a polite live region");

console.log("Accessibility checks passed: CSS-derived theme contrast pairs and required keyboard/touch semantics.");
