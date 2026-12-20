
const quizForm = document.getElementById("quizForm");
const generateBtn = document.getElementById("generateBtn");
const message = document.getElementById("message");

quizForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const subject = document.getElementById("subject").value.trim();
    const topic = document.getElementById("topic").value.trim();
    const difficulty = document.getElementById("difficulty").value;
    const numberOfQuestions = Number(
        document.getElementById("questionCount").value
    );

    if (!subject || !topic) {
        message.textContent = "Please enter a subject and topic.";
        return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "Generating Quiz...";
    message.textContent = "AI is preparing your questions. Please wait...";

    try {
        const response = await fetch(
            "http://localhost:5000/api/generate-quiz",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    subject,
                    topic,
                    difficulty,
                    numberOfQuestions
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Quiz generation failed.");
        }

        localStorage.setItem(
            "generatedQuiz",
            JSON.stringify(data.questions)
        );

        localStorage.setItem(
            "quizSettings",
            JSON.stringify({ subject, topic, difficulty })
        );

        message.textContent = "Quiz generated successfully!";

        window.location.href = "game.html";

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
    } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate Quiz";
    }
});
