'use client';

import type { Message } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef } from 'react';
import { ChatMessage } from './chat-message';
import { Bot } from 'lucide-react';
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
          {messages.map((message, index) => (
            <ChatMessage 
              key={message.id} 
              message={message} 
              isLoading={isLoading && index === messages.length -1}
            />
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
