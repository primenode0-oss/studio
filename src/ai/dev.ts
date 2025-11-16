'use server';

import { config } from 'dotenv';
config();

import 'genkitx-google-search';
import '@/ai/flows/summarize-chat-history.ts';
import '@/ai/flows/create-custom-persona.ts';
import '@/ai/flows/generate-response-suggestions.ts';
import '@/ai/flows/extract-key-information.ts';
import '@/ai/flows/generate-chat-response.ts';
import '@/ai/flows/deep-research-flow.ts';
import '@/ai/flows/generate-image-flow.ts';
