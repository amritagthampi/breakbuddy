console.log("Overlay UI initialized.");

const startBtn = document.getElementById("startBtn");
const skipBtn = document.getElementById("skipBtn");
const countdownEl = document.getElementById("countdown");

startBtn.onclick = () => {
  let time = 5;
  console.log("Exercise started.");
  startBtn.style.display = "none";
  
  const timer = setInterval(() => {
    time--;
    countdownEl.innerText = time;
    if (time <= 0) {
      clearInterval(timer);
      console.log("Sending BREAK_COMPLETED to background.");
      chrome.runtime.sendMessage({ action: "BREAK_COMPLETED" });
    }
  }, 1000);
};

skipBtn.onclick = () => {
  console.log("User clicked Emergency Skip.");
  chrome.runtime.sendMessage({ action: "SKIP_BREAK" });
};