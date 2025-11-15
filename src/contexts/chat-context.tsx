'use client';

import type { Persona, Conversation, Message } from '@/lib/types';
import * as React from 'react';
import { v4 as uuidv4 } from 'uuid';

const availablePersonas: Persona[] = [
  {
    id: 'knowledgeable-ai',
    name: 'Knowledgeable AI',
    description: 'An AI with knowledge about everything.',
  },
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
];

interface ChatContextProps {
  personas: Persona[];
  persona: Persona;
  setPersona: (persona: Persona) => void;
  temperature: number;
  setTemperature: (temp: number) => void;
  topP: number;
  setTopP: (topP: number) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  addMessage: (message: Message) => void;
  startNewConversation: () => void;
}

const ChatContext = React.createContext<ChatContextProps | undefined>(
  undefined
);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [persona, setPersona] = React.useState<Persona>(availablePersonas[0]);
  const [temperature, setTemperature] = React.useState(0.7);
  const [topP, setTopP] = React.useState(0.9);
  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = React.useState<
    string | null
  >(null);

  const startNewConversation = () => {
    setActiveConversationId(null);
  };
  
  const addMessage = (message: Message) => {
    setConversations(prev => {
      // If there's no active conversation, create a new one
      if (!activeConversationId) {
        const newConversationId = uuidv4();
        const newConversation: Conversation = {
          id: newConversationId,
          title: message.content.substring(0, 30), // Use first part of message as title
          messages: [message]
        };
        setActiveConversationId(newConversationId);
        return [...prev, newConversation];
      }

      // Otherwise, add the message to the active conversation
      return prev.map(convo => {
        if (convo.id === activeConversationId) {
          return { ...convo, messages: [...convo.messages, message] };
        }
        return convo;
      });
    });
  }


  const value = {
    personas: availablePersonas,
    persona,
    setPersona,
    temperature,
    setTemperature,
    topP,
    setTopP,
    conversations,
    activeConversationId,
    setActiveConversationId,
    addMessage,
    startNewConversation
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
