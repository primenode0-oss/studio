'use client';

import type { Persona } from '@/lib/types';
import * as React from 'react';

const availablePersonas: Persona[] = [
  {
    id: 'friendly-assistant',
    name: 'Friendly Assistant',
    description: 'A helpful and friendly assistant for general queries.',
  },
  {
    id: 'technical-expert',
    name: 'Technical Expert',
    description: 'An expert in technology, code, and software development.',
  },
  {
    id: 'creative-writer',
    name: 'Creative Writer',
    description: 'A creative partner for writing stories, poems, and scripts.',
  },
  {
    id: 'knowledgeable-ai',
    name: 'Knowledgeable AI',
    description: 'An AI with knowledge about everything.',
  },
];

interface ChatContextProps {
  personas: Persona[];
  persona: Persona;
  setPersona: (persona: Persona) => void;
  temperature: number;
  setTemperature: (temp: number) => void;
  topP: number;
  setTopP: (topP: number) => void;
}

const ChatContext = React.createContext<ChatContextProps | undefined>(
  undefined
);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [persona, setPersona] = React.useState<Persona>(availablePersonas[0]);
  const [temperature, setTemperature] = React.useState(0.7);
  const [topP, setTopP] = React.useState(0.9);

  const value = {
    personas: availablePersonas,
    persona,
    setPersona,
    temperature,
    setTemperature,
    topP,
    setTopP,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = React.useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
