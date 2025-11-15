'use server';

import { generateResponseSuggestions } from '@/ai/flows/generate-response-suggestions';
import { summarizeChatHistory } from '@/ai/flows/summarize-chat-history';
import { generateChatResponse } from '@/ai/flows/generate-chat-response';
import type { Message } from '@/lib/types';

export async function getAIResponse(
  messages: Message[],
  persona: string,
  temperature: number,
  topP: number
) {
  const history = messages.slice(0, -1).map(m => `${m.role}: ${m.content}`);
  const latestMessage = messages[messages.length - 1];

  try {
    const response = await generateChatResponse({
      history: history,
      latestMessage: latestMessage.content,
      persona,
      temperature,
      topP
    });
    
    return { content: response.response };

  } catch (error) {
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
