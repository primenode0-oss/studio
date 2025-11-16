
'use client';

import type { Message } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';
import { useEffect, useRef } from 'react';
import { ChatMessage } from './chat-message';

interface ChatMessagesProps {
  messages: Message[];
  isAiTyping: boolean;
  onStreamComplete: () => void;
}

export function ChatMessages({ messages, isAiTyping, onStreamComplete }: ChatMessagesProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages, isAiTyping]);

  return (
    <ScrollArea className="h-full w-full" ref={scrollAreaRef}>
      <div className="p-4 md:p-6" ref={viewportRef}>
        <div className="flex flex-col gap-6">
          {messages.map((message, index) => (
            <ChatMessage 
              key={message.id} 
              message={message} 
              isStreaming={isAiTyping && index === messages.length -1}
              onStreamComplete={onStreamComplete}
            />
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
