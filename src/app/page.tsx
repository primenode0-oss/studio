import { AppSidebar } from '@/components/app-sidebar';
import { ChatLayout } from '@/components/chat-layout';
import { ChatProvider } from '@/contexts/chat-context';
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar';

export default function HomePage() {
  return (
    <ChatProvider>
      <SidebarProvider>
        <Sidebar>
          <AppSidebar />
        </Sidebar>
        <SidebarInset>
          <ChatLayout />
        </SidebarInset>
      </SidebarProvider>
    </ChatProvider>
  );
}
