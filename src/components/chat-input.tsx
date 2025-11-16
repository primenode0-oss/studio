'use client';

import {
  Book,
  File,
  FlaskConical,
  Globe,
  Image,
  Lightbulb,
  Mic,
  Plus,
  Send,
  Square,
} from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useChat } from '@/contexts/chat-context';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSendMessage: (content: string, mode?: string) => void;
  isLoading: boolean;
}

const menuItems = [
  {
    icon: Lightbulb,
    title: 'Thinking',
    description: 'Think longer for better answers',
    mode: 'thinking',
  },
  {
    icon: FlaskConical,
    title: 'Deep research',
    description: 'Get a detailed report',
    mode: 'deep-research',
  },
  {
    icon: Globe,
    title: 'Web search',
    description: 'Find real-time news and info',
    mode: 'web-search',
  },
  {
    icon: Book,
    title: 'Study and learn',
    description: 'Learn a new concept',
    mode: 'study',
  },
  { icon: Image, title: 'Image generation', description: 'Create an image from a prompt', mode: 'image-generation' },
  { icon: File, title: 'Add files', description: 'Analyze or summarize', mode: 'file' },
];

export function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const [content, setContent] = useState('');
  const { setChatMode, setTemperature, handleFileSelect } = useChat();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null); // Using any to avoid TS lib errors for SpeechRecognition
  const { toast } = useToast();

  useEffect(() => {
    // Check for SpeechRecognition API on the client
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setContent(finalTranscript + interimTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'aborted') {
          return;
        }
        toast({
          variant: 'destructive',
          title: 'Speech Recognition Error',
          description: event.error === 'not-allowed' ? 'Microphone access was denied.' : 'An error occurred during speech recognition.',
        });
        setIsRecording(false);
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      }

      recognitionRef.current = recognition;
    }

    return () => {
      recognitionRef.current?.stop();
    };
  }, [toast]);

  const handleMicClick = () => {
    if (!recognitionRef.current) {
      toast({
        variant: 'destructive',
        title: 'Not Supported',
        description: 'Speech recognition is not supported in your browser.',
      });
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (error) {
        console.error("Mic start error", error);
        toast({
          variant: 'destructive',
          title: 'Could not start recording',
          description: 'Please ensure microphone permissions are granted.',
        });
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim() && !isLoading) {
      if (isRecording) {
        recognitionRef.current?.stop();
        setIsRecording(false);
      }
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

  const handleMenuItemClick = (mode: string) => {
    if (mode === 'thinking') {
      setTemperature(1.0); // Increase temperature for "longer thinking"
      setChatMode('thinking');
    } else if (mode === 'file') {
      fileInputRef.current?.click();
    } else {
      setChatMode(mode);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex w-full items-center gap-2 rounded-full bg-card p-2 shadow-sm"
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon" variant="ghost" className="h-8 w-8">
            <Plus className="h-5 w-5" />
            <span className="sr-only">More options</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-80 mb-2">
          {menuItems.map((item) => (
            <DropdownMenuItem
              key={item.title}
              className="gap-3 py-2"
              onSelect={() => handleMenuItemClick(item.mode)}
            >
              <item.icon className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium leading-none">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        accept=".txt,.pdf,.md"
      />

      <Input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything..."
        className="flex-1 border-0 bg-transparent px-2 text-base focus-visible:ring-0 focus-visible:ring-offset-0"
        disabled={isLoading}
      />
      <div className="flex items-center gap-1">
        <Button 
          type="button" 
          size="icon" 
          variant="ghost" 
          className="h-8 w-8" 
          onClick={handleMicClick}
          disabled={isLoading}
        >
          {isRecording ? (
             <Square className="h-5 w-5 text-red-500 fill-red-500" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
          <span className="sr-only">{isRecording ? 'Stop Recording' : 'Use Microphone'}</span>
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
