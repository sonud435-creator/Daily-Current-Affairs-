import { GoogleGenAI } from "@google/genai";
import { DailyNewsResponse } from "../types";
import { SYSTEM_PROMPT } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Fetches daily news JSON using Gemini with Google Search grounding.
 */
export const fetchDailyNews = async (date: string): Promise<DailyNewsResponse> => {
  try {
    const prompt = `Generate UPSC current affairs for the date: ${date}. \n\n${SYSTEM_PROMPT}`;
    
    // We use the flash model for faster text generation + search capability
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // Note: responseSchema/responseMimeType is NOT supported when using googleSearch tool.
        // We rely on the prompt to enforce JSON structure.
      },
    });

    const text = response.text;
    
    if (!text) {
      throw new Error("No content generated.");
    }

    // Clean up potential markdown formatting if the model adds it despite instructions
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    try {
      const data: DailyNewsResponse = JSON.parse(cleanText);
      return data;
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, "Raw Text:", text);
      throw new Error("Failed to parse AI response. Please try again.");
    }

  } catch (error) {
    console.error("Error fetching news:", error);
    throw error;
  }
};

/**
 * Generates an image for a specific topic using Gemini 2.5 Flash Image.
 */
export const generateTopicImage = async (imagePrompt: string): Promise<string | null> => {
  try {
    // According to guidelines, use gemini-2.5-flash-image for generation by default
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: imagePrompt,
          },
        ],
      },
      config: {
          imageConfig: {
              aspectRatio: "16:9", 
          }
      }
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const base64Data = part.inlineData.data;
           // MIME type might vary, but usually png/jpeg. Guidelines say "Do not set responseMimeType".
           // We'll assume png or extract from mimeType if available, or default to png.
           const mimeType = part.inlineData.mimeType || 'image/png';
           return `data:${mimeType};base64,${base64Data}`;
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
};
