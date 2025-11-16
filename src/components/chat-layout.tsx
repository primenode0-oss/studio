
'use client';

import { getAIResponse, analyzeFile } from '@/app/actions';
import { useChat } from '@/contexts/chat-context';
import type { Message } from '@/lib/types';
import { Menu, RefreshCw } from 'lucide-react';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
import { Badge } from './ui/badge';

export function ChatLayout() {
  const [isAiTyping, setIsAiTyping] = useState(false);
  const { 
    persona, 
    temperature, 
    topP, 
    chatMode,
    setChatMode,
    activeConversationId,
    conversations,
    addMessage,
    startNewConversation,
    setFileForAnalysis,
    fileForAnalysis,
    getActiveConversation
  } = useChat();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  const handleSendMessage = useCallback(async (content: string, mode?: string, imageUrls?: string[]) => {
    if (isAiTyping) return;
    
    let messageContent = content;
    if (imageUrls && imageUrls.length > 0) {
      const imageMarkdown = imageUrls.map(url => `![Uploaded Image](${url})`).join('\n');
      messageContent = `${imageMarkdown}\n${content}`;
    }

    const newUserMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: messageContent,
    };
    
    const conversationIdForAIReply = addMessage(newUserMessage);

    setIsAiTyping(true);
  
    let response;
    try {
      const activeConvo = getActiveConversation();
      // Ensure the newly added message is included for the AI call
      const currentMessages = activeConvo ? [...activeConvo.messages, newUserMessage] : [newUserMessage];

      const effectiveChatMode = (imageUrls && imageUrls.length > 0) || (fileForAnalysis) ? 'file' : chatMode;

      if (effectiveChatMode === 'file') {
        response = await analyzeFile(currentMessages);
      } else {
        response = await getAIResponse(
          currentMessages,
          persona.name,
          temperature,
          topP,
          effectiveChatMode
        );
      }

      if (response.error) {
        toast({
          variant: 'destructive',
          title: 'An error occurred',
          description: response.error,
        });
        addMessage({
          id: uuidv4(),
          role: 'assistant',
          content: `Sorry, I encountered an error. Please try again. \n\n**Error:** ${response.error}`
        }, conversationIdForAIReply);

      } else {
        const newAssistantMessage: Message = {
          id: uuidv4(),
          role: 'assistant',
          content: response.content || '',
        };
        addMessage(newAssistantMessage, conversationIdForAIReply);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Something went wrong while getting the response.',
      });
      addMessage({
          id: uuidv4(),
          role: 'assistant',
          content: `Sorry, a critical error occurred. Please try again. \n\n**Details:** ${error.message}`
        }, conversationIdForAIReply);
    } finally {
        setIsAiTyping(false);
        setChatMode('chat'); // Reset mode after every message
        if (fileForAnalysis) setFileForAnalysis(null); // Clear analyzed file
    }
  }, [isAiTyping, addMessage, getActiveConversation, chatMode, persona.name, temperature, topP, toast, setChatMode, fileForAnalysis, setFileForAnalysis]);

  useEffect(() => {
    if (fileForAnalysis) {
      handleSendMessage(`Analyze the attached file and ${fileForAnalysis.prompt || 'summarize it'}.`);
    }
  // This effect should ONLY run when fileForAnalysis changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileForAnalysis]);

  const messages = useMemo(() => {
    if (!activeConversationId) return [];
    const activeConvo = conversations.find(c => c.id === activeConversationId);
    return activeConvo ? activeConvo.messages : [];
  }, [conversations, activeConversationId]);

  const handleStreamComplete = useCallback(() => {
    setIsAiTyping(false);
  }, []);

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

          <div className='flex items-center gap-2'>
            <h1 className="text-lg font-semibold">{persona.name}</h1>
            {chatMode !== 'chat' && (
              <Badge variant="secondary" className="capitalize">
                {chatMode.replace('-', ' ')}
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={() => {
            startNewConversation();
            setChatMode('chat');
          }}>
            <RefreshCw className="h-5 w-5" />
          </Button>
        </header>
        <main className="flex flex-1 w-full max-w-4xl flex-col items-center overflow-hidden">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center">
              <Logo className="size-24 text-foreground/10" />
            </div>
          ) : (
            <ChatMessages messages={messages} isAiTyping={isAiTyping} onStreamComplete={handleStreamComplete} />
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
          <ChatInput onSendMessage={handleSendMessage} isLoading={isAiTyping} />
        </footer>
      </div>
    </div>
  );
}
