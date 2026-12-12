"use strict";

const STORAGE_KEY = "rzx-freecodecamp-dashboard-v1";
const THEME_KEY = "rzx-freecodecamp-theme-v1";
const COURSE_NAMES = {
  html: "HTML Fundamentals",
  css: "CSS Fundamentals",
  javascript: "JavaScript Basics",
  python: "Python Fundamentals"
};
const LESSONS_PER_COURSE = 5;
const VALID_LESSON_IDS = new Set(
  Object.keys(COURSE_NAMES).flatMap(course =>
    Array.from({ length: LESSONS_PER_COURSE }, (_, index) => course + "-" + (index + 1))
  )
);

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

function isValidDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function loadState() {
  const emptyState = { completed: [], activity: [], goalDates: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;

    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return emptyState;

    const completed = Array.isArray(data.completed)
      ? [...new Set(data.completed.filter(id =>
          typeof id === "string" && VALID_LESSON_IDS.has(id)
        ))]
      : [];

    const activity = Array.isArray(data.activity)
      ? data.activity
          .filter(item =>
            item &&
            typeof item === "object" &&
            !Array.isArray(item) &&
            typeof item.title === "string" &&
            item.title.length > 0 &&
            item.title.length <= 180 &&
            typeof item.at === "string" &&
            Number.isFinite(Date.parse(item.at))
          )
          .slice(0, 6)
          .map(item => ({ title: item.title, at: item.at }))
      : [];

    const goalDates = Array.isArray(data.goalDates)
      ? [...new Set(data.goalDates.filter(isValidDateKey))].sort()
      : [];

    return { completed, activity, goalDates };
  } catch {
    return emptyState;
  }
}

let state = loadState();
let practiceCount = 0;

function announce(message) {
  const messageElement = $("#message");
  if (messageElement) messageElement.textContent = message;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    announce("Could not save progress. Check your browser storage settings.");
    return false;
  }
}

function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function calculateStreak() {
  let streak = 0;
  const cursor = new Date();

  if (!state.goalDates.includes(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (state.goalDates.includes(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function updateGoal() {
  const today = dateKey();
  const done = state.goalDates.includes(today);
  $("#goalStatus").textContent = done ? "Today's goal completed ✓" : "Not completed yet";
  $("#goalButton").textContent = done ? "Goal completed" : "Complete today's goal";
  $("#goalButton").disabled = done;
  const streak = calculateStreak();
  $("#streakText").textContent =
    "Study streak: " + streak + (streak === 1 ? " day" : " days");
}

function renderActivity() {
  const list = $("#activityList");
  list.replaceChildren();

  if (!state.activity.length) {
    const item = document.createElement("li");
    item.className = "empty-activity";
    item.textContent = "Your completed lessons will appear here.";
    list.append(item);
    return;
  }

  state.activity.forEach(entry => {
    const item = document.createElement("li");
    const date = new Date(entry.at);
    item.textContent = entry.title + " — " +
      (Number.isNaN(date.getTime()) ? "Recently" : date.toLocaleString());
    list.append(item);
  });
}

function updateProgressBar(element, value, label) {
  element.style.width = value + "%";
  element.setAttribute("role", "progressbar");
  element.setAttribute("aria-label", label);
  element.setAttribute("aria-valuemin", "0");
  element.setAttribute("aria-valuemax", "100");
  element.setAttribute("aria-valuenow", String(value));
}

function updateDashboard() {
  const completedCount = state.completed.length;
  const total = VALID_LESSON_IDS.size;
  const overallPercent = Math.round((completedCount / total) * 100);

  $("#overallPercent").textContent = overallPercent + "%";
  $("#completedLessons").textContent = completedCount + " / " + total;
  updateProgressBar($("#overallProgress"), overallPercent, "Overall learning progress");

  let startedCourses = 0;
  Object.keys(COURSE_NAMES).forEach(course => {
    const count = state.completed.filter(id => id.startsWith(course + "-")).length;
    if (count > 0) startedCourses += 1;

    const percent = Math.round((count / LESSONS_PER_COURSE) * 100);
    const card = $('[data-course="' + course + '"]');
    card.querySelector("[data-progress-label]").textContent =
      count + " of " + LESSONS_PER_COURSE + " lessons";
    card.querySelector("[data-percent]").textContent = percent + "%";
    updateProgressBar(
      card.querySelector("[data-progress]"),
      percent,
      COURSE_NAMES[course] + " progress"
    );
  });

  $("#coursesInProgress").textContent = String(startedCourses);
  $$("[data-lesson]").forEach(input => {
    input.checked = state.completed.includes(input.dataset.lesson);
  });

  renderActivity();
  updateGoal();
}

function applyTheme(isLight) {
  document.body.classList.toggle("light-mode", isLight);
  $("#themeButton").textContent = isLight ? "Switch to Dark Mode" : "Switch to Light Mode";
  $("#themeButton").setAttribute("aria-pressed", String(isLight));
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "light";
  } catch {
    return false;
  }
}

function initializeDashboard() {
  const requiredSelectors = [
    "#liveClock", "#themeButton", "#goalButton", "#goalStatus", "#streakText",
    "#overallPercent", "#completedLessons", "#overallProgress",
    "#coursesInProgress", "#activityList", "#messageButton", "#countButton",
    "#resetButton", "#clickCount", "#message"
  ];
  const missing = requiredSelectors.filter(selector => !$(selector));
  const missingCourses = Object.keys(COURSE_NAMES).filter(course => {
    const card = $('[data-course="' + course + '"]');
    return !card ||
      !card.querySelector("[data-progress-label]") ||
      !card.querySelector("[data-percent]") ||
      !card.querySelector("[data-progress]");
  });
  const lessonInputs = $$("[data-lesson]");
  const lessonIds = lessonInputs.map(input => input.dataset.lesson);
  const invalidLessons = lessonIds.length !== VALID_LESSON_IDS.size ||
    new Set(lessonIds).size !== lessonIds.length ||
    lessonIds.some(id => !VALID_LESSON_IDS.has(id));

  if (missing.length || missingCourses.length || invalidLessons) {
    announce("Dashboard could not start because required page elements are missing or invalid.");
    return false;
  }

  applyTheme(loadTheme());

  lessonInputs.forEach(input => {
    input.addEventListener("change", () => {
      const id = input.dataset.lesson;
      if (!VALID_LESSON_IDS.has(id)) {
        updateDashboard();
        return;
      }

      const previousState = JSON.stringify(state);
      const title = input.parentElement ? input.parentElement.textContent.trim() : id;
      if (input.checked && !state.completed.includes(id)) {
        state.completed.push(id);
        state.activity.unshift({
          title: COURSE_NAMES[id.split("-")[0]] + ": " + title,
          at: new Date().toISOString()
        });
      } else if (!input.checked && state.completed.includes(id)) {
        state.completed = state.completed.filter(value => value !== id);
        state.activity.unshift({
          title: "Reopened: " + title,
          at: new Date().toISOString()
        });
      }

      state.activity = state.activity.slice(0, 6);
      if (!saveState()) state = JSON.parse(previousState);
      updateDashboard();
    });
  });

  $("#goalButton").addEventListener("click", () => {
    const today = dateKey();
    if (state.goalDates.includes(today)) return;

    const previousState = JSON.stringify(state);
    state.goalDates.push(today);
    state.goalDates.sort();
    if (!saveState()) state = JSON.parse(previousState);
    updateGoal();
  });

  $("#themeButton").addEventListener("click", () => {
    const wasLight = document.body.classList.contains("light-mode");
    const nextLight = !wasLight;
    applyTheme(nextLight);
    try {
      localStorage.setItem(THEME_KEY, nextLight ? "light" : "dark");
    } catch {
      applyTheme(wasLight);
      announce("Could not save your theme preference.");
    }
  });

  $("#messageButton").addEventListener("click", () => {
    announce("Great work! Your JavaScript is running.");
  });

  $("#countButton").addEventListener("click", () => {
    $("#clickCount").textContent = String(++practiceCount);
  });

  $("#resetButton").addEventListener("click", () => {
    practiceCount = 0;
    $("#clickCount").textContent = "0";
  });

  function updateClock() {
    $("#liveClock").textContent = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  updateClock();
  setInterval(updateClock, 1000);
  updateDashboard();
  return true;
}

if (typeof document !== "undefined") initializeDashboard();
