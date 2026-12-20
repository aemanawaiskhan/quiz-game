
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.get("/api/health", (req, res) => {
  res.json({ message: "QuizGen AI server is running!" });
});

app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { subject, topic, difficulty, numberOfQuestions } = req.body;

    if (!subject || !topic || !difficulty) {
      return res.status(400).json({
        error: "Subject, topic and difficulty are required.",
      });
    }

    const count = Number(numberOfQuestions) || 10;

    if (!Number.isInteger(count) || count < 1 || count > 20) {
      return res.status(400).json({
        error: "Choose between 1 and 20 questions.",
      });
    }

    const prompt = `
Create exactly ${count} multiple-choice quiz questions.

Subject: ${subject}
Topic: ${topic}
Difficulty: ${difficulty}

Return ONLY a valid JSON array. Each question must follow this format:
{
  "question": "Question text",
  "choices": ["Option A", "Option B", "Option C", "Option D"],
  "answer": 0,
  "explanation": "Short explanation"
}

The answer must be the zero-based index of the correct choice.
Make all questions educational and factually accurate.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const questions = JSON.parse(response.text);

    if (
      !Array.isArray(questions) ||
      questions.length !== count ||
      questions.some(
        (q) =>
          typeof q.question !== "string" ||
          !Array.isArray(q.choices) ||
          q.choices.length !== 4 ||
          !Number.isInteger(q.answer) ||
          q.answer < 0 ||
          q.answer > 3
      )
    ) {
      throw new Error("AI returned an invalid quiz format.");
    }

    res.json({ questions });
  } catch (error) {
    console.error("Quiz generation error:", error.message);

    res.status(500).json({
      error: "Could not generate quiz. Please try again.",
    });
  }
});

app.get("/", (req, res) => {
  res.redirect("/index.html");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
