import { GoogleGenAI, Type } from "@google/genai";
import { ContentItem } from "../types";

// Note: Accessing process.env.API_KEY directly as per instructions
const apiKey = process.env.API_KEY;

// Helper to get AI instance safely
const getAI = () => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates movie/series metadata based on a title using Gemini.
 */
export const generateMetadata = async (title: string, type: 'movie' | 'series' | 'trailer') => {
  const ai = getAI();
  if (!ai) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate realistic metadata for a ${type} titled "${title}". Return a JSON object with: description (max 30 words), year (number), rating (1-5 number), genres (array of strings), and duration (string, e.g. "1h 45m" or "2 Seasons").`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            year: { type: Type.INTEGER },
            rating: { type: Type.NUMBER },
            genres: { type: Type.ARRAY, items: { type: Type.STRING } },
            duration: { type: Type.STRING }
          },
          required: ["description", "year", "rating", "genres", "duration"]
        }
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Metadata Error:", error);
    return null;
  }
};

/**
 * Smart Search: Interprets natural language queries to filter content.
 */
export const smartFilterContent = async (query: string, contentListStr: string) => {
  const ai = getAI();
  if (!ai) return [];

  try {
    const prompt = `
      User Query: "${query}"
      Available Content: ${contentListStr}
      
      Task: Return a JSON array of IDs from the Available Content that best matches the User Query. If nothing matches well, return an empty array.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Smart Search Error:", error);
    return [];
  }
};

/**
 * Generates a list of viral short concepts based on a topic.
 */
export const fetchRealShorts = async (topic: string): Promise<ContentItem[]> => {
  const ai = getAI();
  if (!ai) return [];

  try {
    const prompt = `Generate 3 viral YouTube Shorts ideas for the topic "${topic}". Return a JSON array where each item has: title, description, and channel name.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              channel: { type: Type.STRING }
            },
            required: ["title", "description", "channel"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");

    return data.map((item: any, index: number) => ({
        id: `ai_short_${Date.now()}_${index}`,
        title: item.title,
        description: item.description,
        thumbnailUrl: `https://picsum.photos/seed/${item.title.replace(/\s/g, '').slice(0, 10)}/450/800`,
        videoUrl: 'jfKfPfyJRdk', // Placeholder
        rating: 4.5,
        year: 2024,
        duration: '60s',
        genres: ['Shorts', topic],
        type: 'trailer', // Fallback type
        sourceType: 'youtube',
        channel: item.channel,
        views: '1M',
        likes: '50K',
        isTrending: true
    }));
  } catch (error) {
    console.error("Gemini Shorts Error:", error);
    return [];
  }
};