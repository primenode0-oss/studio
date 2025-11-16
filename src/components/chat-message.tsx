
'use client';

import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Bot, Check, Copy, User } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { CodeBlock } from './code-block';
import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';

interface ChatMessageProps {
  message: Message;
  isLoading: boolean;
  onStreamComplete?: () => void;
}

const BlinkingCursor = () => (
  <span className="animate-blink font-medium text-foreground">|</span>
);

export function ChatMessage({ message, isLoading, onStreamComplete }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isStreaming = isLoading && !isUser;
  const [streamedContent, setStreamedContent] = useState(isStreaming ? '' : message.content);
  const { toast } = useToast();
  const [hasCopied, setHasCopied] = useState(false);

  useEffect(() => {
    if (isStreaming) {
      setStreamedContent('');
      let currentContent = '';
      const words = message.content.split(/(\s+)/); // Split by spaces and keep them
      let wordIndex = 0;
      const interval = setInterval(() => {
        if (wordIndex < words.length) {
          currentContent += words[wordIndex];
          setStreamedContent(currentContent);
          wordIndex++;
        } else {
          clearInterval(interval);
          if (onStreamComplete) {
            onStreamComplete();
          }
        }
      }, 50); // Adjust typing speed here

      return () => clearInterval(interval);
    } else {
        setStreamedContent(message.content);
    }
  }, [message.content, isStreaming, onStreamComplete]);

  const onCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(message.content);
      setHasCopied(true);
      toast({ title: 'Copied to clipboard!' });
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  const contentToDisplay = isStreaming ? streamedContent : message.content;
  const parts = contentToDisplay.split(/(```[\s\S]*?```)/g).filter(Boolean);

  return (
    <div
      className={cn(
        'group flex items-start gap-4',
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
      
      {!isLoading && !isUser && (
        <Button
          onClick={onCopy}
          size="icon"
          variant="ghost"
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {hasCopied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      )}
      
      {isUser && (
        <Button
          onClick={onCopy}
          size="icon"
          variant="ghost"
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity order-first"
        >
          {hasCopied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      )}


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
