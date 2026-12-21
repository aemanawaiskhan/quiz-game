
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
app.use(express.json({ limit: "8mb" }));
app.use(express.static("public"));

app.get("/api/health", (req, res) => {
  res.json({ message: "QuizGen AI server is running!" });
});

app.post("/api/generate-quiz", async (req, res) => {
  try {
    const {
      subject,
      topic,
      difficulty,
      numberOfQuestions,
      educationLevel,
      classLevel,
      image,
    } = req.body;

    const hasImage = Boolean(image?.data);

    if (!difficulty) {
      return res.status(400).json({
        error: "Please select a difficulty level.",
      });
    }

    if (!hasImage && (!subject || !topic)) {
      return res.status(400).json({
        error: "Please enter a subject and topic, or upload a textbook image.",
      });
    }

    const count = Number(numberOfQuestions) || 10;

    if (!Number.isInteger(count) || count < 1 || count > 50) {
      return res.status(400).json({
        error: "Choose between 1 and 50 questions.",
      });
    }

    // Prepare optional textbook image
    let imagePart = null;

    if (hasImage) {
      const mimeType = image.mimeType;
      let imageData = image.data;

      if (!["image/png", "image/jpeg", "image/webp"].includes(mimeType)) {
        return res.status(400).json({
          error: "Please upload a PNG, JPG, or WEBP image.",
        });
      }

      // Support both raw base64 and data URLs
      if (imageData.includes(",")) {
        imageData = imageData.split(",")[1];
      }

      if (!imageData || imageData.length > 7 * 1024 * 1024) {
        return res.status(400).json({
          error: "Image is too large. Please upload an image under 5 MB.",
        });
      }

      imagePart = {
        inlineData: {
          mimeType,
          data: imageData,
        },
      };
    }

    // Give each generation request a different variation seed
    const variationSeed = Math.random().toString(36).substring(2, 12);

    const prompt = `
You are an expert educational quiz creator.

Create EXACTLY ${count} multiple-choice questions.

EDUCATION LEVEL: ${educationLevel || "General"}
CLASS / GRADE: ${classLevel || "Not specified"}
SUBJECT: ${subject || "Identify from uploaded study material"}
TOPIC: ${topic || "Key concepts from uploaded study material"}
DIFFICULTY: ${difficulty}

REQUEST VARIATION CODE: ${variationSeed}

IMPORTANT INSTRUCTIONS:

1. Match the vocabulary, complexity, and concepts to the selected education level and class.
2. Make every question clear, educational, and factually accurate.
3. Every question must have exactly four answer choices.
4. Only one answer should be correct.
5. The correct answer must be represented by its zero-based index (0, 1, 2, or 3).
6. Include a short explanation for every answer.
7. Do not repeat questions within this quiz.
8. Generate fresh, varied questions. Avoid predictable templates and commonly repeated examples.
9. Vary question wording, concepts, and correct answer positions.
10. Do not include introductory text or Markdown.

${hasImage
  ? `IMPORTANT IMAGE INSTRUCTIONS:
Use the uploaded textbook or notes image as the primary source.
Create questions from the visible and readable information in the image.
Do not invent information that cannot be read from the image.
If the image contains diagrams, tables, or examples, use them when relevant.
`
  : "Create questions specifically about the requested subject and topic."}

Return ONLY a valid JSON array using this exact format:

[
  {
    "question": "Question text",
    "choices": [
      "Option A",
      "Option B",
      "Option C",
      "Option D"
    ],
    "answer": 0,
    "explanation": "Short explanation"
  }
]
`;

    const contents = imagePart
      ? [
          { text: prompt },
          imagePart,
        ]
      : prompt;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        responseMimeType: "application/json",
        temperature: 1,
        topP: 0.95,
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
          !q.choices.every((choice) => typeof choice === "string") ||
          !Number.isInteger(q.answer) ||
          q.answer < 0 ||
          q.answer > 3 ||
          typeof q.explanation !== "string"
      )
    ) {
      throw new Error("AI returned an invalid quiz format.");
    }

    return res.json({ questions });

  } catch (error) {
    console.error("Quiz generation error:", error);

    return res.status(500).json({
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
