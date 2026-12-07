// RZX FreeCodeCamp - JavaScript Level 2

const messageButton = document.getElementById("messageButton");
const message = document.getElementById("message");
const countButton = document.getElementById("countButton");
const resetButton = document.getElementById("resetButton");
const clickCount = document.getElementById("clickCount");
const themeButton = document.getElementById("themeButton");
const liveClock = document.getElementById("liveClock");

let practiceCount = 0;

// Show a message when the first button is clicked.
messageButton.addEventListener("click", () => {
    message.textContent = "Congratulations! Your first JavaScript works!";
});

// Increase the practice counter.
countButton.addEventListener("click", () => {
    practiceCount += 1;
    clickCount.textContent = practiceCount;
});

// Reset the counter to zero.
resetButton.addEventListener("click", () => {
    practiceCount = 0;
    clickCount.textContent = practiceCount;
});

// Switch between dark mode and light mode.
themeButton.addEventListener("click", () => {
    const isLightMode = document.body.classList.toggle("light-mode");

    themeButton.textContent = isLightMode
        ? "Switch to Dark Mode"
        : "Switch to Light Mode";

    themeButton.setAttribute("aria-pressed", String(isLightMode));
});

// Display the current time and update it every second.
function updateClock() {
    const now = new Date();

    liveClock.textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);
