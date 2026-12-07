// RZX FreeCodeCamp - JavaScript practice

const messageButton = document.getElementById("messageButton");
const message = document.getElementById("message");
const countButton = document.getElementById("countButton");
const clickCount = document.getElementById("clickCount");

let practiceCount = 0;

messageButton.addEventListener("click", () => {
    message.textContent = "Congratulations! Your first JavaScript works!";
});

countButton.addEventListener("click", () => {
    practiceCount += 1;
    clickCount.textContent = practiceCount;
});
