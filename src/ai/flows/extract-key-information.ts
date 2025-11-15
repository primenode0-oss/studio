'use server';

/**
 * @fileOverview Extracts key information and action items from a conversation.
 *
 * - extractKeyInformation - A function that extracts key information from a conversation.
 * - ExtractKeyInformationInput - The input type for the extractKeyInformation function.
 * - ExtractKeyInformationOutput - The return type for the extractKeyInformation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractKeyInformationInputSchema = z.object({
  conversationText: z
    .string()
    .describe('The complete text of the conversation to extract key information from.'),
});
export type ExtractKeyInformationInput = z.infer<typeof ExtractKeyInformationInputSchema>;

const ExtractKeyInformationOutputSchema = z.object({
  keyInformation: z
    .string()
    .describe('A summary of the key information and action items extracted from the conversation.'),
});
export type ExtractKeyInformationOutput = z.infer<typeof ExtractKeyInformationOutputSchema>;

export async function extractKeyInformation(
  input: ExtractKeyInformationInput
): Promise<ExtractKeyInformationOutput> {
  return extractKeyInformationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractKeyInformationPrompt',
  input: {schema: ExtractKeyInformationInputSchema},
  output: {schema: ExtractKeyInformationOutputSchema},
  prompt: `You are an AI assistant tasked with extracting key information and action items from a conversation.

  Analyze the following conversation and provide a concise summary of the key information discussed, including any action items, decisions made, or important tasks identified.

  Conversation:
  {{conversationText}}

  Summary: `,
});

const extractKeyInformationFlow = ai.defineFlow(
  {
    name: 'extractKeyInformationFlow',
    inputSchema: ExtractKeyInformationInputSchema,
    outputSchema: ExtractKeyInformationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
