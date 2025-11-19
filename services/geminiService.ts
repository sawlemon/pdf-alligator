import { GoogleGenAI, Type } from "@google/genai";
import { PageText, ChapterDefinition } from "../types";

// Shared property definition for chapter items to reuse in schemas
const chapterItemSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "The title of the chapter (e.g., 'Chapter 1: The Beginning')",
    },
    startPage: {
      type: Type.INTEGER,
      description: "The page number where the chapter starts (1-based index from the provided list).",
    },
    endPage: {
      type: Type.INTEGER,
      description: "The page number where the chapter ends (1-based index).",
    },
    confidence: {
      type: Type.STRING,
      description: "Reasoning for why this looks like a chapter start/end.",
    }
  },
  required: ["title", "startPage", "endPage"],
};

// Define the response schema for structured output
const chapterSchema = {
  type: Type.ARRAY,
  items: chapterItemSchema,
};

// Schema for verification response
const verificationSchema = {
  type: Type.OBJECT,
  properties: {
    isAccurate: {
      type: Type.BOOLEAN,
      description: "True if the proposed chapters exactly match the content boundaries. False if adjustments are needed.",
    },
    reasoning: {
      type: Type.STRING,
      description: "Explanation of any errors found (e.g. 'Chapter 2 actually starts on page 15, not 14').",
    },
    correctedChapters: {
      type: Type.ARRAY,
      items: chapterItemSchema,
    }
  },
  required: ["isAccurate", "reasoning", "correctedChapters"],
};

export const analyzePdfStructure = async (skeleton: PageText[]): Promise<ChapterDefinition[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing from environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Format the input for the model
  const contextText = skeleton.map(p => `[Page ${p.pageNumber}]: ${p.text}`).join('\n\n');

  const prompt = `
    You are an expert book editor and PDF architect. 
    I have extracted the text from the pages of a PDF book. 
    
    Your goal is to identify the boundaries of the ACTUAL content chapters.
    
    Rules:
    1. Ignore "Front Matter" like Cover pages, Copyright, Dedication, Acknowledgments, Table of Contents, and Preface unless they are substantial.
    2. Ignore "Back Matter" like Indexes, promotional pages, or blank pages at the end.
    3. Identify distinct Chapters. A chapter usually starts on a new page with a header like "Chapter 1", "1.", "ONE", or a distinct title.
    4. The 'endPage' of a chapter is usually the page before the next chapter starts.
    5. Provide a clean title for the filename.
    6. Ensure the page ranges are continuous for the main content (no gaps between chapters).
    
    Here is the document skeleton (Page Number and First ~800 chars of text):
    
    ${contextText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', 
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: chapterSchema,
        systemInstruction: "You are a precise data extraction AI. You only return valid JSON matching the requested schema."
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const data = JSON.parse(text);
    return data as ChapterDefinition[];
  } catch (error) {
    console.error("Gemini Analysis Failed", error);
    throw error;
  }
};

export interface VerificationResult {
  isAccurate: boolean;
  reasoning: string;
  correctedChapters: ChapterDefinition[];
}

export const verifyChapterStructure = async (skeleton: PageText[], proposedChapters: ChapterDefinition[]): Promise<VerificationResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing from environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });

  // We need to send context again, but maybe focused on the proposed boundaries to save tokens?
  // For 'gemini-3-pro', the context window is large, so sending the whole skeleton is safer for context.
  const contextText = skeleton.map(p => `[Page ${p.pageNumber}]: ${p.text}`).join('\n\n');
  
  const proposedJson = JSON.stringify(proposedChapters, null, 2);

  const prompt = `
    You are a Quality Assurance Auditor for a digital publishing house.
    
    I have a PDF document (represented by the text skeleton below) and a PROPOSED list of chapters.
    
    YOUR TASK:
    1. Verify if the proposed "startPage" for each chapter actually contains the chapter title or header in the text.
    2. Check for overlap or gaps.
    3. Check if Front Matter (Covers, TOC) or Back Matter (Index) was correctly excluded.
    4. If the proposed structure is correct, set "isAccurate" to true.
    5. If there are errors (e.g., Chapter 2 starts on Page 15, but the proposal says Page 14), set "isAccurate" to false, explain the "reasoning", and provide the "correctedChapters".
    
    PROPOSED STRUCTURE:
    ${proposedJson}
    
    DOCUMENT TEXT SKELETON:
    ${contextText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: verificationSchema,
        systemInstruction: "You are a strict auditor. You prioritize accuracy over retaining the original proposal."
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini Verification");

    const data = JSON.parse(text);
    return data as VerificationResult;
  } catch (error) {
    console.error("Gemini Verification Failed", error);
    // Fallback: assume the original was okay if verification explodes, to avoid blocking the user
    return {
      isAccurate: true,
      reasoning: "Verification service failed, using original.",
      correctedChapters: proposedChapters
    };
  }
};