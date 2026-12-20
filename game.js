
const questionElement = document.getElementById("question");
const choices = Array.from(document.querySelectorAll(".choice-container"));

const scoreElement = document.getElementById("score");
const questionNumberElement = document.getElementById("question-number");
const progressBar = document.getElementById("progress-bar");
const timerElement = document.getElementById("timer");
const feedbackElement = document.getElementById("feedback");

const gameScreen = document.getElementById("game");
const endScreen = document.getElementById("end-screen");

const finalScoreElement = document.getElementById("final-score");
const resultMessage = document.getElementById("result-message");
const usernameInput = document.getElementById("username");

const correctCountElement = document.getElementById("correct-count");
const wrongCountElement = document.getElementById("wrong-count");
const accuracyElement = document.getElementById("accuracy");
const timeTakenElement = document.getElementById("time-taken");

const saveScoreButton = document.getElementById("save-score");
const restartButton = document.getElementById("restart-btn");

const CORRECT_BONUS = 10;
const TIME_PER_QUESTION = 15;

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let correctAnswers = 0;
let wrongAnswers = 0;

let acceptingAnswers = true;
let timer;
let timeLeft = TIME_PER_QUESTION;
let quizFinished = false;

let quizStartTime = 0;
let totalTimeTaken = 0;

let quizSettings = {};

function startGame() {
    const savedQuiz = localStorage.getItem("generatedQuiz");

    if (!savedQuiz) {
        alert("Please generate a quiz first.");
        window.location.href = "index.html";
        return;
    }

    try {
        questions = JSON.parse(savedQuiz);

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("Invalid quiz data.");
        }

        questions.forEach(question => {
            if (
                typeof question.question !== "string" ||
                !Array.isArray(question.choices) ||
                question.choices.length !== 4 ||
                !Number.isInteger(question.answer) ||
                question.answer < 0 ||
                question.answer > 3
            ) {
                throw new Error("Invalid question format.");
            }
        });

    } catch (error) {
        alert("Quiz data is invalid. Please generate another quiz.");
        localStorage.removeItem("generatedQuiz");
        window.location.href = "index.html";
        return;
    }

    quizSettings = JSON.parse(
        localStorage.getItem("quizSettings") || "{}"
    );

    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;
    wrongAnswers = 0;

    quizFinished = false;
    quizStartTime = Date.now();
    totalTimeTaken = 0;

    scoreElement.innerText = score;

    endScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    saveScoreButton.disabled = false;
    saveScoreButton.innerText = "Save High Score";
    usernameInput.value = "";

    loadQuestion();
}

function loadQuestion() {
    clearInterval(timer);

    if (currentQuestionIndex >= questions.length) {
        endGame();
        return;
    }

    acceptingAnswers = true;
    timeLeft = TIME_PER_QUESTION;

    const currentQuestion = questions[currentQuestionIndex];

    questionElement.innerText = currentQuestion.question;

    questionNumberElement.innerText =
        `${currentQuestionIndex + 1} / ${questions.length}`;

    progressBar.style.width =
        `${(currentQuestionIndex / questions.length) * 100}%`;

    timerElement.innerText = timeLeft;
    feedbackElement.innerText = "";

    choices.forEach((choice, index) => {
        choice.disabled = false;
        choice.classList.remove("correct", "incorrect");

        choice.querySelector(".choice-text").innerText =
            currentQuestion.choices[index];
    });

    startTimer();
}

function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        timerElement.innerText = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timer);
            handleTimeout();
        }
    }, 1000);
}

function handleAnswer(selectedNumber) {
    if (!acceptingAnswers || quizFinished) return;

    acceptingAnswers = false;
    clearInterval(timer);

    const currentQuestion = questions[currentQuestionIndex];
    const correctAnswer = currentQuestion.answer;

    choices.forEach(choice => {
        choice.disabled = true;

        const number = Number(choice.dataset.number);

        if (number === correctAnswer) {
            choice.classList.add("correct");
        }

        if (number === selectedNumber && number !== correctAnswer) {
            choice.classList.add("incorrect");
        }
    });

    if (selectedNumber === correctAnswer) {
        correctAnswers++;
        score += CORRECT_BONUS;

        scoreElement.innerText = score;

        feedbackElement.innerText = "Correct answer! +10 points";
        feedbackElement.style.color = "#28a745";

    } else {
        wrongAnswers++;

        feedbackElement.innerText = "Incorrect answer!";
        feedbackElement.style.color = "#dc3545";
    }

    if (currentQuestion.explanation) {
        feedbackElement.innerText +=
            " " + currentQuestion.explanation;
    }

    setTimeout(() => {
        currentQuestionIndex++;
        loadQuestion();
    }, 2500);
}

function handleTimeout() {
    if (!acceptingAnswers || quizFinished) return;

    acceptingAnswers = false;
    wrongAnswers++;

    const correctAnswer = questions[currentQuestionIndex].answer;

    choices.forEach(choice => {
        choice.disabled = true;

        if (Number(choice.dataset.number) === correctAnswer) {
            choice.classList.add("correct");
        }
    });

    feedbackElement.innerText = "Time is up!";
    feedbackElement.style.color = "#dc3545";

    setTimeout(() => {
        currentQuestionIndex++;
        loadQuestion();
    }, 1200);
}

function endGame() {
    clearInterval(timer);
    quizFinished = true;

    totalTimeTaken = Math.floor(
        (Date.now() - quizStartTime) / 1000
    );

    gameScreen.classList.add("hidden");
    endScreen.classList.remove("hidden");

    progressBar.style.width = "100%";

    const totalQuestions = questions.length;
    const maximumScore = totalQuestions * CORRECT_BONUS;

    const accuracy = Math.round(
        (correctAnswers / totalQuestions) * 100
    );

    finalScoreElement.innerText =
        `${score} / ${maximumScore}`;

    correctCountElement.innerText = correctAnswers;
    wrongCountElement.innerText = wrongAnswers;
    accuracyElement.innerText = `${accuracy}%`;
    timeTakenElement.innerText = `${totalTimeTaken} sec`;

    if (accuracy === 100) {
        resultMessage.innerText = "Excellent! Perfect score!";
    } else if (accuracy >= 70) {
        resultMessage.innerText =
            "Great work! You have good knowledge.";
    } else if (accuracy >= 40) {
        resultMessage.innerText =
            "Good effort! Keep practising.";
    } else {
        resultMessage.innerText =
            "Keep learning. You can do better next time!";
    }

    saveScoreButton.disabled = false;
    saveScoreButton.innerText = "Save High Score";
}

function saveHighScore() {
    const username = usernameInput.value.trim();

    if (!username) {
        alert("Please enter your name first!");
        usernameInput.focus();
        return;
    }

    if (saveScoreButton.disabled) return;

    const totalQuestions = questions.length;
    const maximumScore = totalQuestions * CORRECT_BONUS;

    const accuracy = Math.round(
        (correctAnswers / totalQuestions) * 100
    );

    const date = new Date().toLocaleDateString();

    const quizRecord = {
        name: username,
        subject: quizSettings.subject || "General",
        topic: quizSettings.topic || "Quiz",
        difficulty: quizSettings.difficulty || "Not specified",
        score: score,
        maxScore: maximumScore,
        totalQuestions: totalQuestions,
        correctAnswers: correctAnswers,
        wrongAnswers: wrongAnswers,
        accuracy: accuracy,
        timeTaken: totalTimeTaken,
        date: date
    };

    // Save in quiz history for dashboard
    let quizHistory = JSON.parse(
        localStorage.getItem("quizHistory") || "[]"
    );

    quizHistory.push(quizRecord);

    localStorage.setItem(
        "quizHistory",
        JSON.stringify(quizHistory)
    );

    // Also save in existing high scores
    let highScores = JSON.parse(
        localStorage.getItem("highScores") || "[]"
    );

    highScores.push({
        name: username,
        score: score,
        date: date
    });

    highScores.sort((a, b) => b.score - a.score);
    highScores = highScores.slice(0, 10);

    localStorage.setItem(
        "highScores",
        JSON.stringify(highScores)
    );

    saveScoreButton.innerText = "Score Saved!";
    saveScoreButton.disabled = true;
}

choices.forEach(choice => {
    choice.addEventListener("click", () => {
        const selectedNumber = Number(choice.dataset.number);
        handleAnswer(selectedNumber);
    });
});

saveScoreButton.addEventListener("click", saveHighScore);

restartButton.addEventListener("click", () => {
    window.location.href = "index.html";
});

startGame();
