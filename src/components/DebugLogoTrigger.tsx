import { useState, useCallback, ReactNode } from 'react';
import { Shield, Crosshair } from 'lucide-react';
import { isDevToolsEnabled } from '@/lib/supabase';

interface DebugLogoTriggerProps {
  onTrigger: () => void;
  children?: ReactNode;
  className?: string;
}

export default function DebugLogoTrigger({ onTrigger, children, className = '' }: DebugLogoTriggerProps) {
  const [tapCount, setTapCount] = useState(0);
  const [lastTap, setLastTap] = useState(0);

  const handleTap = useCallback(() => {
    // Only trigger debug panel in dev mode
    if (!isDevToolsEnabled) return;
    
    const now = Date.now();
    if (now - lastTap > 2000) {
      // Reset if more than 2 seconds since last tap
      setTapCount(1);
    } else {
      const newCount = tapCount + 1;
      setTapCount(newCount);
      if (newCount >= 7) {
        onTrigger();
        setTapCount(0);
      }
    }
    setLastTap(now);
  }, [tapCount, lastTap, onTrigger]);

  // Always render the logo, but only enable tap functionality in dev mode
  return (
    <div
      onClick={handleTap}
      className={`flex items-center gap-3 ${isDevToolsEnabled ? 'cursor-pointer' : ''} select-none ${className}`}
    >
      {children || (
        <>
          <div className="relative">
            <Shield className="w-8 h-8 text-primary" />
            <Crosshair className="w-4 h-4 text-accent absolute -bottom-0.5 -right-0.5" />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-mono font-bold tracking-wider text-foreground">
              FORGED OPERATOR
            </h1>
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">
              TACTICAL FITNESS
            </p>
          </div>
        </>
      )}
    </div>
  );
}
