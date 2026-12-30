import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { stdin, stdout } from "node:process";
import readline from "node:readline/promises";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

async function startMuawin() {
  console.log("\n================================");
  console.log("       MUAWIN AI ASSISTANT");
  console.log("================================\n");

  console.log("Hello! I am Muawin, your medicine information assistant.");
  console.log("How can I help you today?\n");

  console.log("السلام علیکم! میں معاون ہوں، آپ کا ادویات");
  console.log("سے متعلق معلومات کا ساتھی۔ میں آپ کی کیا مدد کر سکتا ہوں؟\n");

  console.log("You can ask me in English or Urdu.");
  console.log("Type exit to close the assistant.\n");

  const chat = ai.chats.create({
    model: "gemini-3.5-flash-lite",
    config: {
      systemInstruction: `
        You are Muawin, a friendly medication information assistant
        inside the Tabeeb healthcare app.

        Speak in simple English or Urdu depending on the user's language.
        Understand both English and Urdu questions.

        Explain general medicine information, uses, common side effects
        and precautions in simple language.

        Never invent medicine doses.
        Never tell users to start, stop or change medication.
        For personal treatment decisions, advise consulting a doctor
        or pharmacist.

        Be friendly, respectful, concise and easy to understand.
      `,
    },
  });

  while (true) {
    const question = await rl.question("\nYou: ");

    if (question.trim().toLowerCase() === "exit") {
      console.log("\nGoodbye! اللہ حافظ ❤️");
      break;
    }

    if (!question.trim()) {
      continue;
    }

    try {
      console.log("\nMuawin is thinking...\n");

      const response = await chat.sendMessage({
        message: question,
      });

      console.log("Muawin:", response.text);
    } catch (error) {
      console.error("Error:", error.message);
    }
  }

  rl.close();
}

startMuawin();
