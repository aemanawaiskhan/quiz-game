
const totalAttemptsElement = document.getElementById("total-attempts");
const bestScoreElement = document.getElementById("best-score");
const averageAccuracyElement = document.getElementById("average-accuracy");
const historyList = document.getElementById("history-list");
const clearScoresButton = document.getElementById("clear-scores");

function getQuizHistory() {
    return JSON.parse(localStorage.getItem("quizHistory")) || [];
}

function displayDashboard() {
    const history = getQuizHistory();

    totalAttemptsElement.innerText = history.length;

    if (history.length === 0) {
        bestScoreElement.innerText = "0";
        averageAccuracyElement.innerText = "0%";

        historyList.innerHTML = `
            <div class="empty-history">
                <h3>No quiz history yet!</h3>
                <p>Create your first AI quiz to start tracking your progress.</p>
            </div>
        `;

        return;
    }

    const bestScore = Math.max(
        ...history.map(quiz => Number(quiz.score) || 0)
    );

    const averageAccuracy = Math.round(
        history.reduce(
            (total, quiz) => total + (Number(quiz.accuracy) || 0),
            0
        ) / history.length
    );

    bestScoreElement.innerText = bestScore;
    averageAccuracyElement.innerText = `${averageAccuracy}%`;

    historyList.innerHTML = "";

    history.slice().reverse().forEach(quiz => {
        const item = document.createElement("div");
        item.className = "history-item";

        const info = document.createElement("div");
        info.className = "history-info";

        const title = document.createElement("h3");
        title.textContent =
            quiz.topic || quiz.subject || "Quiz Attempt";

        const details = document.createElement("p");

        const subject = quiz.subject || "General";
        const date = quiz.date || "Date unavailable";
        const totalQuestions = quiz.totalQuestions || 0;

        details.textContent =
            `${subject} · ${totalQuestions} Questions · ${date}`;

        const score = document.createElement("div");
        score.className = "history-score";

        const scoreValue = document.createElement("strong");

        scoreValue.textContent =
            `${quiz.score}/${quiz.maxScore || totalQuestions * 10}`;

        const accuracy = document.createElement("span");
        accuracy.textContent = `${quiz.accuracy || 0}% Accuracy`;

        info.append(title, details);
        score.append(scoreValue, accuracy);

        item.append(info, score);
        historyList.appendChild(item);
    });
}

clearScoresButton.addEventListener("click", () => {
    const confirmClear = confirm(
        "Are you sure you want to delete all quiz history and high scores?"
    );

    if (confirmClear) {
        localStorage.removeItem("quizHistory");
        localStorage.removeItem("highScores");

        displayDashboard();
    }
});

displayDashboard();
