'use client';

import type { Message } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef } from 'react';
import { ChatMessage } from './chat-message';
import { Bot, Loader } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { cn } from '@/lib/utils';

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <ScrollArea className="h-full w-full" ref={scrollAreaRef}>
      <div className="p-4 md:p-6" ref={viewportRef}>
        <div className="flex flex-col gap-6">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {isLoading && (
            <div
              className={cn(
                'flex items-start gap-4'
              )}
            >
              <Avatar className="h-8 w-8 border bg-primary text-primary-foreground">
                <AvatarFallback className='bg-transparent'>
                  <Bot className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div className="flex items-center space-x-2">
                <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </ScrollArea>
  );
}
