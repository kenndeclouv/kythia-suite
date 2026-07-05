import { useEffect, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Minus, Square, X, Copy } from 'lucide-react';

export function WindowControls({ className = "", variant = "default" }: { className?: string; variant?: "default" | "pill" }) {
  const appWindow = getCurrentWindow();
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    appWindow.isMaximized().then(setIsMaximized);

    const unlisten = appWindow.onResized(() => {
      appWindow.isMaximized().then(setIsMaximized);
    });

    return () => {
      unlisten.then(f => f());
    };
  }, [appWindow]);

  const isPill = variant === "pill";
  const containerClass = isPill
    ? `flex items-center gap-0.5 border border-zinc-700/50 rounded-full mr-2 px-1.5 py-1 bg-zinc-800/20 pointer-events-auto shrink-0 ${className}`
    : `flex h-full pointer-events-auto shrink-0 ${className}`;

  const btnClass = isPill
    ? "w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-foreground/80 hover:text-foreground"
    : "inline-flex items-center justify-center w-12 h-full hover:bg-primary/40 transition-colors text-foreground/80 hover:text-foreground";

  const closeBtnClass = isPill
    ? "w-7 h-7 rounded-full hover:bg-red-500/80 hover:text-white flex items-center justify-center transition-colors text-foreground/80 hover:border-red-500/80"
    : "inline-flex items-center justify-center w-12 h-full hover:bg-red-500 hover:text-white transition-colors text-foreground/80";

  return (
    <div className={containerClass}>
      <button
        onClick={() => appWindow.minimize()}
        className={btnClass}
        tabIndex={-1}
      >
        <Minus className={isPill ? "w-[15px] h-[15px]" : "w-4 h-4"} />
      </button>
      <button
        onClick={() => appWindow.toggleMaximize()}
        className={btnClass}
        tabIndex={-1}
      >
        {isMaximized ? <Copy className={isPill ? "w-[14px] h-[14px] scale-90" : "w-3.5 h-3.5 scale-90"} /> : <Square className={isPill ? "w-[14px] h-[14px]" : "w-3.5 h-3.5"} />}
      </button>
      <button
        onClick={() => appWindow.close()}
        className={closeBtnClass}
        tabIndex={-1}
      >
        <X className={isPill ? "w-[15px] h-[15px]" : "w-4 h-4"} />
      </button>
    </div>
  );
}

export function TitleBar() {
  return (
    <div className="absolute top-0 left-0 right-0 h-8 flex z-[100] pointer-events-none">
      <div data-tauri-drag-region className="flex-1 h-full pointer-events-auto" />
      <WindowControls />
    </div>
  );
}
