import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import type { AspectRatio, ChatMessage } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const generateImage = async (prompt: string, aspectRatio: AspectRatio, numberOfImages: number, negativePrompt?: string): Promise<{ imageUrl: string; metadata: any }[]> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const config: any = {
    numberOfImages,
    outputMimeType: 'image/jpeg',
    aspectRatio: aspectRatio,
  };

  if (negativePrompt) {
    config.negativePrompt = negativePrompt;
  }

  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt,
    config,
  });

  if (response.generatedImages && response.generatedImages.length > 0) {
    return response.generatedImages.map(image => {
      const base64ImageBytes = image.image.imageBytes;
      const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
      return { imageUrl, metadata: image.metadata || {} };
    });
  }
  throw new Error("Image generation failed.");
};

export const editImage = async (prompt: string, image: File, negativePrompt?: string): Promise<string> => {
  const imagePart = await fileToGenerativePart(image);
  let fullPrompt = prompt;
  if (negativePrompt) {
    fullPrompt += `\n\nDo not include the following elements: ${negativePrompt}`;
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [imagePart, { text: fullPrompt }],
    },
    config: {
      responseModalities: ['IMAGE'],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      const base64ImageBytes: string = part.inlineData.data;
      return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
    }
  }
  throw new Error("Image editing failed.");
};

export const analyzeImage = async (prompt: string, image: File): Promise<string> => {
  const imagePart = await fileToGenerativePart(image);
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [{ text: prompt }, imagePart] },
  });
  return response.text;
};

export const createChat = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
  });
};

export const sendMessageToChat = async (chat: Chat, message: string): Promise<GenerateContentResponse> => {
  return await chat.sendMessage({ message });
};

export const searchWithGrounding = async (prompt: string): Promise<GenerateContentResponse> => {
  return await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });
};

export const performComplexTask = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
    }
  });
  return response.text;
};

export const getQuickResponse = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite",
    contents: prompt,
  });
  return response.text;
};