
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

const saveScoreButton = document.getElementById("save-score");
const restartButton = document.getElementById("restart-btn");

const MAX_QUESTIONS = 10;
const CORRECT_BONUS = 10;
const TIME_PER_QUESTION = 15;

const questions = [
    {
        question: "What does CPU stand for?",
        choices: [
            "Central Process Unit",
            "Central Processing Unit",
            "Computer Personal Unit",
            "Control Processing Unit"
        ],
        answer: 2
    },
    {
        question: "Which of these is an input device?",
        choices: ["Monitor", "Printer", "Keyboard", "Speaker"],
        answer: 3
    },
    {
        question: "Which language is mainly used to style web pages?",
        choices: ["HTML", "Python", "CSS", "Java"],
        answer: 3
    },
    {
        question: "What does RAM stand for?",
        choices: [
            "Read Access Memory",
            "Random Access Memory",
            "Run Active Memory",
            "Rapid Action Memory"
        ],
        answer: 2
    },
    {
        question: "Which company developed the Windows operating system?",
        choices: ["Apple", "Google", "Microsoft", "IBM"],
        answer: 3
    },
    {
        question: "Which symbol is used for comments in JavaScript for a single line?",
        choices: ["//", "<!-- -->", "#", "**"],
        answer: 1
    },
    {
        question: "Which of these is a database management system?",
        choices: ["HTML", "MySQL", "CSS", "Photoshop"],
        answer: 2
    },
    {
        question: "What does URL stand for?",
        choices: [
            "Uniform Resource Locator",
            "Universal Reference Link",
            "United Resource Language",
            "Uniform Read Location"
        ],
        answer: 1
    },
    {
        question: "Which data structure follows FIFO?",
        choices: ["Stack", "Tree", "Queue", "Graph"],
        answer: 3
    },
    {
        question: "Which keyword is used to declare a constant in JavaScript?",
        choices: ["var", "let", "const", "define"],
        answer: 3
    }
];

let currentQuestionIndex = 0;
let score = 0;
let acceptingAnswers = true;
let timer;
let timeLeft = TIME_PER_QUESTION;
let quizFinished = false;

function startGame() {
    currentQuestionIndex = 0;
    score = 0;
    quizFinished = false;

    scoreElement.innerText = score;
    endScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    loadQuestion();
}

function loadQuestion() {
    clearInterval(timer);

    if (currentQuestionIndex >= MAX_QUESTIONS) {
        endGame();
        return;
    }

    acceptingAnswers = true;
    timeLeft = TIME_PER_QUESTION;

    const currentQuestion = questions[currentQuestionIndex];

    questionElement.innerText = currentQuestion.question;
    questionNumberElement.innerText =
        `${currentQuestionIndex + 1} / ${MAX_QUESTIONS}`;

    progressBar.style.width =
        `${(currentQuestionIndex / MAX_QUESTIONS) * 100}%`;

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
        score += CORRECT_BONUS;
        scoreElement.innerText = score;
        feedbackElement.innerText = "Correct answer! +10 points";
        feedbackElement.style.color = "#28a745";
    } else {
        feedbackElement.innerText = "Incorrect answer! Better luck next time.";
        feedbackElement.style.color = "#dc3545";
    }

    setTimeout(() => {
        currentQuestionIndex++;
        loadQuestion();
    }, 1200);
}

function handleTimeout() {
    if (!acceptingAnswers || quizFinished) return;

    acceptingAnswers = false;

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

    gameScreen.classList.add("hidden");
    endScreen.classList.remove("hidden");

    progressBar.style.width = "100%";
    finalScoreElement.innerText = `${score} / 100`;

    if (score === 100) {
        resultMessage.innerText = "Excellent! Perfect score!";
    } else if (score >= 70) {
        resultMessage.innerText = "Great work! You have good knowledge.";
    } else if (score >= 40) {
        resultMessage.innerText = "Good effort! Keep practising.";
    } else {
        resultMessage.innerText = "Keep learning. You can do better next time!";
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

    let highScores = JSON.parse(localStorage.getItem("highScores")) || [];

    highScores.push({
        name: username,
        score: score,
        date: new Date().toLocaleDateString()
    });

    highScores.sort((a, b) => b.score - a.score);
    highScores = highScores.slice(0, 10);

    localStorage.setItem("highScores", JSON.stringify(highScores));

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
    usernameInput.value = "";
    startGame();
});

startGame();
