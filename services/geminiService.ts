import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const getCheckoutAdvice = async (score: number, dartsRemaining: number): Promise<string> => {
  if (!ai) return "Clé API non configurée.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Je joue aux fléchettes (501 double out). Il me reste ${score} points et j'ai ${dartsRemaining} fléchettes en main. Quelle est la meilleure combinaison pour finir ou préparer la finition ? Réponds en une seule phrase courte et directe en français.`,
    });
    return response.text || "Pas de conseil disponible.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Impossible de récupérer le conseil.";
  }
};

export const getGameRules = async (gameName: string): Promise<string> => {
  if (!ai) return "Clé API non configurée.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explique les règles du jeu de fléchettes "${gameName}" en 3 points clés très courts, en français.`,
    });
    return response.text || "Règles indisponibles.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Impossible de récupérer les règles.";
  }
};