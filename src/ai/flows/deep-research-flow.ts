'use server';
/**
 * @fileOverview A flow for conducting deep research on a topic.
 *
 * - deepResearch - A function that handles the deep research process.
 * - DeepResearchInput - The input type for the deepResearch function.
 * - DeepResearchOutput - The return type for the deepResearch function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DeepResearchInputSchema = z.object({
  topic: z.string().describe('The topic to conduct deep research on.'),
});
export type DeepResearchInput = z.infer<typeof DeepResearchInputSchema>;

const DeepResearchOutputSchema = z.object({
  report: z.string().describe('A detailed report on the researched topic.'),
});
export type DeepResearchOutput = z.infer<typeof DeepResearchOutputSchema>;

export async function deepResearch(input: DeepResearchInput): Promise<DeepResearchOutput> {
  return deepResearchFlow(input);
}

const researchPrompt = ai.definePrompt({
  name: 'deepResearchPrompt',
  input: { schema: DeepResearchInputSchema },
  output: { schema: DeepResearchOutputSchema },
  prompt: `You are a research assistant. Your task is to generate a comprehensive and detailed report on the given topic. Use the googleSearch tool to gather information from multiple sources.

Topic: {{{topic}}}

Structure your report with an introduction, key findings, and a conclusion.
`,
});

const deepResearchFlow = ai.defineFlow(
  {
    name: 'deepResearchFlow',
    inputSchema: DeepResearchInputSchema,
    outputSchema: DeepResearchOutputSchema,
    tools: ['googleSearch'],
  },
  async (input) => {
    const { output } = await researchPrompt(input, {
      config: {
        temperature: 0.2, // Lower temperature for factual report
      },
    });
    return output!;
  }
);
