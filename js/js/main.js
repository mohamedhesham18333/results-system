// ===== Student class with private fields and validating setters =====
class Student {
    #name;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    static #checkPercent(value, label) {
        if (value === "" || value === null || value === undefined || String(value).trim() === "") {
            throw new Error(`حقل ${label} فارغ، من فضلك أدخل قيمة`);
        }
        const num = Number(value);
        if (Number.isNaN(num)) {
            throw new Error(`${label} يجب أن تكون رقماً`);
        }
        if (num < 0 || num > 100) {
            throw new Error(`${label} يجب أن تكون بين 0 و 100`);
        }
        return num;
    }

    get name() { return this.#name; }
    set name(value) {
        if (typeof value !== "string" || value.trim() === "") {
            throw new Error("اسم الطالب فارغ، من فضلك أدخل الاسم");
        }
        this.#name = value.trim();
    }

    get grade1() { return this.#grade1; }
    set grade1(value) { this.#grade1 = Student.#checkPercent(value, "درجة المادة الأولى"); }

    get grade2() { return this.#grade2; }
    set grade2(value) { this.#grade2 = Student.#checkPercent(value, "درجة المادة الثانية"); }

    get grade3() { return this.#grade3; }
    set grade3(value) { this.#grade3 = Student.#checkPercent(value, "درجة المادة الثالثة"); }

    get attendance() { return this.#attendance; }
    set attendance(value) { this.#attendance = Student.#checkPercent(value, "نسبة الحضور"); }

    get average() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }

    get gradeLabel() {
        const avg = this.average;
        if (avg >= 90) return "ممتاز";
        if (avg >= 80) return "جيد جداً";
        if (avg >= 65) return "جيد";
        if (avg >= 50) return "مقبول";
        return "راسب";
    }
}

// ===== State and DOM elements =====
const studentsList = [];

const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");
const nameInput = document.getElementById("studentName");
const attendanceInput = document.getElementById("attendance");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const studentsTable = document.getElementById("studentsTable");
const studentCount = document.getElementById("studentCount");
const reportBox = document.getElementById("reportBox");

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function renderStudents() {
    studentCount.textContent = studentsList.length;

    if (studentsList.length === 0) {
        studentsTable.innerHTML = `<tr><td colspan="8">لا يوجد طلاب حتى الآن</td></tr>`;
        return;
    }

    studentsTable.innerHTML = studentsList.map((s, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${escapeHtml(s.name)}</td>
            <td>${s.grade1}</td>
            <td>${s.grade2}</td>
            <td>${s.grade3}</td>
            <td>${s.attendance}%</td>
            <td>${s.average.toFixed(2)}</td>
            <td>${s.gradeLabel}</td>
        </tr>
    `).join("");
}

function showError(message) {
    successBox.classList.add("d-none");
    errorBox.textContent = message;
    errorBox.classList.remove("d-none");
}

function showSuccess(message) {
    errorBox.classList.add("d-none");
    errorBox.textContent = "";
    successBox.textContent = message;
    successBox.classList.remove("d-none");
}

// ===== Add student =====
addBtn.onclick = function () {
    try {
        const student = new Student(
            nameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        studentsList.push(student);
        renderStudents();
        showSuccess(`تمت إضافة الطالب: ${student.name}`);

        nameInput.value = "";
        attendanceInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
    } catch (error) {
        showError(error.message);
    }
};

// ===== Mercy committee =====
mercyBtn.onclick = function () {
    // Filter: average between 40 and 49
    const struggling = studentsList.filter(s => s.average >= 40 && s.average < 50);

    // Map: add 5 mercy points to each average
    const adjusted = struggling.map(s => ({
        name: s.name,
        newAverage: s.average + 5
    }));

    // Reduce: sum of new averages, then divide (guard against zero)
    const total = adjusted.reduce((sum, s) => sum + s.newAverage, 0);
    const overall = adjusted.length > 0 ? total / adjusted.length : 0;

    if (adjusted.length === 0) {
        reportBox.innerHTML = `
            <div class="report">
                <h5>التقرير النهائي للجنة الرأفة</h5>
                <p class="mb-0">لا يوجد طلاب متعثرون (متوسط بين 40 و49)، لذلك لا حاجة للرأفة.</p>
            </div>`;
        return;
    }

    reportBox.innerHTML = `
        <div class="report">
            <h5>التقرير النهائي للجنة الرأفة</h5>
            <p>عدد الطلاب المتعثرين: <strong>${adjusted.length}</strong></p>
            <p>الأسماء:</p>
            <ul>
                ${adjusted.map(s => `<li>${escapeHtml(s.name)} (المتوسط بعد الرأفة: ${s.newAverage.toFixed(2)})</li>`).join("")}
            </ul>
            <p class="mb-0">المتوسط العام بعد الرأفة: <strong>${overall.toFixed(2)}</strong></p>
        </div>`;
};
