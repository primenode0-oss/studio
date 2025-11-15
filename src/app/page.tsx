'use client';

import { ChatLayout } from '@/components/chat-layout';
import { ChatProvider } from '@/contexts/chat-context';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Logo } from '@/components/icons';

export default function HomePage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background gap-4">
        <Logo className="h-12 w-12 animate-pulse" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }
  
  return (
    <ChatProvider>
      <ChatLayout />
    </ChatProvider>
  );
}
