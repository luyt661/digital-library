import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingOverlay({ message = "Processing..." }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="flex flex-col items-center p-6 bg-card rounded-xl shadow-xl border border-border">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-lg font-medium text-foreground">{message}</p>
      </div>
    </div>
  );
}
