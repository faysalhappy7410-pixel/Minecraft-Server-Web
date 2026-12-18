import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-amber-950/95 border border-amber-500/45 text-amber-200 text-xs font-medium shadow-xl"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span>You are offline. Viewing cached PRO PLAYERS content.</span>
    </div>
  );
};
