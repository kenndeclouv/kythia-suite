import { useEffect, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Minus, Square, X, Copy } from 'lucide-react';

export function TitleBar() {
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

  return (
    <div className="absolute top-0 left-0 right-0 h-8 flex z-[100]">
      <div data-tauri-drag-region className="flex-1 h-full" />
      <div className="flex h-full pointer-events-auto shrink-0">
        <button
          onClick={() => appWindow.minimize()}
          className="inline-flex items-center justify-center w-12 h-full hover:bg-foreground/10 transition-colors text-foreground/80 hover:text-foreground"
          tabIndex={-1}
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          onClick={() => appWindow.toggleMaximize()}
          className="inline-flex items-center justify-center w-12 h-full hover:bg-foreground/10 transition-colors text-foreground/80 hover:text-foreground"
          tabIndex={-1}
        >
          {isMaximized ? <Copy className="w-3.5 h-3.5 scale-90" /> : <Square className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={() => appWindow.close()}
          className="inline-flex items-center justify-center w-12 h-full hover:bg-red-500 hover:text-white transition-colors text-foreground/80"
          tabIndex={-1}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
