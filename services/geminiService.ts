import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Mood } from "../types";

// Initialize Gemini Client
// The API key is injected via process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const paletteSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    colors: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "An array of 4 HEX color codes. The first color MUST be the input base color.",
    },
    reasoning: {
      type: Type.STRING,
      description: "A very short sentence explaining why these colors fit the mood.",
    },
  },
  required: ["colors"],
};

export const generateMoodPalette = async (baseHex: string, mood: Mood): Promise<{ colors: string[], reasoning?: string }> => {
  try {
    const prompt = `
      I have a base color: ${baseHex}.
      Generate a color palette of exactly 4 colors based on the mood: "${mood}".
      
      Rules:
      1. The first color in the list MUST be the base color (${baseHex}).
      2. The other 3 colors should be harmonious and evocative of the mood "${mood}".
      3. Return valid JSON.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: paletteSchema,
        temperature: 0.7, // Allow some creativity
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
        throw new Error("No response from AI");
    }

    const data = JSON.parse(jsonText);
    
    // Fallback if the model didn't strictly follow the schema or something went wrong with parsing
    if (!data.colors || !Array.isArray(data.colors)) {
        throw new Error("Invalid format received from AI");
    }

    return {
        colors: data.colors,
        reasoning: data.reasoning
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Return a fallback palette if API fails to avoid app crash
    return {
        colors: [baseHex, "#CCCCCC", "#888888", "#444444"],
        reasoning: "AI service unavailable. Showing grayscale fallback."
    };
  }
};
