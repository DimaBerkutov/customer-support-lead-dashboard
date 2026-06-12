"use client";

import * as React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

import { Button } from '@/components/ui';

import { UI } from '@/constants/uiStrings';

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  React.useEffect(() => {
    console.error('[Dashboard] Unhandled error boundary:', error);
  }, [error]);

  return (
    <div className="h-full flex flex-col items-center justify-center bg-surface px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-5">
        <AlertTriangle className="w-8 h-8 text-rose-400" />
      </div>
      <h2 className="text-lg font-semibold text-white/90 mb-1">{UI.errors.boundaryTitle}</h2>
      <p className="text-sm text-white/40 max-w-md mb-6">{UI.errors.boundaryHint}</p>
      <Button onClick={reset}>
        <RotateCw className="w-4 h-4 mr-2" />
        {UI.errors.retry}
      </Button>
    </div>
  );
}
