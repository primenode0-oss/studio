'use client';

import type { Persona, Conversation, Message } from '@/lib/types';
import * as React from 'react';
import { v4 as uuidv4 } from 'uuid';

interface FileForAnalysis {
  dataUri: string;
  prompt?: string;
}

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
  addMessage: (message: Message, conversationId?: string) => string;
  startNewConversation: () => void;
  chatMode: string;
  setChatMode: (mode: string) => void;
  handleFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  fileForAnalysis: FileForAnalysis | null;
  setFileForAnalysis: (file: FileForAnalysis | null) => void;
  getActiveConversation: () => Conversation | undefined;
}

const ChatContext = React.createContext<ChatContextProps | undefined>(
  undefined
);

const availablePersonas: Persona[] = [
  {
    id: 'hyper-ai',
    name: 'HyperAI',
    description: 'The default HyperAI assistant.',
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

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [persona, setPersona] = React.useState<Persona>(availablePersonas[0]);
  const [temperature, setTemperature] = React.useState(0.7);
  const [topP, setTopP] = React.useState(0.9);
  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = React.useState<string | null>(null);
  const [chatMode, setChatMode] = React.useState('chat'); // 'chat', 'thinking', 'deep-research', 'web-search', 'study', 'file', 'image-generation'
  const [fileForAnalysis, setFileForAnalysis] = React.useState<FileForAnalysis | null>(null);
  
  // Refs to hold the latest state without causing re-renders in callbacks
  const conversationsRef = React.useRef(conversations);
  const activeConversationIdRef = React.useRef(activeConversationId);
  React.useEffect(() => {
    conversationsRef.current = conversations;
    activeConversationIdRef.current = activeConversationId;
  }, [conversations, activeConversationId]);

  const startNewConversation = () => {
    setActiveConversationId(null);
  };
  
  const addMessage = (message: Message, conversationId?: string): string => {
    let targetId = conversationId || activeConversationIdRef.current;
    
    if (!targetId) {
      targetId = uuidv4();
      const title = message.content.substring(0, 30);
      const newConversation: Conversation = {
        id: targetId,
        title: chatMode === 'file' ? 'File Analysis' : title,
        messages: [message]
      };
      setConversations(prev => [...prev, newConversation]);
      setActiveConversationId(targetId);
    } else {
      setConversations(prev => prev.map(convo => {
        if (convo.id === targetId) {
          return { ...convo, messages: [...convo.messages, message] };
        }
        return convo;
      }));
    }
    return targetId;
  }

  const getActiveConversation = () => {
    return conversationsRef.current.find(c => c.id === activeConversationIdRef.current);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        const prompt = window.prompt("What would you like to know about this file?", "Summarize this document.");
        if (prompt !== null) {
          setFileForAnalysis({ dataUri, prompt });
        }
      };
      reader.readAsDataURL(file);
    }
  };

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
    startNewConversation,
    chatMode,
    setChatMode,
    handleFileSelect,
    fileForAnalysis,
    setFileForAnalysis,
    getActiveConversation,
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
