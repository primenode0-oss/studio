'use client';

import { useChat } from '@/contexts/chat-context';
import {
  Bot,
  Gauge,
  Plus,
  SlidersHorizontal,
  Thermometer,
} from 'lucide-react';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Slider } from './ui/slider';
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from './ui/sidebar';
import { Label } from './ui/label';
import { Logo } from './icons';

export function AppSidebar() {
  const {
    personas,
    persona,
    setPersona,
    temperature,
    setTemperature,
    topP,
    setTopP,
  } = useChat();

  const handleNewChat = () => {
    // In a real app, this would clear the chat or create a new one.
    window.location.reload();
  };

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo className="size-8 text-primary" />
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold tracking-tight">Hyper AI</h2>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <Button
              variant="outline"
              className="h-10 w-full justify-start"
              onClick={handleNewChat}
            >
              <Plus className="mr-2 h-4 w-4" />
              New Chat
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarSeparator />
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center">
            <SlidersHorizontal />
            <span>Settings</span>
          </SidebarGroupLabel>
          <div className="space-y-6 p-2">
            <div>
              <Label className="flex items-center gap-2 text-sm text-foreground/70">
                <Bot className="size-4" /> Persona
              </Label>
              <Select
                value={persona.id}
                onValueChange={(id) => {
                  const selected = personas.find((p) => p.id === id);
                  if (selected) setPersona(selected);
                }}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select a persona" />
                </SelectTrigger>
                <SelectContent>
                  {personas.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label
                htmlFor="temperature"
                className="flex items-center gap-2 text-sm text-foreground/70"
              >
                <Thermometer className="size-4" /> Temperature
              </Label>
              <div className="flex items-center gap-2">
                <Slider
                  id="temperature"
                  min={0}
                  max={1}
                  step={0.1}
                  value={[temperature]}
                  onValueChange={(v) => setTemperature(v[0])}
                  className="my-2"
                />
                <span className="text-sm font-mono">{temperature.toFixed(1)}</span>
              </div>
            </div>
            <div>
              <Label
                htmlFor="top-p"
                className="flex items-center gap-2 text-sm text-foreground/70"
              >
                <Gauge className="size-4" /> Top P
              </Label>
              <div className="flex items-center gap-2">
                <Slider
                  id="top-p"
                  min={0}
                  max={1}
                  step={0.1}
                  value={[topP]}
                  onValueChange={(v) => setTopP(v[0])}
                  className="my-2"
                />
                 <span className="text-sm font-mono">{topP.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
