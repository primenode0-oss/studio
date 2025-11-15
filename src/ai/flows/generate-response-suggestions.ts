'use server';

/**
 * @fileOverview A flow for generating response suggestions based on the conversation context.
 *
 * - generateResponseSuggestions - A function that generates response suggestions.
 * - GenerateResponseSuggestionsInput - The input type for the generateResponseSuggestions function.
 * - GenerateResponseSuggestionsOutput - The return type for the generateResponseSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateResponseSuggestionsInputSchema = z.object({
  conversationHistory: z.array(z.string()).describe('The history of the conversation.'),
  userInput: z.string().describe('The latest user input in the conversation.'),
});
export type GenerateResponseSuggestionsInput = z.infer<typeof GenerateResponseSuggestionsInputSchema>;

const GenerateResponseSuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of suggested responses for the user.'),
});
export type GenerateResponseSuggestionsOutput = z.infer<typeof GenerateResponseSuggestionsOutputSchema>;

export async function generateResponseSuggestions(input: GenerateResponseSuggestionsInput): Promise<GenerateResponseSuggestionsOutput> {
  return generateResponseSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateResponseSuggestionsPrompt',
  input: {schema: GenerateResponseSuggestionsInputSchema},
  output: {schema: GenerateResponseSuggestionsOutputSchema},
  prompt: `You are an AI assistant that provides response suggestions based on the conversation history and the latest user input.

Conversation History:
{{#each conversationHistory}}
- {{{this}}}
{{/each}}

Latest User Input: {{{userInput}}}

Generate 3-5 suggested responses that are relevant and coherent to the conversation. The responses should be short and concise.

Format the output as a JSON object with a "suggestions" field containing an array of strings.`,
});

const generateResponseSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateResponseSuggestionsFlow',
    inputSchema: GenerateResponseSuggestionsInputSchema,
    outputSchema: GenerateResponseSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
