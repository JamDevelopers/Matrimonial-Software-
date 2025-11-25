import { GoogleGenAI } from "@google/genai";
import { BioData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const enhanceBioSummary = async (bio: Partial<BioData>): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please configure your environment.";
  }

  try {
    const qualification = [
      bio.educationLevel,
      bio.graduation?.degree,
      bio.postGraduation?.degree
    ].filter(Boolean).join(', ');

    const experience = [
      bio.occupationType,
      bio.occupationSector,
      bio.organizationName
    ].filter(Boolean).join(' - ');

    const prompt = `
      You are a professional resume writer. Based on the following bio-data details, write a compelling, professional summary (max 80 words) suitable for a CV or Bio-Data profile.
      
      Name: ${bio.fullName} ${bio.surname}
      Qualification: ${qualification}
      Experience/Occupation: ${experience}
      Community: ${bio.community}
      Current Summary Draft: ${bio.summary || "None"}
      
      Return ONLY the summary text. No markup, no explanations.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || bio.summary || "";
  } catch (error) {
    console.error("Error enhancing summary:", error);
    return bio.summary || "Error generating summary. Please try again.";
  }
};

export const suggestSkills = async (jobTitle: string): Promise<string[]> => {
    if (!process.env.API_KEY) return [];
    
    try {
        const prompt = `List 5 key technical skills for a "${jobTitle}". Return as a JSON array of strings only.`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });
        
        const text = response.text;
        if (text) {
            return JSON.parse(text);
        }
        return [];
    } catch (e) {
        console.error("Error getting skills", e);
        return [];
    }
}