'use client';

import {
  Archive,
  Bell,
  ChevronRight,
  ChevronsUpDown,
  Database,
  Globe,
  Mail,
  Moon,
  Rocket,
  Shield,
  SpellCheck,
  UserCog,
  Vibrate,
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
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SettingRowProps {
  icon: React.ElementType;
  title: string;
  control: React.ReactNode;
  isNav?: boolean;
}

const SettingRow: React.FC<SettingRowProps> = ({ icon: Icon, title, control, isNav }) => (
  <div className="flex items-center justify-between p-3">
    <div className="flex items-center gap-3">
      <Icon className="h-5 w-5 text-muted-foreground" />
      <span className="text-sm">{title}</span>
    </div>
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      {control}
      {isNav && <ChevronRight className="h-4 w-4" />}
    </div>
  </div>
);


export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { user } = useUser();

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

        <ScrollArea className="max-h-[70vh]">
            <div className="p-2 space-y-4">
            <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-1 px-3 pt-2">
                Account
                </h3>
                <div className="rounded-lg border bg-card text-card-foreground">
                    <SettingRow 
                        icon={Mail} 
                        title="Email" 
                        control={<span className="text-foreground">{user?.email}</span>}
                    />
                </div>
            </div>
            
            <div>
                <div className="rounded-lg border bg-card text-card-foreground">
                    <SettingRow 
                        icon={UserCog} 
                        title="Personalization" 
                        control={<></>}
                        isNav
                    />
                    <Separator />
                    <SettingRow 
                        icon={Bell} 
                        title="Notifications" 
                        control={<></>}
                        isNav
                    />
                </div>
            </div>

            <div>
                <div className="rounded-lg border bg-card text-card-foreground">
                    <SettingRow 
                        icon={Database} 
                        title="Data controls" 
                        control={<></>}
                        isNav
                    />
                    <Separator />
                    <SettingRow 
                        icon={Archive} 
                        title="Archived chats" 
                        control={<></>}
                        isNav
                    />
                    <Separator />
                    <SettingRow 
                        icon={Shield} 
                        title="Security" 
                        control={<></>}
                        isNav
                    />
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-1 px-3 pt-2">
                App
                </h3>
                <div className="rounded-lg border bg-card text-card-foreground">
                    <SettingRow 
                        icon={Globe} 
                        title="App language" 
                        control={<><span className="text-foreground">English</span><ChevronRight className="h-4 w-4" /></>}
                    />
                    <Separator />
                    <SettingRow 
                        icon={Moon} 
                        title="Appearance" 
                        control={<><span className="text-foreground">System</span><ChevronsUpDown className="h-4 w-4" /></>}
                    />
                    <Separator />
                    <SettingRow 
                        icon={Rocket} 
                        title="Accent color" 
                        control={<><div className="h-2 w-2 rounded-full bg-primary mr-1"></div><span className="text-foreground">Default</span></>}
                    />
                    <Separator />
                    <SettingRow 
                        icon={Vibrate} 
                        title="Haptic feedback" 
                        control={<Switch defaultChecked />}
                    />
                    <Separator />
                    <SettingRow 
                        icon={SpellCheck} 
                        title="Correct spelling automatically" 
                        control={<Switch defaultChecked />}
                    />
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-1 px-3">
                Speech
                </h3>
                <div className="rounded-lg border bg-card text-card-foreground mb-4">
                    <SettingRow 
                        icon={Globe} 
                        title="Main language"
                        control={<ChevronsUpDown className="h-4 w-4" />}
                    />
                </div>
            </div>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
