
import type { Chat } from "@google/genai";

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

export type Feature = 
  | "imageGeneration"
  | "imageEditing"
  | "imageAnalysis"
  | "chatbot"
  | "groundedSearch"
  | "complexTask"
  | "quickResponse"
  | "metadataInfo";

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GroundingMetadata {
  groundingChunks: GroundingChunk[];
}

export interface ChatState {
  chat: Chat | null;
  history: ChatMessage[];
}