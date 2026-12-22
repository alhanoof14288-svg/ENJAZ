// =====================================
// 1. عناصر الموقع
// =====================================

const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const taskCount = document.getElementById("taskCount");
const completedCount = document.getElementById("completedCount");
const remainingCount = document.getElementById("remainingCount");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");

const greeting = document.getElementById("greeting");
const quoteText = document.getElementById("quoteText");
const newQuoteBtn = document.getElementById("newQuoteBtn");
const toast = document.getElementById("toast");

// =====================================
// 2. الترحيب حسب الوقت
// =====================================

function updateGreeting() {
    const hour = new Date().getHours();

    if (hour < 12) {
        greeting.textContent = "صباح الخير! 🌿";
    } else if (hour < 18) {
        greeting.textContent = "يومك مليء بالإنجاز! ✨";
    } else {
        greeting.textContent = "مساء الخير! 🌙";
    }
}

updateGreeting();

// =====================================
// 3. العبارات التحفيزية المتجددة
// =====================================

const quotes = [
    "كل خطوة صغيرة تقربك من هدفك.",
    "ابدأ الآن، فالتأجيل لا يصنع الإنجاز.",
    "نجاحك يبدأ بتنظيم وقتك.",
    "لا تستهن بإنجازاتك الصغيرة.",
    "اجعل كل يوم فرصة جديدة للتقدم.",
    "بالاستمرار تصل إلى ما تريد.",
    "التركيز لـ 25 دقيقة أفضل من التشتت لساعات.",
    "الإنجاز عادة تُبنى يوماً بعد يوم."
];

let quoteIndex = Math.floor(Math.random() * quotes.length);

function showQuote(index) {
    quoteText.textContent = quotes[index];
}

showQuote(quoteIndex);

newQuoteBtn.addEventListener("click", function() {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    showQuote(quoteIndex);
    showToast("تم تحديث العبارة التحفيزية ✧");
});

// =====================================
// 4. الإشعارات
// =====================================

let toastTimeout;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(function() {
        toast.classList.remove("show");
    }, 2500);
}

// =====================================
// 5. حفظ المهام والإحصائيات الأسبوعية
// =====================================

function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function loadJSON(key, fallback) {
    try {
        const parsed = JSON.parse(localStorage.getItem(key));
        return parsed ?? fallback;
    } catch (error) {
        return fallback;
    }
}

let tasks = loadJSON("enjazTasks", []);
if (!Array.isArray(tasks)) tasks = [];

let weeklyActivity = loadJSON("enjazWeeklyActivity", {});

function recordActivity(dateKey, field, delta) {
    if (!weeklyActivity[dateKey]) {
        weeklyActivity[dateKey] = { completedTasks: 0, sessions: 0 };
    }
    weeklyActivity[dateKey][field] = Math.max(0, (weeklyActivity[dateKey][field] || 0) + delta);
    localStorage.setItem("enjazWeeklyActivity", JSON.stringify(weeklyActivity));
}

function saveTasks() {
    localStorage.setItem("enjazTasks", JSON.stringify(tasks));
}

function formatTaskDate(dateString) {
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
}

// =====================================
// 6. عرض المهام
// =====================================

function displayTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-message";
        emptyItem.textContent = "لا توجد مهام حاليًا، ابدأ بإضافة أول مهمة! 🌱";
        taskList.appendChild(emptyItem);
    }

    tasks.forEach(function(task) {
        const li = document.createElement("li");

        const info = document.createElement("div");
        info.className = "task-info";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        const details = document.createElement("div");

        const title = document.createElement("span");
        title.textContent = task.name;
        if (task.completed) {
            title.classList.add("completed");
        }
        details.appendChild(title);

        if (task.date) {
            const date = document.createElement("small");
            date.style.direction = "rtl";
            date.style.unicodeBidi = "isolate";
            date.append("موعد المهمة: ");

            const dateValue = document.createElement("span");
            dateValue.dir = "ltr";
            dateValue.style.unicodeBidi = "isolate";
            dateValue.textContent = formatTaskDate(task.date);

            date.appendChild(dateValue);
            details.appendChild(date);
        }

        info.appendChild(checkbox);
        info.appendChild(details);

        checkbox.addEventListener("change", function() {
            const wasCompleted = task.completed;
            task.completed = checkbox.checked;

            const activityDay = task.date || getTodayKey();
            if (!wasCompleted && task.completed) {
                recordActivity(activityDay, "completedTasks", 1);
                showToast("أحسنت! تم إنجاز المهمة بنجاح 🎉");
            } else if (wasCompleted && !task.completed) {
                recordActivity(activityDay, "completedTasks", -1);
                showToast("تمت إعادة المهمة إلى القائمة.");
            }

            saveTasks();
            displayTasks();
            renderCalendar();
            drawWeeklyChart();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "حذف";
        deleteBtn.className = "delete-btn";
        deleteBtn.type = "button";

        deleteBtn.addEventListener("click", function() {
            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveTasks();
            displayTasks();
            renderCalendar();
            showToast("تم حذف المهمة.");
        });

        li.appendChild(info);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });

    updateProgress();
}

// =====================================
// 7. إضافة مهمة جديدة
// =====================================

function addTask() {
    const name = taskInput.value.trim();

    if (name === "") {
        showToast("اكتب اسم المهمة أولاً!");
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        name: name,
        date: taskDate.value || getTodayKey(),
        completed: false
    };

    tasks.push(newTask);
    saveTasks();

    taskInput.value = "";
    taskDate.value = "";

    displayTasks();
    renderCalendar();
    showToast("تمت إضافة المهمة بنجاح ✨");
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

// =====================================
// 8. تحديث الإحصائيات والرسم البياني
// =====================================

function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;
    const remaining = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    taskCount.textContent = "عدد المهام: " + total;
    completedCount.textContent = "المهام المكتملة: " + completed;
    remainingCount.textContent = "المهام المتبقية: " + remaining;
    progressText.textContent = "نسبة الإنجاز: " + percentage + "%";
    progressFill.style.width = percentage + "%";
}

function drawWeeklyChart() {
    const canvas = document.getElementById("weeklyChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const days = [];
    const arabicShort = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const key = `${y}-${m}-${day}`;
        const entry = weeklyActivity[key] || { completedTasks: 0, sessions: 0 };

        days.push({
            label: arabicShort[d.getDay()],
            tasks: entry.completedTasks || 0,
            sessions: entry.sessions || 0
        });
    }

    const maxVal = Math.max(
        4,
        ...days.map(d => Math.max(d.tasks, d.sessions))
    );

    const padLeft = 45;
    const padRight = 25;
    const padTop = 25;
    const padBottom = 45;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;

    ctx.strokeStyle = "#E9E7E0";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#52645D";
    ctx.font = "12px Tahoma, Arial";

    for (let i = 0; i <= 4; i++) {
        const val = Math.round((maxVal / 4) * i);
        const y = padTop + chartH - (i / 4) * chartH;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(width - padRight, y);
        ctx.stroke();
        ctx.fillText(String(val), 10, y + 4);
    }

    const groupW = chartW / days.length;
    const barW = Math.min(24, groupW * 0.28);

    days.forEach((d, idx) => {
        const groupX = padLeft + idx * groupW;
        const centerX = groupX + groupW / 2;

        const taskH = (d.tasks / maxVal) * chartH;
        const sessionH = (d.sessions / maxVal) * chartH;

        ctx.fillStyle = "#52645D";
        ctx.fillRect(centerX - barW - 3, padTop + chartH - taskH, barW, taskH);

        ctx.fillStyle = "#A8B5A2";
        ctx.fillRect(centerX + 3, padTop + chartH - sessionH, barW, sessionH);

        ctx.fillStyle = "#35443D";
        ctx.textAlign = "center";
        ctx.fillText(d.label, centerX, height - 16);
    });

    ctx.textAlign = "start";
}

// =====================================
// 9. التقويم الشهري التفاعلي
// =====================================

const calendarGrid = document.getElementById("calendarGrid");
const calendarMonthLabel = document.getElementById("calendarMonthLabel");
const prevMonthBtn = document.getElementById("prevMonthBtn");
const nextMonthBtn = document.getElementById("nextMonthBtn");
const selectedDayTasks = document.getElementById("selectedDayTasks");

let viewDate = new Date();
let selectedDateKey = getTodayKey();

const arabicMonths = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
];

function renderSelectedDayDetails(dateKey) {
    const dayTasks = tasks.filter(t => t.date === dateKey);
    const formatted = formatTaskDate(dateKey);

    if (dayTasks.length === 0) {
        selectedDayTasks.innerHTML = `<strong>مهام يوم ${formatted}:</strong> لا توجد مهام مسجلة في هذا التاريخ.`;
        return;
    }

    const itemsHtml = dayTasks
        .map(t => `<li>${t.completed ? "✅ " : "⏳ "}${t.name}</li>`)
        .join("");

    selectedDayTasks.innerHTML = `<strong>مهام يوم ${formatted}:</strong><ul>${itemsHtml}</ul>`;
}

function renderCalendar() {
    if (!calendarGrid) return;

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    calendarMonthLabel.textContent = `${arabicMonths[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 1) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayKey = getTodayKey();

    calendarGrid.innerHTML = "";

    for (let i = 0; i < startOffset; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "calendar-day empty";
        calendarGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const dayTasks = tasks.filter(t => t.date === dateKey);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "calendar-day";
        if (dateKey === todayKey) btn.classList.add("today");
        if (dateKey === selectedDateKey) btn.classList.add("selected");

        btn.innerHTML = `
            <span>${day}</span>
            ${dayTasks.length > 0 ? `<span class="calendar-badge">${dayTasks.length} مهام</span>` : ""}
        `;

        btn.addEventListener("click", function() {
            selectedDateKey = dateKey;
            renderCalendar();
            renderSelectedDayDetails(dateKey);
        });

        calendarGrid.appendChild(btn);
    }

    renderSelectedDayDetails(selectedDateKey);
}

prevMonthBtn.addEventListener("click", function() {
    viewDate.setMonth(viewDate.getMonth() - 1);
    renderCalendar();
});

nextMonthBtn.addEventListener("click", function() {
    viewDate.setMonth(viewDate.getMonth() + 1);
    renderCalendar();
});

// =====================================
// 10. متتبع الإنجازات اليومي
// =====================================

const habitInput = document.getElementById("habitInput");
const achievementCategory = document.getElementById("achievementCategory");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");
const achievementsProgressBadge = document.getElementById("achievementsProgressBadge");

let achievements = loadJSON("enjazAchievements", null);
if (!Array.isArray(achievements)) {
    const legacyHabits = loadJSON("enjazHabits", []);
    achievements = Array.isArray(legacyHabits)
        ? legacyHabits.map(h => ({ ...h, category: h.category || "دراسي" }))
        : [];
}

function saveAchievements() {
    localStorage.setItem("enjazAchievements", JSON.stringify(achievements));
}

function updateAchievementsSummary() {
    if (!achievementsProgressBadge) return;
    const today = getTodayKey();
    const total = achievements.length;
    const doneToday = achievements.filter(item =>
        Array.isArray(item.completedDates) && item.completedDates.includes(today)
    ).length;
    const percent = total === 0 ? 0 : Math.round((doneToday / total) * 100);
    achievementsProgressBadge.textContent = `إنجاز اليوم: ${doneToday} / ${total} (${percent}%)`;
}

function renderHabits() {
    habitList.innerHTML = "";

    if (achievements.length === 0) {
        const li = document.createElement("li");
        li.className = "empty-message";
        li.textContent = "لا توجد إنجازات مسجلة بعد، أضف أول إنجاز يومي لك! 🌟";
        habitList.appendChild(li);
        updateAchievementsSummary();
        return;
    }

    const today = getTodayKey();

    achievements.forEach(item => {
        const completedDates = Array.isArray(item.completedDates) ? item.completedDates : [];
        const isDoneToday = completedDates.includes(today);

        const li = document.createElement("li");

        const titleGroup = document.createElement("div");
        titleGroup.className = "habit-title-group";

        const title = document.createElement("span");
        title.textContent = item.name;
        if (isDoneToday) title.classList.add("completed");

        const categoryBadge = document.createElement("span");
        categoryBadge.className = "achievement-tag";
        categoryBadge.textContent = item.category || "دراسي";

        titleGroup.appendChild(title);
        titleGroup.appendChild(categoryBadge);

        const meta = document.createElement("div");
        meta.className = "habit-meta";

        const streakBadge = document.createElement("span");
        streakBadge.className = "habit-streak";
        streakBadge.textContent = `أيام الإنجاز: ${completedDates.length}`;

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = `habit-check-btn ${isDoneToday ? "done" : ""}`;
        toggleBtn.textContent = isDoneToday ? "تم الإنجاز ✓" : "تأكيد الإنجاز";

        toggleBtn.addEventListener("click", function() {
            if (!Array.isArray(item.completedDates)) item.completedDates = [];
            const idx = item.completedDates.indexOf(today);
            if (idx === -1) {
                item.completedDates.push(today);
                showToast(`ممتاز! تم تسجيل إنجاز "${item.name}" 🎉`);
            } else {
                item.completedDates.splice(idx, 1);
                showToast("تم إلغاء تأكيد إنجاز اليوم.");
            }
            saveAchievements();
            renderHabits();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "delete-btn";
        delBtn.textContent = "حذف";
        delBtn.addEventListener("click", function() {
            achievements = achievements.filter(a => a.id !== item.id);
            saveAchievements();
            renderHabits();
            showToast("تم حذف الإنجاز.");
        });

        meta.appendChild(streakBadge);
        meta.appendChild(toggleBtn);
        meta.appendChild(delBtn);

        li.appendChild(titleGroup);
        li.appendChild(meta);
        habitList.appendChild(li);
    });

    updateAchievementsSummary();
}

function addHabit() {
    const name = habitInput.value.trim();
    if (!name) {
        showToast("اكتب وصف الإنجاز أولاً!");
        habitInput.focus();
        return;
    }

    achievements.push({
        id: Date.now(),
        name,
        category: achievementCategory ? achievementCategory.value : "دراسي",
        completedDates: []
    });
    saveAchievements();
    habitInput.value = "";
    renderHabits();
    showToast("تمت إضافة الإنجاز بنجاح ✨");
}

addHabitBtn.addEventListener("click", addHabit);
habitInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") addHabit();
});

// =====================================
// 11. دفتر الملاحظات التلقائي
// =====================================

const notesArea = document.getElementById("notesArea");
const notesStatus = document.getElementById("notesStatus");
const clearNotesBtn = document.getElementById("clearNotesBtn");

notesArea.value = localStorage.getItem("enjazNotes") || "";

let saveNotesTimer;
notesArea.addEventListener("input", function() {
    notesStatus.textContent = "جاري الحفظ...";
    clearTimeout(saveNotesTimer);
    saveNotesTimer = setTimeout(function() {
        localStorage.setItem("enjazNotes", notesArea.value);
        notesStatus.textContent = "محفوظ تلقائياً ✓";
    }, 300);
});

clearNotesBtn.addEventListener("click", function() {
    notesArea.value = "";
    localStorage.setItem("enjazNotes", "");
    notesStatus.textContent = "تم المسح ✓";
    showToast("تم مسح دفتر الملاحظات.");
});

// =====================================
// 12. مؤقت التركيز المطوّر
// =====================================

const MODE_DURATIONS = {
    study: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
};

const MODE_LABELS = {
    study: "وقت المذاكرة",
    shortBreak: "استراحة قصيرة",
    longBreak: "استراحة طويلة"
};

let currentMode = "study";
let timerSeconds = MODE_DURATIONS.study;
let timerInterval = null;

const sessionsStore = loadJSON("enjazSessions", { date: getTodayKey(), count: 0 });
let sessionsToday = sessionsStore.date === getTodayKey() ? sessionsStore.count : 0;

const timerDisplay = document.getElementById("timerDisplay");
const timerMode = document.getElementById("timerMode");
const sessionsCountEl = document.getElementById("sessionsCount");
const modeButtons = document.querySelectorAll(".mode-btn");

const startTimer = document.getElementById("startTimer");
const pauseTimer = document.getElementById("pauseTimer");
const resetTimer = document.getElementById("resetTimer");
const switchTimer = document.getElementById("switchTimer");

function saveSessionsCount() {
    localStorage.setItem("enjazSessions", JSON.stringify({
        date: getTodayKey(),
        count: sessionsToday
    }));
    sessionsCountEl.textContent = String(sessionsToday);
}

function updateModeButtonsUI() {
    modeButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.mode === currentMode);
    });
    timerMode.textContent = MODE_LABELS[currentMode];
    switchTimer.textContent = currentMode === "study"
        ? "الانتقال إلى الاستراحة"
        : "العودة إلى المذاكرة";
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function pauseCountdown() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function setMode(mode) {
    pauseCountdown();
    currentMode = mode;
    timerSeconds = MODE_DURATIONS[mode];
    updateModeButtonsUI();
    updateTimerDisplay();
}

function startCountdown() {
    if (timerInterval !== null) return;
    if (timerSeconds === 0) timerSeconds = MODE_DURATIONS[currentMode];

    timerInterval = setInterval(function() {
        if (timerSeconds > 0) {
            timerSeconds--;
            updateTimerDisplay();
        } else {
            pauseCountdown();
            if (currentMode === "study") {
                sessionsToday++;
                saveSessionsCount();
                recordActivity(getTodayKey(), "sessions", 1);
                drawWeeklyChart();
                showToast("انتهت جلسة التركيز! أحسنت 🎉");
                setMode(sessionsToday % 4 === 0 ? "longBreak" : "shortBreak");
            } else {
                showToast("انتهت الاستراحة، حان وقت العودة!");
                setMode("study");
            }
        }
    }, 1000);
}

function resetCountdown() {
    pauseCountdown();
    timerSeconds = MODE_DURATIONS[currentMode];
    updateTimerDisplay();
}

function switchMode() {
    if (currentMode === "study") {
        setMode("shortBreak");
        showToast("استمتع باستراحتك ☕");
    } else {
        setMode("study");
        showToast("حان وقت المذاكرة 📚");
    }
}

modeButtons.forEach(btn => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
});

startTimer.addEventListener("click", startCountdown);
pauseTimer.addEventListener("click", pauseCountdown);
resetTimer.addEventListener("click", resetCountdown);
switchTimer.addEventListener("click", switchMode);

// =====================================
// 13. التشغيل الأولي
// =====================================

sessionsCountEl.textContent = String(sessionsToday);
updateModeButtonsUI();
updateTimerDisplay();
displayTasks();
renderCalendar();
renderHabits();
drawWeeklyChart();