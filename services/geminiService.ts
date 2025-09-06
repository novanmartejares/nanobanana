
import { GoogleGenAI, Modality, Part } from "@google/genai";
import type { EditedContent } from '../types';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const editImages = async (
  images: File[],
  prompt: string
): Promise<EditedContent> => {
  if (!process.env.API_KEY) {
    throw new Error("API key is not configured. Please set the API_KEY environment variable.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imagePartsPromises: Promise<Part>[] = images.map(async (imageFile) => {
    const base64Data = await fileToBase64(imageFile);
    return {
      inlineData: {
        data: base64Data,
        mimeType: imageFile.type,
      },
    };
  });
  
  const resolvedImageParts = await Promise.all(imagePartsPromises);

  const textPart: Part = {
    text: prompt,
  };

  const allParts: Part[] = [...resolvedImageParts, textPart];

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: {
      parts: allParts,
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  const editedContent: EditedContent = { imageUrl: null, text: null };

  if (response.candidates && response.candidates.length > 0) {
    for (const part of response.candidates[0].content.parts) {
      if (part.text) {
        editedContent.text = (editedContent.text || "") + part.text;
      } else if (part.inlineData) {
        const base64ImageBytes = part.inlineData.data;
        editedContent.imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      }
    }
  }

  if (!editedContent.imageUrl && !editedContent.text) {
      throw new Error("The model did not return any image or text content. Please try a different prompt or image.");
  }

  return editedContent;
};
