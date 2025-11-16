'use client';

import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Bot, Check, Copy, User } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { CodeBlock } from './code-block';
import { useEffect, useState, useMemo } from 'react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

interface ChatMessageProps {
  message: Message;
  isStreaming: boolean;
  onStreamComplete?: () => void;
}

const BlinkingCursor = () => (
  <span className="animate-blink font-medium text-foreground">|</span>
);

export function ChatMessage({ message, isStreaming, onStreamComplete }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const { toast } = useToast();
  const [hasCopied, setHasCopied] = useState(false);

  // Regex to extract all markdown image syntaxes
  const imageRegex = /!\[.*?\]\((data:image\/[a-zA-Z]+;base64,[^)]+)\)/g;

  const { textContent, images } = useMemo(() => {
    const images: string[] = [];
    const textContent = message.content.replace(imageRegex, (match, imageUrl) => {
      images.push(imageUrl);
      return ''; // Remove image markdown from text
    }).trim();
    return { textContent, images };
  }, [message.content]);

  const [streamedContent, setStreamedContent] = useState(isStreaming ? '' : textContent);

  useEffect(() => {
    if (isStreaming && !isUser) {
      if (textContent.length === 0) {
        setStreamedContent('');
        if (onStreamComplete) onStreamComplete();
        return;
      }
      
      setStreamedContent('');
      let currentContent = '';
      const words = textContent.split(/(\s+)/); // Split by spaces and keep them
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
      }, 20); // Adjust typing speed here

      return () => clearInterval(interval);
    } else if (!isStreaming) {
      setStreamedContent(textContent);
    }
  }, [textContent, isStreaming, onStreamComplete, isUser]);

  const onCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textContent);
      setHasCopied(true);
      toast({ title: 'Copied to clipboard!' });
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  const contentToDisplay = isStreaming && !isUser ? streamedContent : textContent;

  const renderTextContent = () => {
    const parts = contentToDisplay.split(/(```[\s\S]*?```)/g).filter(Boolean);
    return (
        <>
            {parts.map((part, index) => {
                if (part.startsWith('```') && part.endsWith('```')) {
                const language = part.match(/```(\w*)\n/)?.[1] || 'plaintext';
                const code = part.replace(/```\w*\n|```/g, '');
                return <CodeBlock key={index} language={language} code={code} />;
                }
                return <span key={index} dangerouslySetInnerHTML={{ __html: part.replace(/\n/g, '<br />') }} />;
            })}
            {isStreaming && !isUser && <BlinkingCursor />}
        </>
    );
  }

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
            ? 'bg-primary text-primary-foreground'
            : 'bg-card text-card-foreground'
        )}
      >
        <div className="prose prose-sm prose-invert max-w-none break-words space-y-4">
            {images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {images.map((src, index) => (
                    <Image 
                        key={index}
                        src={src} 
                        alt={`uploaded content ${index}`}
                        width={isUser ? 100 : 200}
                        height={isUser ? 100 : 200}
                        className="rounded-lg object-cover"
                    />
                ))}
              </div>
            )}
            {contentToDisplay && renderTextContent()}
            {!contentToDisplay && isStreaming && <BlinkingCursor />}
        </div>
      </div>
      
      {!isStreaming && textContent && (
        <Button
          onClick={onCopy}
          size="icon"
          variant="ghost"
          className={cn(
            "h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity",
            isUser && 'order-first'
          )}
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