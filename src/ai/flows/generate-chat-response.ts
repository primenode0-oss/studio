'use server';

/**
 * @fileOverview A flow for generating a chat response.
 *
 * - generateChatResponse - A function that generates a response based on conversation history.
 * - GenerateChatResponseInput - The input type for the generateChatResponse function.
 * - GenerateChatResponseOutput - The return type for the generateChatResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChatResponseInputSchema = z.object({
  history: z.array(z.string()).describe('The history of the conversation.'),
  latestMessage: z.string().describe('The latest user input in the conversation.'),
  persona: z.string().describe('The AI persona to use for the response.'),
  temperature: z.number().min(0).max(1).describe('The temperature for the model.'),
  topP: z.number().min(0).max(1).describe('The topP for the model.'),
  webSearch: z.boolean().optional().describe('Whether to perform a web search.'),
});
export type GenerateChatResponseInput = z.infer<typeof GenerateChatResponseInputSchema>;

const GenerateChatResponseOutputSchema = z.object({
  response: z.string().describe('The generated response from the AI.'),
});
export type GenerateChatResponseOutput = z.infer<typeof GenerateChatResponseOutputSchema>;

export async function generateChatResponse(input: GenerateChatResponseInput): Promise<GenerateChatResponseOutput> {
  return generateChatResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChatResponsePrompt',
  input: {schema: GenerateChatResponseInputSchema},
  output: {schema: GenerateChatResponseOutputSchema},
  prompt: `You are an AI assistant. Your persona is: {{{persona}}}.
  
  Here is the conversation history:
  {{#each history}}
  {{{this}}}
  {{/each}}
  
  Here is the latest message from the user:
  user: {{{latestMessage}}}

  {{#if webSearch}}
  If the user is asking a question that requires real-time information, use the googleSearch tool.
  {{/if}}
  
  Generate a response as the assistant.`,
});

const generateChatResponseFlow = ai.defineFlow(
  {
    name: 'generateChatResponseFlow',
    inputSchema: GenerateChatResponseInputSchema,
    outputSchema: GenerateChatResponseOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input, {
        config: {
            temperature: input.temperature,
            topP: input.topP,
        },
        tools: input.webSearch ? ['googleSearch'] : [],
    });
    return output!;
  }
);
