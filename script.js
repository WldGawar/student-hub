// 1. Dark Mode Toggle
const themeBtn = document.getElementById("theme-btn");

themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    themeBtn.textContent = document.body.classList.contains("dark-mode") ? "Açık Mod" : "Koyu Mod";
});

// 2. Helper: Parse Number with Comma or Dot Support (e.g. "75,5" -> 75.5)
function parseScore(value) {
    return parseFloat(value.trim().replace(",", "."));
}

// 3. Helper: Calculate Letter Grade (with BŞEÜ Final Baraj = 50)
function getGradeInfo(average, finalScore) {
    if (finalScore < 50) {
        return { letter: "FF", status: "Kaldı (Final < 50)", cssClass: "fail" };
    }
    if (average >= 90) return { letter: "AA", status: "Geçti", cssClass: "pass" };
    if (average >= 85) return { letter: "BA", status: "Geçti", cssClass: "pass" };
    if (average >= 80) return { letter: "BB", status: "Geçti", cssClass: "pass" };
    if (average >= 75) return { letter: "CB", status: "Geçti", cssClass: "pass" };
    if (average >= 65) return { letter: "CC", status: "Geçti", cssClass: "pass" };
    if (average >= 58) return { letter: "DC", status: "Şartlı Geçti", cssClass: "cond" };
    if (average >= 50) return { letter: "DD", status: "Şartlı Geçti", cssClass: "cond" };
    return { letter: "FF", status: "Kaldı", cssClass: "fail" };
}

// 4. Grade Calculator Form Handling
const gradeForm = document.getElementById("grade-form");
const resultBox = document.getElementById("result-box");
const coursesBody = document.getElementById("courses-body");

gradeForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const courseName = document.getElementById("course-name").value.trim();
    const vize = parseScore(document.getElementById("vize-score").value);
    const quizInput = document.getElementById("quiz-score").value.trim();
    const finalInput = document.getElementById("final-score").value.trim();

    const vizeW = parseFloat(document.getElementById("vize-weight").value);
    const quizW = parseFloat(document.getElementById("quiz-weight").value);
    const finalW = parseFloat(document.getElementById("final-weight").value);

    // Check if total percentage equals 100%
    if (vizeW + quizW + finalW !== 100) {
        resultBox.className = "result-box show fail";
        resultBox.textContent = "Hata: Oranların toplamı %100 olmalıdır! (Şu an: %" + (vizeW + quizW + finalW) + ")";
        return;
    }

    const quiz = quizInput === "" ? 0 : parseScore(quizInput);

    if (isNaN(vize) || vize < 0 || vize > 100 || isNaN(quiz) || quiz < 0 || quiz > 100) {
        resultBox.className = "result-box show fail";
        resultBox.textContent = "Lütfen 0 ile 100 arasında geçerli notlar girin.";
        return;
    }

    const currentPoints = (vize * vizeW + quiz * quizW) / 100;

    // If Final is empty, calculate needed Final score (minimum 50 due to Final Baraj)
    if (finalInput === "") {
        const neededFor50 = Math.ceil(((50 - currentPoints) / finalW) * 100);
        const neededFinal = Math.max(50, neededFor50);

        resultBox.className = "result-box show info";
        if (neededFinal > 100) {
            resultBox.textContent = courseName + ": Finalden 100 alsanız bile 50 ortalamaya ulaşılamıyor.";
        } else {
            resultBox.textContent = courseName + " dersinden geçmek için finalden en az " + neededFinal + " almalısınız (Final barajı: 50).";
        }
        return;
    }

    const finalScore = parseScore(finalInput);
    if (isNaN(finalScore) || finalScore < 0 || finalScore > 100) {
        resultBox.className = "result-box show fail";
        resultBox.textContent = "Lütfen 0 ile 100 arasında geçerli bir final notu girin.";
        return;
    }

    const average = (currentPoints + (finalScore * finalW) / 100).toFixed(2);
    const grade = getGradeInfo(parseFloat(average), finalScore);

    // Show Result Box
    resultBox.className = "result-box show " + grade.cssClass;
    resultBox.textContent = courseName + " | Ortalama: " + average + " | Harf Notu: " + grade.letter + " (" + grade.status + ")";

    // Remove Empty Row
    const emptyRow = document.getElementById("empty-row");
    if (emptyRow) {
        emptyRow.remove();
    }

    // Add Row to Table
    const row = document.createElement("tr");
    row.innerHTML =
        "<td>" + courseName + "</td>" +
        "<td>" + vize + "</td>" +
        "<td>" + finalScore + "</td>" +
        "<td>" + average + "</td>" +
        "<td><strong>" + grade.letter + "</strong></td>" +
        "<td class='status-" + grade.cssClass + "'>" + grade.status + "</td>" +
        "<td><button type='button' class='delete-btn'>Sil</button></td>";

    row.querySelector(".delete-btn").addEventListener("click", function () {
        row.remove();
    });

    coursesBody.appendChild(row);
    gradeForm.reset();
});

// 5. Auto Year in Footer
document.getElementById("year").textContent = new Date().getFullYear();
