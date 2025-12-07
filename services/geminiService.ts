import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is set.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateProductImage = async (
  prompt: string,
  logoBase64: string | null
): Promise<string> => {
  const ai = getClient();
  
  // Construct the prompt with specific instructions for the model
  const fullPrompt = `${prompt}. Ensure the product is the main focus. High resolution, photorealistic, commercial photography.`;

  const parts: any[] = [];
  
  // If a logo is provided, pass it as an image part to guide the generation (branding)
  // Note: Gemini Flash Image is generative, so it will use the logo as a reference style or content.
  if (logoBase64) {
    // Strip prefix if present (e.g., "data:image/png;base64,")
    const cleanBase64 = logoBase64.split(',')[1] || logoBase64;
    parts.push({
      inlineData: {
        mimeType: 'image/png',
        data: cleanBase64
      }
    });
    
    // Add instruction to use the logo
    parts.push({
      text: `Generate an image of the product described below. Incorporate the visual style or branding elements from the provided reference image (logo) subtly if possible, or place the product in a context matching this brand identity. \n\nProduct Description: ${fullPrompt}`
    });
  } else {
    parts.push({
      text: fullPrompt
    });
  }

  try {
    // Nano banana 1 not pro = gemini-2.5-flash-image
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
    });

    // Extract image from response
    // The output response may contain both image and text parts; iterate to find image.
    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          return `data:image/png;base64,${base64EncodeString}`;
        }
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
