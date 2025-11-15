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
  const parts = message.content.split(/(```[\s\S]*?```)/g);

  return (
    <div
      className={cn(
        'flex items-start gap-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <Avatar className="h-8 w-8 border bg-primary text-primary-foreground">
          <AvatarFallback className="bg-transparent">
            <Bot className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={cn(
          'max-w-[80%] rounded-lg p-3 text-sm shadow-sm',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-card'
        )}
      >
        <div className="prose prose-sm prose-invert max-w-none break-words">
          {parts.map((part, index) => {
            if (part.startsWith('```') && part.endsWith('```')) {
              const language = part.match(/```(\w*)\n/)?.[1] || 'plaintext';
              const code = part.replace(/```\w*\n|```/g, '');
              return <CodeBlock key={index} language={language} code={code} />;
            }
            return <span key={index}>{part}</span>;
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
