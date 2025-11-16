'use client';

import {
  Archive,
  Bell,
  ChevronRight,
  Database,
  Mail,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { useUser } from '@/firebase';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { user } = useUser();

  const settingsItems = [
    {
      title: 'Personalization',
      icon: UserIcon,
      group: 'personalization',
    },
    {
      title: 'Notifications',
      icon: Bell,
      group: 'personalization',
    },
    {
      title: 'Data controls',
      icon: Database,
      group: 'data',
    },
    {
      title: 'Archived chats',
      icon: Archive,
      group: 'data',
    },
    {
      title: 'Security',
      icon: Shield,
      group: 'data',
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full p-0">
        <DialogHeader className="flex flex-row items-center justify-between p-4 border-b">
          <DialogTitle className="text-lg font-semibold">Settings</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <X className="h-5 w-5" />
            </Button>
          </DialogClose>
        </DialogHeader>

        <div className="p-6 space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-2">
              Account
            </h3>
            <div className="flex items-center gap-3 rounded-lg bg-card p-3 border">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm flex-1">{user?.email}</span>
            </div>
          </div>

          <div>
            <div className="rounded-lg border bg-card">
              {settingsItems
                .filter((item) => item.group === 'personalization')
                .map((item, index) => (
                  <button
                    key={item.title}
                    className={`flex w-full items-center gap-3 p-3 text-sm text-left ${index === 0 ? '' : 'border-t'}`}
                  >
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                    <span className="flex-1">{item.title}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                ))}
            </div>
          </div>

          <div>
            <div className="rounded-lg border bg-card">
              {settingsItems
                .filter((item) => item.group === 'data')
                .map((item, index) => (
                  <button
                    key={item.title}
                    className={`flex w-full items-center gap-3 p-3 text-sm text-left ${index === 0 ? '' : 'border-t'}`}
                  >
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                    <span className="flex-1">{item.title}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
