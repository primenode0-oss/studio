
'use client';

import { cn } from '@/lib/utils';
import { Button } from './button';
import { FilePenLine, Library, Search } from 'lucide-react';
import { Input } from './input';
import { Logo } from '../icons';

export function Sidebar() {
  return (
    <div className="flex h-full w-full flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search" className="pl-9 rounded-full bg-card" />
        </div>
        <Button size="icon" variant="ghost" className="rounded-full flex-shrink-0">
          <FilePenLine className="h-5 w-5" />
        </Button>
      </div>
      <nav className="flex flex-col gap-2">
        <Button
          variant="secondary"
          className="justify-start gap-3 rounded-full"
        >
          <Logo className="h-5 w-5" />
          <span>Hyper AI</span>
        </Button>
        <Button variant="ghost" className="justify-start gap-3 rounded-full">
          <Library className="h-5 w-5" />
          <span>Library</span>
        </Button>
      </nav>
    </div>
  );
}
