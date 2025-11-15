'use server';

/**
 * @fileOverview A flow for creating custom AI personas.
 *
 * - createCustomPersona - A function that handles the persona creation process.
 * - CreateCustomPersonaInput - The input type for the createCustomPersona function.
 * - CreateCustomPersonaOutput - The return type for the createCustomPersona function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CreateCustomPersonaInputSchema = z.object({
  personaName: z.string().describe('The name of the custom persona.'),
  personaDescription: z.string().describe('A detailed description of the persona, including traits, behaviors, and response style.'),
  temperature: z.number().min(0).max(1).default(0.7).describe('The temperature setting for the persona, controlling randomness.'),
  topP: z.number().min(0).max(1).default(0.9).describe('The top-p setting for the persona, controlling diversity.'),
});
export type CreateCustomPersonaInput = z.infer<typeof CreateCustomPersonaInputSchema>;

const CreateCustomPersonaOutputSchema = z.object({
  personaId: z.string().describe('A unique identifier for the created persona.'),
  confirmationMessage: z.string().describe('A message confirming the successful creation of the persona.'),
});
export type CreateCustomPersonaOutput = z.infer<typeof CreateCustomPersonaOutputSchema>;

export async function createCustomPersona(input: CreateCustomPersonaInput): Promise<CreateCustomPersonaOutput> {
  return createCustomPersonaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createCustomPersonaPrompt',
  input: {schema: CreateCustomPersonaInputSchema},
  output: {schema: CreateCustomPersonaOutputSchema},
  prompt: `You are an AI persona creation assistant.  Create a new AI persona based on the following description:

Persona Name: {{{personaName}}}
Persona Description: {{{personaDescription}}}
Temperature: {{{temperature}}}
Top-P: {{{topP}}}

Generate a unique identifier for this persona and return a confirmation message to the user.

Output in JSON format:
`,
});

const createCustomPersonaFlow = ai.defineFlow(
  {
    name: 'createCustomPersonaFlow',
    inputSchema: CreateCustomPersonaInputSchema,
    outputSchema: CreateCustomPersonaOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // In a real application, you would likely save the persona to a database here.
    // For now, we'll just return a hardcoded persona ID.
    return {
      personaId: 'persona-' + Math.random().toString(36).substring(7),
      confirmationMessage: `Persona "${input.personaName}" created successfully.`,      
    };
  }
);
