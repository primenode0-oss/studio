'use client';

import { Check, Clipboard, Copy } from 'lucide-react';
import React from 'react';
import { Button } from './ui/button';

interface CodeBlockProps {
  language: string;
  code: string;
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  const [hasCopied, setHasCopied] = React.useState(false);

  const onCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  return (
    <div className="my-4 rounded-md bg-zinc-950 text-secondary-foreground relative font-code text-xs">
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800">
        <span className="text-xs font-semibold">{language}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onCopy}>
          {hasCopied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span className="sr-only">Copy</span>
        </Button>
      </div>
      <pre className="overflow-x-auto p-4">
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
}
