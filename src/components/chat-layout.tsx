'use client';

import { getAIResponse } from '@/app/actions';
import { useChat } from '@/contexts/chat-context';
import type { Message } from '@/lib/types';
import { Menu, RefreshCw } from 'lucide-react';
import React, { useState, useEffect, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ChatInput } from './chat-input';
import { ChatMessages } from './chat-messages';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from './icons';
import { Sidebar } from './ui/sidebar';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';

export function ChatLayout() {
  const [isLoading, setIsLoading] = useState(false);
  const { 
    persona, 
    temperature, 
    topP, 
    activeConversationId,
    conversations,
    addMessage,
    startNewConversation,
  } = useChat();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const messages = useMemo(() => {
    if (!activeConversationId) return [];
    const activeConvo = conversations.find(c => c.id === activeConversationId);
    return activeConvo ? activeConvo.messages : [];
  }, [conversations, activeConversationId]);
  
  const handleSendMessage = async (content: string) => {
    if (isLoading) return;

    const newUserMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content,
    };
    
    addMessage(newUserMessage);
    setIsLoading(true);

    const currentMessages = [...messages, newUserMessage];

    const response = await getAIResponse(
      currentMessages,
      persona.name,
      temperature,
      topP
    );

    setIsLoading(false);

    if (response.error) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: response.error,
      });
      // Logic to remove the user's message if AI fails can be added here
    } else {
      const newAssistantMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: response.content || '',
      };
      addMessage(newAssistantMessage);
    }
  };

  const SidebarContent = () => (
    <div className="h-full bg-background md:bg-card">
      <Sidebar />
    </div>
  );

  return (
    <div className="flex h-screen w-full">
      {!isMobile && (
        <aside className="hidden md:flex md:w-80 md:flex-col md:border-r">
          <SidebarContent />
        </aside>
      )}
      <div className="flex flex-1 flex-col items-center">
        <header className="flex h-16 w-full max-w-4xl items-center justify-between p-4">
          {isMobile ? (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-80">
                <SheetTitle className="hidden">Sidebar</SheetTitle>
                <SidebarContent />
              </SheetContent>
            </Sheet>
          ) : (
            <div />
          )}

          <h1 className="text-lg font-semibold">{persona.name}</h1>
          <Button variant="ghost" size="icon" onClick={startNewConversation}>
            <RefreshCw className="h-5 w-5" />
          </Button>
        </header>
        <main className="flex flex-1 w-full max-w-4xl flex-col items-center overflow-hidden">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center">
              <Logo className="size-24 text-foreground/10" />
            </div>
          ) : (
            <ChatMessages messages={messages} isLoading={isLoading} />
          )}
        </main>
        <footer className="w-full max-w-4xl p-4">
          {messages.length === 0 && (
            <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card
                className="cursor-pointer bg-card hover:bg-card/80"
                onClick={() =>
                  handleSendMessage('Create an illustration for a bakery')
                }
              >
                <CardContent className="p-4">
                  <CardTitle className="text-sm font-medium">
                    Create an illustration
                  </CardTitle>
                  <CardDescription className="text-sm">
                    for a bakery
                  </CardDescription>
                </CardContent>
              </Card>
              <Card
                className="cursor-pointer bg-card hover:bg-card/80"
                onClick={() =>
                  handleSendMessage('Make a recommendation based on my data')
                }
              >
                <CardContent className="p-4">
                  <CardTitle className="text-sm font-medium">
                    Make a recommendation
                  </CardTitle>
                  <CardDescription className="text-sm">
                    based on my data
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          )}
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </footer>
      </div>
    </div>
  );
}
