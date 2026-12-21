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
// 3. العبارات التحفيزية
// =====================================

const quotes = [
    "كل خطوة صغيرة تقربك من هدفك.",
    "ابدأ الآن، فالتأجيل لا يصنع الإنجاز.",
    "نجاحك يبدأ بتنظيم وقتك.",
    "لا تستهن بإنجازاتك الصغيرة.",
    "اجعل كل يوم فرصة جديدة للتقدم.",
    "بالاستمرار تصل إلى ما تريد."
];

function showRandomQuote() {

    const randomIndex = Math.floor(Math.random() * quotes.length);

    quoteText.textContent = quotes[randomIndex];
}

showRandomQuote();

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
// 5. حفظ المهام
// =====================================

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("enjazTasks")) || [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    tasks = [];
}

function saveTasks() {

    localStorage.setItem(
        "enjazTasks",
        JSON.stringify(tasks)
    );
}

// =====================================
// 6. تنسيق التاريخ
// =====================================

function formatTaskDate(dateString) {

    const [year, month, day] = dateString.split("-");

    return `${day}/${month}/${year}`;
}

// =====================================
// 7. عرض المهام
// =====================================

function displayTasks() {

    taskList.innerHTML = "";

    if (tasks.length === 0) {

        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-message";
        emptyItem.textContent =
            "لا توجد مهام حاليًا، ابدأ بإضافة أول مهمة! 🌱";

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

        // عرض التاريخ بصيغة DD/MM/YYYY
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

        // إكمال المهمة
        checkbox.addEventListener("change", function() {

            task.completed = checkbox.checked;

            saveTasks();
            displayTasks();

            if (task.completed) {
                showToast("أحسنت! تم إنجاز المهمة بنجاح 🎉");
            } else {
                showToast("تمت إعادة المهمة إلى القائمة.");
            }
        });

        // حذف المهمة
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

            showToast("تم حذف المهمة.");
        });

        li.appendChild(info);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });

    updateProgress();
}

// =====================================
// 8. إضافة مهمة جديدة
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
        date: taskDate.value,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";
    taskDate.value = "";

    displayTasks();

    showToast("تمت إضافة المهمة بنجاح ✨");
}

addTaskBtn.addEventListener("click", addTask);

// إضافة المهمة باستخدام زر Enter
taskInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        addTask();
    }
});

// =====================================
// 9. تحديث الإحصائيات
// =====================================

function updateProgress() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const remaining = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    taskCount.textContent = "عدد المهام: " + total;

    completedCount.textContent =
        "المهام المكتملة: " + completed;

    remainingCount.textContent =
        "المهام المتبقية: " + remaining;

    progressText.textContent =
        "نسبة الإنجاز: " + percentage + "%";

    progressFill.style.width = percentage + "%";
}

// =====================================
// 10. تشغيل المهام عند فتح الموقع
// =====================================

displayTasks();

// =====================================
// 11. مؤقت التركيز
// =====================================

let timerSeconds = 25 * 60;
let timerInterval = null;
let currentMode = "study";

const timerDisplay = document.getElementById("timerDisplay");
const timerMode = document.getElementById("timerMode");

const startTimer = document.getElementById("startTimer");
const pauseTimer = document.getElementById("pauseTimer");
const resetTimer = document.getElementById("resetTimer");
const switchTimer = document.getElementById("switchTimer");

// عرض الوقت
function updateTimerDisplay() {

    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// تشغيل المؤقت
function startCountdown() {

    if (timerInterval !== null) {
        return;
    }

    if (timerSeconds === 0) {
        resetCountdown();
    }

    timerInterval = setInterval(function() {

        if (timerSeconds > 0) {

            timerSeconds--;
            updateTimerDisplay();

        } else {

            pauseCountdown();

            showToast(
                currentMode === "study"
                    ? "انتهى وقت المذاكرة! أحسنت 🎉"
                    : "انتهت الاستراحة، حان وقت العودة!"
            );
        }

    }, 1000);
}

// إيقاف المؤقت
function pauseCountdown() {

    clearInterval(timerInterval);
    timerInterval = null;
}

// إعادة ضبط المؤقت
function resetCountdown() {

    pauseCountdown();

    timerSeconds = currentMode === "study"
        ? 25 * 60
        : 5 * 60;

    updateTimerDisplay();
}

// التبديل بين المذاكرة والاستراحة
function switchMode() {

    pauseCountdown();

    if (currentMode === "study") {

        currentMode = "break";

        timerMode.textContent = "وقت الاستراحة";
        switchTimer.textContent = "العودة إلى المذاكرة";

    } else {

        currentMode = "study";

        timerMode.textContent = "وقت المذاكرة";
        switchTimer.textContent = "الانتقال إلى الاستراحة";
    }

    resetCountdown();

    showToast(
        currentMode === "study"
            ? "حان وقت المذاكرة 📚"
            : "استمتع باستراحتك ☕"
    );
}

// ربط أزرار المؤقت
startTimer.addEventListener("click", startCountdown);
pauseTimer.addEventListener("click", pauseCountdown);
resetTimer.addEventListener("click", resetCountdown);
switchTimer.addEventListener("click", switchMode);

// عرض الوقت عند فتح الموقع
updateTimerDisplay();