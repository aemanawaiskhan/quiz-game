
const quizForm = document.getElementById("quizForm");
const generateBtn = document.getElementById("generateBtn");
const message = document.getElementById("message");

quizForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const subject = document.getElementById("subject").value.trim();
    const topic = document.getElementById("topic").value.trim();
    const difficulty = document.getElementById("difficulty").value;
    const educationLevel = document.getElementById("educationLevel").value;
    const classLevel = document.getElementById("classLevel").value;
    const numberOfQuestions = Number(
        document.getElementById("questionCount").value
    );

    const imageInput = document.getElementById("studyImage");
    const imageFile = imageInput?.files?.[0];

    if (!imageFile && (!subject || !topic)) {
        message.textContent = "Enter a subject and topic, or upload a textbook image.";
        return;
    }

    if (!Number.isInteger(numberOfQuestions) ||
        numberOfQuestions < 1 ||
        numberOfQuestions > 50) {
        message.textContent = "Choose between 1 and 50 questions.";
        return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "Generating Quiz...";
    message.textContent = "AI is preparing your questions. Please wait...";

    try {
        let image = null;

        if (imageFile) {
            image = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve({
                    mimeType: imageFile.type,
                    data: reader.result
                });

                reader.onerror = () => reject(
                    new Error("Could not read the uploaded image.")
                );

                reader.readAsDataURL(imageFile);
            });
        }

        const response = await fetch("/api/generate-quiz", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                subject,
                topic,
                difficulty,
                educationLevel,
                classLevel,
                numberOfQuestions,
                image
            })
        });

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
            JSON.stringify({
                subject,
                topic,
                difficulty,
                educationLevel,
                classLevel
            })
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
