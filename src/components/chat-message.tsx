'use client';

import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Bot, User } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { CodeBlock } from './code-block';
import { useEffect, useState } from 'react';

interface ChatMessageProps {
  message: Message;
  isLoading: boolean;
}

const BlinkingCursor = () => (
  <span className="animate-blink font-medium text-foreground">|</span>
);

export function ChatMessage({ message, isLoading }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isStreaming = isLoading && !isUser;
  const [streamedContent, setStreamedContent] = useState(isStreaming ? '' : message.content);

  useEffect(() => {
    if (isStreaming) {
      setStreamedContent('');
      let currentContent = '';
      const words = message.content.split(' ');
      let wordIndex = 0;
      const interval = setInterval(() => {
        if (wordIndex < words.length) {
          currentContent += (wordIndex > 0 ? ' ' : '') + words[wordIndex];
          setStreamedContent(currentContent);
          wordIndex++;
        } else {
          clearInterval(interval);
        }
      }, 50); // Adjust typing speed here

      return () => clearInterval(interval);
    } else {
        setStreamedContent(message.content);
    }
  }, [message.content, isStreaming]);

  const contentToDisplay = isStreaming ? streamedContent : message.content;
  const parts = contentToDisplay.split(/(```[\s\S]*?```)/g).filter(Boolean);

  return (
    <div
      className={cn(
        'flex items-start gap-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <Avatar className="h-8 w-8 border bg-card text-foreground">
          <AvatarFallback className="bg-transparent">
            <Bot className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3 text-sm shadow-sm',
          isUser
            ? 'bg-secondary text-secondary-foreground'
            : 'bg-transparent'
        )}
      >
        <div className="prose prose-sm prose-invert max-w-none break-words">
          {parts.map((part, index) => {
            if (part.startsWith('```') && part.endsWith('```')) {
              const language = part.match(/```(\w*)\n/)?.[1] || 'plaintext';
              const code = part.replace(/```\w*\n|```/g, '');
              return <CodeBlock key={index} language={language} code={code} />;
            }
            return <span key={index} dangerouslySetInnerHTML={{ __html: part.replace(/\n/g, '<br />') }} />;
          })}
           {isStreaming && <BlinkingCursor />}
        </div>
      </div>

      {isUser && (
        <Avatar className="h-8 w-8 border">
          <AvatarFallback>
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
