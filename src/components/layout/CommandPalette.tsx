import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Search, CornerDownLeft, Home, Download, Terminal, Image, Database, Settings, RefreshCw, SlidersHorizontal, Server, Shield, ShoppingCart, Info, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PAGES = [
  { id: 'home', name: 'Home', path: '/', icon: Home, description: 'Return to Home' },
  { id: 'gallery', name: 'Gallery', path: '/gallery', icon: Image, description: 'View media' },
  { id: 'workspace', name: 'Kythia Workspace', path: '/workspace', icon: Server, description: 'Manage environments' },
  { id: 'data', name: 'Kythia Data', path: '/data', icon: Database, description: 'Database management' },
  { id: 'shell', name: 'Kythia Shell', path: '/shell', icon: Terminal, description: 'Terminal sessions' },
  { id: 'convert', name: 'Kythia Convert', path: '/convert', icon: RefreshCw, description: 'File converter' },
  { id: 'downloader', name: 'Kythia Downloader', path: '/downloader', icon: Download, description: 'Download manager' },
  { id: 'control', name: 'Kythia Control', path: '/control', icon: SlidersHorizontal, description: 'System control' },
  { id: 'api', name: 'Kythia API', path: '/api', icon: Shield, description: 'API routes and tokens' },
  { id: 'profile', name: 'Profile', path: '/profile', icon: User, description: 'User profile' },
  { id: 'shop', name: 'Shop', path: '/shop', icon: ShoppingCart, description: 'Asset store' },
  { id: 'settings', name: 'Settings', path: '/settings', icon: Settings, description: 'App preferences' },
  { id: 'about', name: 'About', path: '/about', icon: Info, description: 'System information' },
];

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [shouldRender, setShouldRender] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsAnimatingOut(false);
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    } else if (shouldRender) {
      setIsAnimatingOut(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsAnimatingOut(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Scroll active item into view
  useEffect(() => {
    if (isOpen) {
      const activeEl = document.getElementById(`command-item-${selectedIndex}`);
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex, isOpen]);

  const q = (query || "").toLowerCase();

  const items = useMemo(() => {
    return PAGES.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }, [q]);

  const handleSelect = useCallback((item: typeof PAGES[0]) => {
    navigate(item.path);
    onClose();
  }, [navigate, onClose]);

  if (!shouldRender) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : prev));
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
      e.preventDefault();
    } else if (e.key === "Enter") {
      if (items[selectedIndex]) handleSelect(items[selectedIndex]);
      e.preventDefault();
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] bg-black/50 backdrop-blur-sm p-4 font-sans duration-500 !ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
        isAnimatingOut ? 'animate-out fade-out' : 'animate-in fade-in'
      }`} 
      onClick={onClose}
    >
      <div
        className={`w-[650px] bg-popover rounded-xl shadow-2xl shadow-black/50 border border-border flex flex-col overflow-hidden duration-500 !ease-[cubic-bezier(0.2,0.8,0.2,1)] fill-mode-forwards ${
          isAnimatingOut ? 'animate-out fade-out zoom-out-95' : 'animate-in fade-in zoom-in-95'
        }`}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-4 border-b border-border bg-popover">
          <Search className="w-5 h-5 text-muted-foreground mr-3 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-0 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 p-0 m-0 w-full"
            placeholder="Search commands, pages, or settings..."
          />
          <div className="flex items-center gap-2 ml-4 shrink-0">
            <span className="text-[10px] font-mono bg-accent px-1.5 py-1 rounded text-muted-foreground border border-border">ESC</span>
            <span className="text-[10px] font-mono bg-accent px-1.5 py-1 rounded text-muted-foreground border border-border flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" />
            </span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto max-h-[450px] p-2 space-y-1 bg-popover custom-scrollbar pb-2">
          {items.length === 0 ? (
            <div className="py-14 text-center">
              <Search className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No results found for "{query}"</p>
            </div>
          ) : (
            items.map((item, i) => {
              const isSelected = i === selectedIndex;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  id={`command-item-${i}`}
                  onClick={() => handleSelect(item)}
                  onMouseMove={() => setSelectedIndex(i)}
                  className={`w-full text-left px-3 py-2.5 flex items-center justify-between rounded-lg outline-none transition-colors group ${isSelected ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-accent focus:bg-accent text-foreground'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-md shrink-0 ${isSelected ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-secondary text-muted-foreground'
                      }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{item.name}</span>
                      {item.description && (
                        <span className={`text-xs ${isSelected ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                          {item.description}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
