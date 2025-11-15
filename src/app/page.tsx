import { ChatLayout } from '@/components/chat-layout';
import { ChatProvider } from '@/contexts/chat-context';

export default function HomePage() {
  return (
    <ChatProvider>
      <ChatLayout />
    </ChatProvider>
  );
}
