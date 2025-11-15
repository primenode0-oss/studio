'use client';

import { Mic, Plus, Send } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

export function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim() && !isLoading) {
      onSendMessage(content);
      setContent('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex w-full items-center gap-2 rounded-full bg-card p-2 shadow-sm"
    >
      <Button type="button" size="icon" variant="ghost" className="h-8 w-8">
        <Plus className="h-5 w-5" />
        <span className="sr-only">Add File</span>
      </Button>
      <Input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything..."
        className="flex-1 border-0 bg-transparent px-2 text-base focus-visible:ring-0 focus-visible:ring-offset-0"
        disabled={isLoading}
      />
      <div className="flex items-center gap-1">
        <Button type="button" size="icon" variant="ghost" className="h-8 w-8">
          <Mic className="h-5 w-5" />
          <span className="sr-only">Use Microphone</span>
        </Button>
        <Button
          type="submit"
          size="icon"
          className="h-8 w-8 bg-primary text-primary-foreground"
          disabled={isLoading || !content.trim()}
        >
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="sr-only">Send</span>
        </Button>
      </div>
    </form>
  );
}
