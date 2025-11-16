'use server';

import { generateResponseSuggestions } from '@/ai/flows/generate-response-suggestions';
import { summarizeChatHistory } from '@/ai/flows/summarize-chat-history';
import { generateChatResponse } from '@/ai/flows/generate-chat-response';
import { deepResearch } from '@/ai/flows/deep-research-flow';
import { generateImage } from '@/ai/flows/generate-image-flow';
import type { Message } from '@/lib/types';
import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { MessageData } from 'genkit';


export async function getAIResponse(
  messages: Message[],
  persona: string,
  temperature: number,
  topP: number,
  mode: string,
  query?: string,
) {
  const history = messages.slice(0, -1).map(m => `${m.role}: ${m.content}`);
  const latestMessage = messages[messages.length - 1];

  let prompt = latestMessage.content;
  if (mode === 'study') {
    prompt = `Explain the following concept as if I'm a beginner: ${prompt}`;
  }

  try {
    if (mode === 'deep-research') {
      const response = await deepResearch({ topic: query || prompt });
      return { content: response.report };
    }

    if (mode === 'image-generation') {
        const response = await generateImage({ prompt });
        // Return a special content type to indicate an image
        return { content: `![Generated Image](${response.imageUrl})` };
    }

    const response = await generateChatResponse({
      history: history,
      latestMessage: prompt,
      persona,
      temperature,
      topP,
      webSearch: mode === 'web-search',
    });
    
    return { content: response.response };

  } catch (error: any) {
    console.error('Error getting AI response:', error);
    return { error: 'Sorry, I encountered an error. Please try again.' };
  }
}

export async function getSummary(messages: Message[]) {
    const chatHistory = messages.map(m => `${m.role}: ${m.content}`).join('\n');
    if (chatHistory.length < 100) {
        return { summary: 'The conversation is too short to summarize.' };
    }
    try {
        const response = await summarizeChatHistory({ chatHistory });
        return { summary: response.summary };
    } catch (error) {
        console.error('Error getting summary:', error);
        return { error: 'Sorry, I was unable to generate a summary.' };
    }
}

const analyzeFileFlow = ai.defineFlow(
  {
    name: 'analyzeFileFlow',
    inputSchema: z.array(z.any()), // Expects message history
    outputSchema: z.string(),
  },
  async (messages) => {
    const imageRegex = /!\[.*?\]\((data:image\/[a-zA-Z]+;base64,[^)]+)\)/g;
    
    const latestMessage = messages[messages.length - 1];
    
    const promptParts: MessageData[] = [];
    const images: string[] = [];
    
    // Use a function to avoid ReferenceError with block-scoped variable
    const replaceCallback = (_: any, imageUrl: string): string => {
        images.push(imageUrl);
        return '';
    };

    const textContent = latestMessage.content.replace(imageRegex, replaceCallback).trim();

    images.forEach(url => {
      promptParts.push({ media: { url } });
    });

    if (textContent) {
        promptParts.push({ text: textContent });
    } else if (images.length > 0) {
        promptParts.push({ text: "Describe this image." });
    }

    const llmResponse = await ai.generate({
      prompt: promptParts,
      model: 'googleai/gemini-pro-vision',
    });
    return llmResponse.text;
  }
);

export async function analyzeFile(messages: Message[]) {
  try {
    const result = await analyzeFileFlow(messages);
    return { content: result };
  } catch (error) {
    console.error('Error analyzing file:', error);
    return { error: 'Sorry, I was unable to analyze the file.' };
  }
}
