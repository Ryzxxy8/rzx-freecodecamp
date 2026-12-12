import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("style.css", "utf8");

function readDeclarations(selectorPattern, theme) {
  const match = css.match(selectorPattern);
  assert.ok(match, "Missing " + theme + " theme color declarations");
  return Object.fromEntries(
    [...match[1].matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)/gi)]
      .map(([, name, value]) => [name, value])
  );
}

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i, "Expected three- or six-digit hex color: " + hex);
  const normalized = hex.length === 4 ? "#" + [...hex.slice(1)].map(char => char + char).join("") : hex;
  const channels = [1, 3, 5].map(index => parseInt(normalized.slice(index, index + 2), 16) / 255);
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
  assert.ok(ratio >= 4.5, label + " contrast " + ratio.toFixed(2) + ":1 is below WCAG AA 4.5:1");
  console.log("PASS " + label + ": " + ratio.toFixed(2) + ":1");
}

function token(tokens, name, theme) {
  assert.ok(tokens[name], theme + " theme is missing " + name);
  return tokens[name];
}

const dark = readDeclarations(/:root\s*\{([^}]*)\}/s, "dark");
const light = { ...dark, ...readDeclarations(/body\.light-mode\s*\{([^}]*)\}/s, "light") };
const surfaces = ["--page", "--panel", "--soft"];

for (const surface of surfaces) {
  checkPair("Dark primary text on " + surface, token(dark, "--text", "Dark"), token(dark, surface, "Dark"));
  checkPair("Light primary text on " + surface, token(light, "--text", "Light"), token(light, surface, "Light"));
  checkPair("Light muted text on " + surface, token(light, "--muted", "Light"), token(light, surface, "Light"));
}
for (const surface of ["--panel", "--soft"]) {
  checkPair("Dark muted text on " + surface, token(dark, "--muted", "Dark"), token(dark, surface, "Dark"));
}
for (const surface of ["--page", "--panel"]) {
  checkPair("Dark accent text on " + surface, token(dark, "--blue", "Dark"), token(dark, surface, "Dark"));
}

const eyebrow = css.match(/body\.light-mode\s+\.dashboard\s+\.eyebrow\s*\{[^}]*color\s*:\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)/i);
assert.ok(eyebrow, "Light-theme dashboard eyebrow color must be declared in CSS");
for (const surface of surfaces) {
  checkPair("Light eyebrow on " + surface, eyebrow[1], token(light, surface, "Light"));
}

const headerText = css.match(/\.site-header\s+p\s*\{[^}]*color\s*:\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)/i);
const headerBackground = css.match(/\.site-header\s*\{[^}]*background\s*:\s*linear-gradient\([^,]+,\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)/i);
assert.ok(headerText && headerBackground, "Header text and gradient start colors must be declared");
checkPair("Header supporting text on gradient start", headerText[1], headerBackground[1]);

const skipText = css.match(/\.skip-link\s*\{[^}]*color\s*:\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)/i);
const skipBackground = css.match(/\.skip-link\s*\{[^}]*background\s*:\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)/i);
assert.ok(skipText && skipBackground, "Skip-link foreground and background colors must be declared");
checkPair("Skip-link text", skipText[1], skipBackground[1]);

assert.match(html, /class="skip-link" href="#mainContent"/, "Skip link must target main content");
assert.match(css, /\.skip-link:focus\s*\{[^}]*transform:\s*translateY\(0\)/s, "Skip link must become visible on focus");
assert.match(css, /\.lesson-list label\s*\{[^}]*min-height:\s*44px/s, "Lesson labels need a 44px minimum target");
assert.match(css, /\.lesson-list input\s*\{[^}]*width:\s*20px/s, "Checkboxes need a 20px width");
assert.match(css, /button\s*\{[^}]*min-height:\s*44px/s, "Buttons need a 44px minimum target");
assert.match(css, /:focus-visible/, "Visible keyboard focus styles must be present");
assert.match(html, /aria-labelledby="welcomeHeading"/, "Welcome section needs an accessible name");
assert.match(html, /aria-live="polite"/, "Dynamic updates need a polite live region");

console.log("Accessibility checks passed: CSS-derived color pairs and required keyboard/touch semantics.");
