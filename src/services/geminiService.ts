import { GoogleGenAI, Type } from "@google/genai";
import { MoodCategory, Recommendation } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeMood(text: string, historyContext?: string): Promise<{ category: MoodCategory; emoji: string; recommendation: Recommendation }> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following mood text and provide a structured response.
    Mood Text: "${text}"
    ${historyContext ? `\nUser Feedback Context from previous sessions: ${historyContext}\n(Use this context to improve your suggestions. If they disliked something, avoid it. If they liked something, provide similar vibes.)` : ''}
    
    Categorize into one of: Happy, Sad, Stressed, Energetic, Calm, Angry.
    Provide a corresponding emoji.
    Provide at least 3 music recommendations. Each should have:
    1. Specific song title
    2. Artist
    3. Direct YouTube link to that specific song (active and available)
    4. Direct Spotify link to that specific song (active and available)
    
    Provide an activity suggestion.
    Provide a motivational quote.
    Provide an AI reaction (short feedback).
    Provide a vibe score (0-100).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, enum: ['Happy', 'Sad', 'Stressed', 'Energetic', 'Calm', 'Angry'] },
          emoji: { type: Type.STRING },
          recommendation: {
            type: Type.OBJECT,
            properties: {
              music: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    artist: { type: Type.STRING },
                    youtubeUrl: { type: Type.STRING },
                    spotifyUrl: { type: Type.STRING }
                  },
                  required: ['title', 'artist', 'youtubeUrl', 'spotifyUrl']
                }
              },
              activity: { type: Type.STRING },
              quote: { type: Type.STRING },
              aiReaction: { type: Type.STRING },
              vibeScore: { type: Type.NUMBER }
            },
            required: ['music', 'activity', 'quote', 'aiReaction', 'vibeScore']
          }
        },
        required: ['category', 'emoji', 'recommendation']
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return result;
}
