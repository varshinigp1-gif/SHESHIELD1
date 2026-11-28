import { GoogleGenAI } from "@google/genai";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Voice-note transcription requires GEMINI_API_KEY to be configured in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export async function transcribeAudio(
  audioBuffer: Buffer,
  mimeType: string
): Promise<string> {
  const ai = getGeminiClient();
  const base64AudioString = audioBuffer.toString("base64");

  const audioPart = {
    inlineData: {
      mimeType: mimeType || "audio/webm",
      data: base64AudioString,
    },
  };

  const response = await ai.models.generateContent({
    model: "gemini-3.5-transcribe",
    contents: {
      parts: [
        audioPart,
        {
          text: "Transcribe this voice note verbatim. Preserve exact words across English, Hindi, Hinglish, Kannada, and Kanglish without omitting or softening any threats, demands, phone numbers, or handles. Output only the transcript text.",
        },
      ],
    },
  });

  return (response.text || "").trim();
}
