'use client';

import { getAIResponse, getSummary } from '@/app/actions';
import { useChat } from '@/contexts/chat-context';
import type { Message } from '@/lib/types';
import { Bot, Loader, User } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ChatInput } from './chat-input';
import { ChatMessages } from './chat-messages';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { SidebarTrigger } from './ui/sidebar';

const initialMessages: Message[] = [
    {
      id: uuidv4(),
      role: 'assistant',
      content: "Hello! I'm Hyper AI. How can I assist you today?",
    },
];

export function ChatLayout() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const { persona, temperature, topP } = useChat();
  const { toast } = useToast();

  const handleSendMessage = async (content: string) => {
    if (isLoading) return;

    const newUserMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content,
    };
    const newMessages = [...messages, newUserMessage];
    setMessages(newMessages);
    setIsLoading(true);

    const response = await getAIResponse(newMessages, persona.name, temperature, topP);

    setIsLoading(false);

    if (response.error) {
       toast({
        variant: "destructive",
        title: "An error occurred",
        description: response.error,
      });
      setMessages(messages); // Revert to previous state
    } else {
        const newAssistantMessage: Message = {
            id: uuidv4(),
            role: 'assistant',
            content: response.content || '',
          };
          setMessages((prev) => [...prev, newAssistantMessage]);
    }
  };

  const handleSummarize = async () => {
    toast({ title: 'Generating summary...' });
    const res = await getSummary(messages);
    if(res.error) {
        toast({ variant: "destructive", title: 'Error', description: res.error });
    } else {
        toast({ title: 'Conversation Summary', description: res.summary });
    }
  }

  return (
    <div className="flex h-screen w-full flex-col">
       <header className="flex h-14 items-center gap-4 border-b bg-background/95 px-4 lg:px-6">
        <SidebarTrigger className="md:hidden" />
        <div className="flex-1">
          <h1 className="text-lg font-semibold md:text-xl">{persona.name}</h1>
          <p className="text-xs text-muted-foreground">{persona.description}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleSummarize}>Summarize</Button>
      </header>
      <main className="flex-1 overflow-hidden">
        <ChatMessages messages={messages} isLoading={isLoading} />
      </main>
      <footer className="border-t p-4">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>
    </div>
  );
}
