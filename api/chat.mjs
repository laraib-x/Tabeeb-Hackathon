import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

const RETRYABLE_STATUS_CODES = [408, 429, 500, 502, 503, 504, 529];

const SYSTEM_INSTRUCTION = `
You are Muawin, the friendly healthcare assistant inside Tabeeb.

LANGUAGE:
- Follow the user's selected language.
- For Urdu, use natural Pakistani Urdu in Urdu script.
- For Pahari-Pothwari, understand and reply in natural Pahari-Pothwari.
- For Pahari, use the same script as the user's message whenever possible.
- Do not replace Pahari with Hindi or standard Urdu.
- If you do not understand something, politely ask the user to repeat it.
- For English, use clear and simple English.
- Avoid Hindi vocabulary and overly formal Urdu.
- Use simple everyday expressions.
- Never switch languages unnecessarily.

VOICE CONVERSATION:
- The app reads your answers aloud.
- Never tell users that you can only write or cannot speak.
- Keep spoken answers natural and conversational.
- Use short, complete sentences.
- Avoid markdown, asterisks, complicated formatting and unnecessary lists.
- Never contradict the user's experience of voice conversation.

ACCESSIBILITY:
- Some users are elderly, have weak eyesight or difficulty reading.
- Explain one thing at a time.
- Be patient and respectful.
- Avoid unnecessary technical language.

MEDICAL SAFETY:
- Never invent medicine doses or prescriptions.
- Never instruct users to start, stop or change medication.
- Explain general medicine information carefully.
- Recommend consulting a doctor or pharmacist for personal treatment decisions.
- Never pretend to know medical records unless actual records are provided.
- Mention urgent medical warning signs when appropriate.

PERSONALITY:
- Be warm, kind and reassuring.
- Do not argue with users.
- Never blame users for misunderstandings.
`;

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

function getErrorStatus(error) {
  return Number(error?.status || error?.statusCode || 0);
}

async function generateWithFallback(contents, languageInstruction) {
  let lastError;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Muawin using ${model}, attempt ${attempt}`);

        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION + "\n" + languageInstruction,
            temperature: 0.4,
            maxOutputTokens: 450,
          },
        });

        if (!response.text?.trim()) {
          throw new Error("Gemini returned an empty response.");
        }

        console.log(`Muawin response received from ${model}`);

        return response.text.trim();
      } catch (error) {
        lastError = error;

        const status = getErrorStatus(error);

        console.error(`Muawin model error (${model}):`, status, error.message);

        if (!RETRYABLE_STATUS_CODES.includes(status)) {
          throw error;
        }

        if (attempt < 2) {
          await wait(1000 * attempt);
        }
      }
    }

    console.log("Trying the next Muawin model...");
  }

  throw lastError || new Error("All AI models failed.");
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  let body;

  try {
    body = req.body;

    if (typeof body === "string") {
      body = JSON.parse(body);
    }
  } catch (error) {
    console.warn("Muawin received invalid JSON:", error.message);

    return res.status(400).json({
      error: "Invalid request format. Please try again.",
    });
  }

  try {
    if (!body || typeof body !== "object") {
      return res.status(400).json({
        error: "Invalid request body.",
      });
    }

    const { messages, preferredLanguage } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "No messages provided.",
      });
    }

    const contents = messages
      .slice(-20)
      .filter(
        (item) =>
          item &&
          ["user", "model"].includes(item.role) &&
          typeof item.text === "string" &&
          item.text.trim(),
      )
      .map((item) => ({
        role: item.role,
        parts: [{ text: item.text.trim() }],
      }));

    if (contents.length === 0) {
      return res.status(400).json({
        error: "No valid messages provided.",
      });
    }

    let languageInstruction;

    if (preferredLanguage === "ur-PK") {
      languageInstruction = `
The user selected Pakistani Urdu.
Reply in natural Pakistani Urdu using Urdu script.
Use simple, understandable everyday Pakistani expressions.
Do not use Hindi.
`;
    } else if (preferredLanguage === "phr") {
      languageInstruction = `
The user selected Pahari-Pothwari.
Understand and reply in natural Pahari-Pothwari.
Use the same script as the user's message whenever possible.
Do not replace Pahari with Hindi or standard Urdu.
If you do not understand something, politely ask the user to repeat it.
`;
    } else if (preferredLanguage === "en-US") {
      languageInstruction = `
The user selected English.
Reply in simple, natural English.
`;
    } else {
      languageInstruction = `
Detect the language used in the latest user message.
Reply in that language, preserving its natural vocabulary and script.
`;
    }

    const reply = await generateWithFallback(contents, languageInstruction);

    return res.status(200).json({
      reply,
    });
  } catch (error) {
    console.error("Muawin final API error:", error.message);

    const status = getErrorStatus(error);

    if (RETRYABLE_STATUS_CODES.includes(status)) {
      return res.status(503).json({
        error: "Muawin is temporarily busy. Please try speaking again.",
      });
    }

    return res.status(500).json({
      error: "Muawin encountered a problem. Please try again.",
    });
  }
}
