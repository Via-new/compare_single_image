import { GoogleGenAI } from "@google/genai";

// Ensure API key is present in the environment
const apiKey = process.env.API_KEY || '';

export const analyzeImageDifferences = async (
  images: string[] // Array of base64 strings
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing. AI features are unavailable in this environment.");
  }

  if (images.length < 2) {
    throw new Error("Need at least 2 images to compare.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelId = "gemini-3-flash-preview";

  // Construct the parts array
  const parts: any[] = [
    { text: `I have provided ${images.length} images representing a sequence or different versions of the same subject.` }
  ];

  images.forEach((img, index) => {
    // Clean base64 header
    const cleanBase64 = img.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({ text: `Image ${index + 1}:` });
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: cleanBase64,
      },
    });
  });

  parts.push({
    text: `Analyze the differences across these ${images.length} images sequentially. 
    1. If this is a time progression, explain what changed from start to finish.
    2. If these are quality comparisons, describe the differences in detail/clarity.
    Provide a concise, professional comparison. Do not describe the UI (sliders).`
  });

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: {
        thinkingConfig: { thinkingBudget: 0 },
      }
    });

    return response.text || "No analysis could be generated.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze images. Please try again.");
  }
};