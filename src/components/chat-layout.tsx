
'use client';

import { getAIResponse, analyzeFile } from '@/app/actions';
import { useChat } from '@/contexts/chat-context';
import type { Message } from '@/lib/types';
import { Menu, RefreshCw } from 'lucide-react';
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
  const currentConversationId = useRef(activeConversationId);
  currentConversationId.current = activeConversationId;

  useEffect(() => {
    if (fileForAnalysis) {
      handleSendMessage(`Analyze the attached file and ${fileForAnalysis.prompt || 'summarize it'}.`);
      setFileForAnalysis(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileForAnalysis]);

  const messages = useMemo(() => {
    if (!activeConversationId) return [];
    const activeConvo = conversations.find(c => c.id === activeConversationId);
    return activeConvo ? activeConvo.messages : [];
  }, [conversations, activeConversationId]);
  
  const handleSendMessage = async (content: string) => {
    if (isAiTyping) return;
  
    const conversationIdBeforeSending = currentConversationId.current;
  
    const newUserMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content,
    };
    
    addMessage(newUserMessage, conversationIdBeforeSending || undefined);
    setIsAiTyping(true);
  
    // We need to wait for state to update to get the new conversation ID
    // A short timeout is a pragmatic way to do this.
    setTimeout(async () => {
      const activeConvo = getActiveConversation();
      const currentMessages = activeConvo ? activeConvo.messages : [newUserMessage];
      const conversationIdForAIReply = activeConvo?.id;
  
      let response;
      try {
        if (chatMode === 'file' && fileForAnalysis) {
          response = await analyzeFile(fileForAnalysis.dataUri, content);
        } else {
          response = await getAIResponse(
            currentMessages,
            persona.name,
            temperature,
            topP,
            chatMode
          );
        }
  
        if (response.error) {
          toast({
            variant: 'destructive',
            title: 'An error occurred',
            description: response.error,
          });
          setIsAiTyping(false);
        } else {
          const newAssistantMessage: Message = {
            id: uuidv4(),
            role: 'assistant',
            content: response.content || '',
          };
          addMessage(newAssistantMessage, conversationIdForAIReply);
        }
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'An error occurred',
          description: 'Something went wrong while getting the response.',
        });
        setIsAiTyping(false);
      }
      
      setChatMode('chat');
    }, 100);
  };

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
