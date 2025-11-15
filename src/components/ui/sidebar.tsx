'use client';

import { useChat } from '@/contexts/chat-context';
import { cn } from '@/lib/utils';
import { FilePenLine, MessageSquare } from 'lucide-react';
import { Button } from './button';
import { Logo } from '../icons';
import { ScrollArea } from './scroll-area';

export function Sidebar() {
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    startNewConversation,
  } = useChat();

  return (
    <div className="flex h-full w-full flex-col p-4 gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Logo className="h-7 w-7" />
          <h1 className="text-lg font-semibold tracking-tighter">Hyper AI</h1>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="rounded-full flex-shrink-0"
          onClick={startNewConversation}
        >
          <FilePenLine className="h-5 w-5" />
        </Button>
      </div>

      <ScrollArea className="flex-1 -mx-4">
        <div className="flex flex-col gap-1 px-4">
        {conversations.map((convo) => (
          <Button
            key={convo.id}
            variant={convo.id === activeConversationId ? 'secondary' : 'ghost'}
            className="justify-start gap-3 rounded-full"
            onClick={() => setActiveConversationId(convo.id)}
          >
            <MessageSquare className="h-5 w-5" />
            <span className="truncate flex-1 text-left">{convo.title}</span>
          </Button>
        ))}
        </div>
      </ScrollArea>
    </div>
  );
}
