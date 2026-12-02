
// DATE KEY
function getDateKey(date) {
    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

let today = getDateKey(new Date());


// LIVE DIGITAL CLOCK
function updateClock() {
    let now = new Date();

    document.getElementById("clock").innerText =
        now.toLocaleTimeString();

    document.getElementById("date").innerText =
        now.toDateString();

    let hour = now.getHours();
    let greeting = "Good Evening!";

    if (hour < 12) {
        greeting = "Good Morning!";
    }
    else if (hour < 17) {
        greeting = "Good Afternoon!";
    }

    document.getElementById("greeting").innerText = greeting;
}

updateClock();
setInterval(updateClock, 1000);


// DAILY STATISTICS
let sessions = Number(localStorage.getItem("sessions")) || 0;
let studyTime = Number(localStorage.getItem("studyTime")) || 0;

let savedDate = localStorage.getItem("date");

if (savedDate !== today) {
    sessions = 0;
    studyTime = 0;

    localStorage.setItem("sessions", 0);
    localStorage.setItem("studyTime", 0);
    localStorage.setItem("date", today);
}


// WEEKLY STUDY DATA
let weeklyStudy = JSON.parse(localStorage.getItem("weeklyStudy")) || {};

function saveWeeklyStudy() {
    localStorage.setItem("weeklyStudy", JSON.stringify(weeklyStudy));
}


// UPDATE WEEKLY REPORT
function updateWeeklyReport() {
    let report = document.getElementById("weeklyReport");
    report.innerHTML = "";

    let total = 0;
    let weekData = [];

    for (let i = 6; i >= 0; i--) {
        let date = new Date();
        date.setDate(date.getDate() - i);

        let key = getDateKey(date);
        let minutes = Number(weeklyStudy[key]) || 0;

        weekData.push({
            day: date.toLocaleDateString("en-US", {
                weekday: "short"
            }),
            minutes: minutes
        });

        total += minutes;
    }

    let highest = 0;

    for (let i = 0; i < weekData.length; i++) {
        if (weekData[i].minutes > highest) {
            highest = weekData[i].minutes;
        }
    }

    for (let i = 0; i < weekData.length; i++) {
        let height = 3;

        if (highest > 0) {
            height = (weekData[i].minutes / highest) * 120;
        }

        let div = document.createElement("div");
        div.className = "report-day";

        let minutes = document.createElement("span");
        minutes.innerText = weekData[i].minutes + "m";

        let bar = document.createElement("div");
        bar.className = "report-bar";
        bar.style.height = height + "px";

        let day = document.createElement("p");
        day.innerText = weekData[i].day;

        div.append(minutes, bar, day);
        report.appendChild(div);
    }

    document.getElementById("weeklyTotal").innerText =
        "Total: " + total + " minutes (" +
        (total / 60).toFixed(1) + " hours)";
}

updateWeeklyReport();


// POMODORO TIMER
let time = 25 * 60;
let mode = "focus";
let timer;
let running = false;

document.getElementById("sessions").innerText = sessions;
updateStats();


// DISPLAY TIMER
function showTime() {
    let min = Math.floor(time / 60);
    let sec = time % 60;

    document.getElementById("timer").innerText =
        String(min).padStart(2, "0") + ":" +
        String(sec).padStart(2, "0");
}


// START / PAUSE TIMER
function startTimer() {
    if (running) {
        clearInterval(timer);
        running = false;

        document.getElementById("startBtn").innerText = "Resume";
    }
    else {
        running = true;

        document.getElementById("startBtn").innerText = "Pause";

        timer = setInterval(function() {
            time--;
            showTime();

            if (time <= 0) {
                clearInterval(timer);
                running = false;

                if (mode === "focus") {
                    sessions++;
                    studyTime += 25;

                    weeklyStudy[today] =
                        (Number(weeklyStudy[today]) || 0) + 25;

                    localStorage.setItem("sessions", sessions);
                    localStorage.setItem("studyTime", studyTime);
                    saveWeeklyStudy();

                    updateStats();
                    updateWeeklyReport();

                    alert("Focus completed! Take a break.");
                    setMode("break");
                }
                else {
                    alert("Break completed! Start studying.");
                    setMode("focus");
                }
            }
        }, 1000);
    }
}


// RESET TIMER
function resetTimer() {
    clearInterval(timer);
    running = false;

    time = mode === "focus" ? 25 * 60 : 5 * 60;

    document.getElementById("startBtn").innerText = "Start";

    showTime();
}


// CHANGE TIMER MODE
function setMode(newMode) {
    clearInterval(timer);
    running = false;

    mode = newMode;
    time = mode === "focus" ? 25 * 60 : 5 * 60;

    document.getElementById("focusTab").classList.toggle(
        "active", mode === "focus"
    );

    document.getElementById("breakTab").classList.toggle(
        "active", mode === "break"
    );

    document.getElementById("timerLabel").innerText =
        mode === "focus" ? "Time to concentrate!" : "Relax and recharge!";

    document.getElementById("startBtn").innerText = "Start";

    showTime();
}


// DAILY GOALS
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];


// ADD TASK
function addTask() {
    let input = document.getElementById("taskInput");
    let name = input.value.trim();

    if (name === "") {
        alert("Please enter a goal!");
        return;
    }

    tasks.push({
        name: name,
        completed: false
    });

    input.value = "";
    saveTasks();
}


// SAVE TASKS
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    displayTasks();
}


// DISPLAY TASKS
function displayTasks() {
    let list = document.getElementById("taskList");
    list.innerHTML = "";

    for (let i = 0; i < tasks.length; i++) {
        let div = document.createElement("div");
        div.className = "task";

        if (tasks[i].completed) {
            div.classList.add("completed");
        }

        let check = document.createElement("input");
        check.type = "checkbox";
        check.checked = tasks[i].completed;

        check.onclick = function() {
            tasks[i].completed = check.checked;
            saveTasks();
        };

        let span = document.createElement("span");
        span.innerText = tasks[i].name;

        let del = document.createElement("button");
        del.innerText = "X";

        del.onclick = function() {
            tasks.splice(i, 1);
            saveTasks();
        };

        div.append(check, span, del);
        list.appendChild(div);
    }

    updateProgress();
}


// UPDATE DAILY GOAL PROGRESS
function updateProgress() {
    let completed = 0;

    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed) {
            completed++;
        }
    }

    let percent = tasks.length === 0 ? 0 :
        (completed / tasks.length) * 100;

    document.getElementById("progressText").innerText =
        completed + " of " + tasks.length + " completed";

    document.getElementById("progressBar").style.width =
        percent + "%";

    document.getElementById("completedTasks").innerText = completed;
}


// WATER TRACKER
let water = Number(localStorage.getItem("water")) || 0;
let waterDate = localStorage.getItem("waterDate");

if (waterDate !== today) {
    water = 0;

    localStorage.setItem("water", 0);
    localStorage.setItem("waterDate", today);
}


// UPDATE WATER
function updateWater() {
    document.getElementById("waterCount").innerText =
        water + " / 8";

    document.getElementById("waterBar").style.width =
        (water / 8 * 100) + "%";

    if (water >= 8) {
        document.getElementById("waterMessage").innerText =
            "Amazing! Daily water goal completed! 🎉";
    }
    else {
        document.getElementById("waterMessage").innerText =
            "Keep drinking water and stay hydrated!";
    }

    localStorage.setItem("water", water);
}


// ADD WATER
function addWater() {
    if (water < 8) {
        water++;
        updateWater();
    }
}


// REMOVE WATER
function removeWater() {
    if (water > 0) {
        water--;
        updateWater();
    }
}


// WATER REMINDER
setInterval(function() {
    alert("💧 Time to drink some water!");
}, 60 * 60 * 1000);


// UPDATE STATISTICS
function updateStats() {
    document.getElementById("studyTime").innerText = studyTime;
    document.getElementById("sessionCount").innerText = sessions;
}


// MOTIVATIONAL QUOTES
let quotes = [
    "Small progress is still progress.",
    "Believe in yourself and keep going.",
    "Dream big and work hard.",
    "Focus on progress, not perfection.",
    "Your future depends on what you do today."
];

function newQuote() {
    let random = Math.floor(Math.random() * quotes.length);

    document.getElementById("quote").innerText = quotes[random];
}


// INITIAL DISPLAY
showTime();
displayTasks();
updateWater();