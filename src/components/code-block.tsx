'use client';

import { Check, Clipboard } from 'lucide-react';
import React from 'react';
import { Button } from './ui/button';

interface CodeBlockProps {
  language: string;
  code: string;
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  const [hasCopied, setHasCopied] = React.useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(code);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  return (
    <div className="my-2 rounded-md bg-secondary text-secondary-foreground relative font-code">
      <div className="flex items-center justify-between px-4 py-1 border-b">
        <span className="text-xs font-semibold">{language}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onCopy}>
          {hasCopied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Clipboard className="h-4 w-4" />
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 text-xs">
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
}
