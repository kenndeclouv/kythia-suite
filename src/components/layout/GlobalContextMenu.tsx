import React, { useEffect, useCallback } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "../ui/context-menu";
import { Moon, Sun, ArrowLeft, ArrowRight, RefreshCw, Command, Settings, Minimize2, Maximize2, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useNavigate } from "react-router-dom";
import { getCurrentWindow } from "@tauri-apps/api/window";

export function GlobalContextMenu({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleToggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const dispatchCmdK = useCallback(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true }));
  }, []);

  const handleMinimize = useCallback(() => getCurrentWindow().minimize(), []);
  const handleToggleMaximize = useCallback(() => getCurrentWindow().toggleMaximize(), []);
  const handleClose = useCallback(() => getCurrentWindow().close(), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle theme on Ctrl+T (or Cmd+T)
      if (e.key.toLowerCase() === 't' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleToggleTheme();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [theme]);

  return (
    <ContextMenu>
      <ContextMenuTrigger className="w-screen h-screen overflow-hidden block">
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-64 bg-popover/80 border-border backdrop-blur-sm">
        <ContextMenuItem onClick={() => navigate(-1)} className="cursor-pointer">
          <ArrowLeft className="mr-2 h-4 w-4" />
          <span>Back</span>
          <ContextMenuShortcut>Alt+Left</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => navigate(1)} className="cursor-pointer">
          <ArrowRight className="mr-2 h-4 w-4" />
          <span>Forward</span>
          <ContextMenuShortcut>Alt+Right</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => window.location.reload()} className="cursor-pointer">
          <RefreshCw className="mr-2 h-4 w-4" />
          <span>Reload Window</span>
          <ContextMenuShortcut>Ctrl+R</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuSeparator className="bg-border" />

        <ContextMenuItem onClick={handleToggleTheme} className="cursor-pointer">
          {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
          <span>Toggle Theme</span>
          <ContextMenuShortcut>Ctrl+T</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={dispatchCmdK} className="cursor-pointer">
          <Command className="mr-2 h-4 w-4" />
          <span>Command Palette</span>
          <ContextMenuShortcut>Ctrl+K</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => navigate('/settings')} className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </ContextMenuItem>

        <ContextMenuSeparator className="bg-border" />

        <ContextMenuItem onClick={handleMinimize} className="cursor-pointer">
          <Minimize2 className="mr-2 h-4 w-4" />
          <span>Minimize</span>
        </ContextMenuItem>
        <ContextMenuItem onClick={handleToggleMaximize} className="cursor-pointer">
          <Maximize2 className="mr-2 h-4 w-4" />
          <span>Toggle Maximize</span>
        </ContextMenuItem>
        <ContextMenuItem onClick={handleClose} className="cursor-pointer text-red-500 focus:text-red-500">
          <X className="mr-2 h-4 w-4" />
          <span>Close Window</span>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
