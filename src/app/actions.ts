'use server';

import { generateResponseSuggestions } from '@/ai/flows/generate-response-suggestions';
import { summarizeChatHistory } from '@/ai/flows/summarize-chat-history';
import type { Message } from '@/lib/types';

export async function getAIResponse(
  messages: Message[],
  persona: string,
  temperature: number,
  topP: number
) {
  const history = messages.slice(0, -1).map(m => `${m.role}: ${m.content}`);
  const latestMessage = messages[messages.length - 1];

  // Simple logic to inject code block for demonstration
  if (latestMessage.content.toLowerCase().includes('code')) {
    const code = `
\`\`\`javascript
// Here is an example of a Javascript code block.
function greet(name) {
  return \`Hello, \${name}! You are using the \${persona} persona.\`;
}

console.log(greet('Developer'));
\`\`\`
    `;
    return {
      content: `Of course! As the ${persona}, here is a code snippet for you. The current temperature is ${temperature} and Top-P is ${topP}. ${code}`
    };
  }

  try {
    const response = await generateResponseSuggestions({
      conversationHistory: history,
      userInput: latestMessage.content,
    });
    
    // In a real scenario, you'd use a more sophisticated chat model.
    // For this demo, we'll use the first suggestion as the response.
    const suggestion = response.suggestions[0] || "I'm not sure how to respond to that.";

    return { content: suggestion };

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
