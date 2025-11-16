'use client';

import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Bot, User } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { CodeBlock } from './code-block';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const parts = message.content.split(/(```[\s\S]*?```)/g).filter(Boolean);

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
            // Basic markdown for bold and lists
            let content: React.ReactNode = part;
            return <div key={index} dangerouslySetInnerHTML={{ __html: part.replace(/\n/g, '<br />') }} />;

          })}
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
