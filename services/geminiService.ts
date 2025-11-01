import { GoogleGenAI } from "@google/genai";

// FIX: Adhere to guideline to source API key from process.env.
if (!process.env.API_KEY) {
  console.error("Gemini API key is not set. Please set the API_KEY environment variable.");
}

// FIX: Initialize with process.env.API_KEY directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const MAX_TEXT_LENGTH = 30000; // Limit input text length to avoid overly large requests

export const summarizeText = async (text: string): Promise<string> => {
  // FIX: Adhere to guideline to source API key from process.env.
  if (!process.env.API_KEY) {
      throw new Error("API key is not configured.");
  }
  
  const model = 'gemini-2.5-flash';
  
  const truncatedText = text.length > MAX_TEXT_LENGTH 
    ? text.substring(0, MAX_TEXT_LENGTH) 
    : text;

  // FIX: Refactored to use systemInstruction for better prompt structure.
  const systemInstruction = `Please provide a concise summary of the following web page content. Structure the summary with a brief introductory paragraph followed by a few key bullet points highlighting the main ideas.`;
  
  const contents = `Web Page Content:
---
${truncatedText}
---
`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        systemInstruction,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get summary from AI. The API might be down or the content may be blocked.");
  }
};
