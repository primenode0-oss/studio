'use client';

import { useChat } from '@/contexts/chat-context';
import { cn } from '@/lib/utils';
import { FilePenLine, LogOut, MessageSquare, Settings, Shield, User as UserIcon } from 'lucide-react';
import { Button } from './button';
import { Logo } from '../icons';
import { ScrollArea } from './scroll-area';
import { useAuth, useUser } from '@/firebase';
import Link from 'next/link';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './dropdown-menu';
import { Avatar, AvatarFallback } from './avatar';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { SettingsDialog } from '../settings-dialog';

export function Sidebar() {
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    startNewConversation,
  } = useChat();
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const isAdmin = user?.email === 'primenode0@gmail.com';
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  const handleLogout = () => {
    auth.signOut();
    router.push('/login');
  }

  return (
    <>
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

        <div className="mt-auto -mx-4 border-t">
          {isAdmin && (
              <div className='px-4 pt-4'>
                  <Button
                      variant={'ghost'}
                      className="justify-start gap-3 rounded-full w-full"
                      asChild
                  >
                      <Link href="/admin">
                          <Shield className="h-5 w-5" />
                          <span className="truncate flex-1 text-left">Admin Dashboard</span>
                      </Link>
                  </Button>
              </div>
          )}
          <div className="p-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-3 rounded-full">
                  <Avatar className="h-8 w-8">
                      <AvatarFallback>{user?.email?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start text-left">
                    <p className="text-sm font-medium truncate">{user?.displayName || user?.email}</p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 mb-2" side="top" align="start">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsSettingsOpen(true)}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <SettingsDialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </>
  );
}
