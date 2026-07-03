import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import ReactMarkdown from "react-markdown";
import { Button } from "./ui/button";
import { useGamification } from "../hooks/useGamification";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Loader2, FileText, Bolt, FolderOpen, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Release {
  id: number;
  name: string;
  tag_name: string;
  published_at: string;
  assets: any[];
  body?: string;
}

export interface AppLauncherProps {
  appId: string;       // "kythia-workspace"
  repoOwner: string;   // "kenndeclouv"
  repoName: string;    // "kythia-workspace"
  appName: string;     // "Kythia Workspace"
  bgImage: string;     // "/1.png"
  comingSoon?: boolean; // If true, disables fetching and sets button to COMING SOON
}

// Compare two semver strings (with optional 'v' prefix). Returns positive if a > b.
function compareSemver(a: string, b: string): number {
  const parse = (v: string) => v.replace(/^v/, '').split('.').map(n => parseInt(n) || 0);
  const [aMaj, aMin, aPat] = parse(a);
  const [bMaj, bMin, bPat] = parse(b);
  return aMaj !== bMaj ? aMaj - bMaj : aMin !== bMin ? aMin - bMin : aPat - bPat;
}

// Merge installed version into releases list if it's not already there
function mergeInstalledVersion(releases: Release[], installedVersion: string | null): Release[] {
  if (!installedVersion) return releases;
  const alreadyExists = releases.some(r => r.tag_name === installedVersion);
  if (alreadyExists) return releases;

  const localRelease: Release = {
    id: -1,
    name: installedVersion,
    tag_name: installedVersion,
    published_at: new Date().toISOString(),
    assets: [],
    body: '(Locally installed — not yet released on GitHub)',
  };

  // Insert in correct semver order (descending)
  const result = [...releases];
  const insertIdx = result.findIndex(r => compareSemver(installedVersion, r.tag_name) > 0);
  if (insertIdx === -1) {
    result.push(localRelease);
  } else {
    result.splice(insertIdx, 0, localRelease);
  }
  return result;
}

export function AppLauncher({ appId, repoOwner, repoName, appName, bgImage, comingSoon }: AppLauncherProps) {
  const { playSoundEffect } = useGamification();
  const [releases, setReleases] = useState<Release[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [installedVersion, setInstalledVersion] = useState<string | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isComingSoon, setIsComingSoon] = useState(comingSoon || false);
  const [isOffline, setIsOffline] = useState(false); // No internet + no cache + not installed

  useEffect(() => {
    async function init() {
      if (isComingSoon) {
        setIsLoading(false);
        return;
      }

      // 1. Check installed version & running state
      let currentVersion: string | null = null;
      try {
        currentVersion = await invoke<string | null>("get_app_version", { appId, appName });
        setInstalledVersion(currentVersion);
        setIsRunning(await invoke<boolean>("is_app_running", { appId }));
      } catch (error) {
        console.error("Install check failed:", error);
        setInstalledVersion(null);
        setIsRunning(false);
      }

      const CACHE_KEY = `kythia_releases_${appId}`;
      const CACHE_EXPIRY = 6 * 60 * 60 * 1000; // 6 hours

      // Helper: merge & apply a release list to state
      const applyReleases = (rawReleases: Release[]) => {
        const merged = mergeInstalledVersion(rawReleases.slice(0, 7), currentVersion);
        setReleases(merged);
        setSelectedVersion(currentVersion ?? (merged[0]?.tag_name ?? ''));
      };

      // Helper: handle 404 (repo not public yet, may have local install)
      const handle404 = () => {
        if (currentVersion === null) {
          setIsComingSoon(true);
        } else {
          setIsComingSoon(false);
          applyReleases([]);
        }
      };

      // 2. Read cache — store data regardless of freshness so stale fallback works
      let cachedData: Release[] | null = null;
      let isCacheValid = false;
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const isFresh = Date.now() - parsed.timestamp < CACHE_EXPIRY;
          if (isFresh && parsed.is404) { handle404(); setIsLoading(false); return; }
          if (!parsed.is404) {
            cachedData = parsed.data; // keep even if stale — used as fetch-error fallback
            isCacheValid = isFresh;
          }
        }
      } catch { }

      // 3. Serve from fresh cache if available
      if (isCacheValid && cachedData) {
        applyReleases(cachedData);
        setIsLoading(false);
        return;
      }

      // 4. Fetch from GitHub
      try {
        const raw = await invoke<string>('fetch_github_releases', { repoOwner, repoName });
        const colonIdx = raw.indexOf(':');
        const status = parseInt(raw.slice(0, colonIdx));
        const body = raw.slice(colonIdx + 1);

        if (status === 404) {
          handle404();
          localStorage.setItem(CACHE_KEY, JSON.stringify({ data: [], is404: true, timestamp: Date.now() }));
        } else if (status >= 200 && status < 300) {
          const data: Release[] = JSON.parse(body);
          applyReleases(data);
          localStorage.setItem(CACHE_KEY, JSON.stringify({ data: data.slice(0, 7), is404: false, timestamp: Date.now() }));
        } else {
          throw new Error(`GitHub API error: ${status}`);
        }
      } catch (fetchError) {
        console.error("Error fetching releases:", fetchError);
        if (cachedData) {
          // Stale cache fallback (now actually reachable — was dead code before)
          applyReleases(cachedData);
          toast.info("Offline mode: Using cached versions", { duration: 5000 });
        } else if (currentVersion !== null) {
          // No cache, but app IS installed — show it so user can still PLAY
          applyReleases([]);
          setIsOffline(true);
        } else {
          // No cache, not installed, no internet
          setIsOffline(true);
        }
      }

      setIsLoading(false);
    }
    init();

    if (isComingSoon) return;

    // Polling for is_app_running and installed version (auto-refresh)
    let isPolling = false;
    const interval = setInterval(async () => {
      if (isComingSoon || isPolling) return;
      isPolling = true;
      try {
        const running = await invoke<boolean>("is_app_running", { appId });
        setIsRunning(running);

        const version = await invoke<string | null>("get_app_version", { appId, appName });
        setInstalledVersion(version);
      } catch (e) { }
      finally { isPolling = false; }
    }, 15000); // 15s interval — less pressure on the Rust thread pool
    return () => clearInterval(interval);
  }, [appId, appName, repoOwner, repoName, isComingSoon]);

  const handlePlay = async () => {
    if (isInstalling) return;

    if (installedVersion === selectedVersion || releases.length === 0) {
      try {
        playSoundEffect();
        await invoke("launch_app", { appId, appName });
      } catch (e) {
        toast.error(`Failed to launch ${appName}`);
      }
    } else {
      const release = releases.find(r => r.tag_name === selectedVersion);
      if (!release) return;

      const msiAsset = release.assets.find(a => a.name.endsWith('.msi'));
      if (!msiAsset) {
        toast.error("Windows installer (.msi) not found for this version.");
        return;
      }

      setIsInstalling(true);
      toast.info(`Downloading and installing version ${selectedVersion}...`, { duration: 10000 });
      try {
        await invoke("install_app", { appId, url: msiAsset.browser_download_url });
        toast.success("Installation successful!");
        setInstalledVersion(selectedVersion);
      } catch (e) {
        toast.error(`Installation failed: ${e}`);
      } finally {
        setIsInstalling(false);
      }
    }
  };

  const handleOpenFolder = async () => {
    try {
      await invoke("open_app_folder", { appId, appName });
    } catch (e) {
      toast.error("Failed to open install folder");
    }
  };

  const handleUninstall = async () => {
    toast.info("Opening Windows Uninstaller...", { duration: 5000 });
    try {
      await invoke("uninstall_app", { appName });
    } catch (e) {
      toast.error(`Uninstall failed: ${e}`);
    }
  };

  const effectivelyComingSoon = isComingSoon || (releases.length === 0 && installedVersion === null && !isLoading && !isOffline);

  // "UPDATE" only if selectedVersion is actually NEWER than what's installed
  const selectedIsNewer = installedVersion !== null && selectedVersion !== '' &&
    compareSemver(selectedVersion, installedVersion) > 0;

  let buttonText = "PLAY";
  if (effectivelyComingSoon) {
    buttonText = "COMING SOON";
  } else if (isOffline && installedVersion === null) {
    buttonText = "OFFLINE";
  } else if (isRunning) {
    buttonText = "PLAYING...";
  } else if (installedVersion === null && !isLoading) {
    buttonText = isInstalling ? "INSTALLING..." : "INSTALL";
  } else if (selectedIsNewer) {
    buttonText = isInstalling ? "UPDATING..." : "UPDATE";
  } else if (isLoading && installedVersion === null) {
    buttonText = "LOADING...";
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-hidden relative rounded-xl">
      {/* Background Image / Banner */}
      <div className="absolute inset-0 z-0 bg-background">
        <img
          src={bgImage}
          alt={`${appName} Background`}
          className="w-full h-full object-cover object-top opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-transparent to-black/80" />
      </div>

      {/* Main Content Area over Banner */}
      <div className="relative z-10 flex-1 flex flex-col h-full pt-16">
        <div className="flex-1" />

        {/* Offline Banner */}
        {isOffline && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-black/70 backdrop-blur-md border border-white/10 text-white/80 text-xs font-semibold px-4 py-2 rounded-full shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-yellow-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="1" y1="1" x2="23" y2="23" /><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" /><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" /><path d="M10.71 5.05A16 16 0 0 1 22.56 9" /><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></svg>
            {installedVersion !== null ? 'Offline — showing installed version only' : 'No internet connection — connect to install'}
          </div>
        )}

        {/* Bottom Actions Area */}
        <div className={`w-full p-4 md:p-6 lg:p-8 pb-6 lg:pb-12 flex flex-col md:flex-row items-center md:items-end justify-between gap-4 md:gap-6 relative z-20 transition-all duration-500 ease-out ${isLoading ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'}`}>

          {/* Left: Version Selector */}
          <div className="w-full md:w-auto md:flex-1 flex justify-start order-2 md:order-1 min-w-0">
            {!isComingSoon && !(isOffline && installedVersion === null) && (
              <div className="w-full max-w-[240px]">
                {isLoading ? (
                  <div className="w-full bg-[#2a2a2a] text-white rounded-xl h-14 sm:h-16 border-b-[5px] border-b-black/50 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.4)]">
                    <Loader2 className="w-5 h-5 animate-spin mr-3 opacity-70" />
                    <span className="font-bold text-sm tracking-widest">LOADING</span>
                  </div>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="w-full bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white rounded-xl h-14 sm:h-16 border-b-[5px] border-b-black/50 transition-all flex items-center justify-between px-5 shadow-[0_0_20px_rgba(0,0,0,0.4)] outline-none active:border-b-0 active:translate-y-[5px] active:shadow-none data-[state=open]:border-b-0 data-[state=open]:translate-y-[5px] data-[state=open]:shadow-none">
                        <div className="flex flex-col items-start overflow-hidden flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">
                              Version
                            </span>
                            {releases.find(r => r.tag_name === selectedVersion)?.id === -1 && (
                              <span className="text-[8px] bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded-sm font-bold leading-none uppercase">Local</span>
                            )}
                            {releases.filter(r => r.id !== -1)[0]?.tag_name === selectedVersion && (
                              <span className="text-[8px] bg-[#3b719f]/20 text-[#60a5fa] px-1.5 py-0.5 rounded-sm font-bold leading-none uppercase">Latest</span>
                            )}
                            {installedVersion === selectedVersion && (
                              <span className="text-[8px] bg-[#3e8e41]/20 text-[#4CAF50] px-1.5 py-0.5 rounded-sm font-bold leading-none uppercase">Installed</span>
                            )}
                          </div>
                          <span className="font-black text-lg sm:text-xl leading-none truncate w-full text-left">
                            {selectedVersion || "Select version"}
                          </span>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 opacity-60 shrink-0 ml-2 rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" side="top" sideOffset={12} className="w-56 bg-popover border-border text-popover-foreground rounded-xl shadow-2xl p-2 z-[70]">
                      {releases.map((release) => {
                        // A release is "older" only if it's semver-lower than installed version
                        const isOlder = installedVersion !== null &&
                          compareSemver(release.tag_name, installedVersion) < 0;
                        const isLocal = release.id === -1; // Synthetic local-only entry
                        return (
                          <DropdownMenuItem
                            key={release.id}
                            disabled={isOlder}
                            onClick={() => !isOlder && setSelectedVersion(release.tag_name)}
                            className={`focus:bg-accent focus:text-accent-foreground cursor-pointer rounded-lg p-3 flex items-center justify-between gap-3 ${isOlder ? 'opacity-40 line-through cursor-not-allowed' : ''
                              } ${selectedVersion === release.tag_name ? 'bg-accent/50' : ''
                              }`}
                          >
                            <span className="font-bold">{release.tag_name}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {isLocal && (
                                <span className="text-[9px] bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">Local</span>
                              )}
                              {!isLocal && releases.filter(r => r.id !== -1)[0]?.tag_name === release.tag_name && (
                                <span className="text-[9px] bg-[#3b719f]/20 text-[#60a5fa] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">Latest</span>
                              )}
                              {installedVersion === release.tag_name && (
                                <span className="text-[9px] bg-[#3e8e41]/20 text-[#4CAF50] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">Installed</span>
                              )}
                            </div>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>

          {/* Center: PLAY BUTTON AND SETTINGS */}
          <div className="w-full md:w-auto md:flex-[1.5] flex justify-center items-center gap-2 sm:gap-4 order-1 md:order-2 min-w-0">
            <Button
              onClick={handlePlay}
              disabled={effectivelyComingSoon || isInstalling || (installedVersion === null && isLoading) || isRunning || (isOffline && installedVersion === null)}
              className={`flex-1 w-full max-w-[320px] text-white text-lg sm:text-xl lg:text-2xl font-black rounded-xl h-14 sm:h-16 uppercase tracking-wider border-b-[5px] active:border-b-0 active:translate-y-[5px] transition-all shadow-[0_0_20px_rgba(76,175,80,0.15)] active:shadow-none disabled:opacity-100 disabled:cursor-not-allowed truncate px-4
                ${(isRunning || effectivelyComingSoon || (installedVersion === null && isLoading) || (isOffline && installedVersion === null))
                  ? 'bg-[#555] hover:bg-[#666] border-[#333] shadow-none text-white/70'
                  : 'bg-[#3e8e41] hover:bg-[#4CAF50] border-[#1e5622]'}
              `}
            >
              {buttonText}
            </Button>

            {/* App Management Dropdown */}
            {installedVersion !== null && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl w-14 h-14 sm:w-16 sm:h-16 border-b-[5px] border-black/40 active:border-b-0 active:translate-y-[5px] data-[state=open]:border-b-0 data-[state=open]:translate-y-[5px] transition-all flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.2)] active:shadow-none data-[state=open]:shadow-none shrink-0"
                  >
                    <Bolt className="size-6 sm:size-7" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={15} className="w-56 bg-popover border-border text-popover-foreground rounded-xl shadow-2xl p-2 z-[70]">
                  <DropdownMenuItem onClick={handleOpenFolder} className="focus:bg-accent focus:text-accent-foreground cursor-pointer rounded-lg p-3 flex items-center gap-3">
                    <FolderOpen className="w-4 h-4 text-muted-foreground" />
                    <span className="font-bold">Open Install Folder</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleUninstall} className="focus:bg-destructive/10 focus:text-destructive cursor-pointer rounded-lg p-3 flex items-center gap-3 text-destructive mt-1">
                    <Trash2 className="w-4 h-4" />
                    <span className="font-bold">Uninstall</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Right: Release Notes */}
          <div className="w-full md:w-auto md:flex-1 flex justify-start md:justify-end order-3 md:order-3 min-w-0">
            {!isComingSoon && !(isOffline && installedVersion === null) && (
              <Dialog>
                <DialogTrigger render={
                  <Button
                    className="bg-[#3b719f] hover:bg-[#4986b8] text-white rounded-xl w-14 h-14 sm:w-16 sm:h-16 border-b-[5px] border-[#224b6e] active:border-b-0 active:translate-y-[5px] transition-all flex items-center justify-center shadow-[0_0_20px_rgba(59,113,159,0.2)] active:shadow-none shrink-0"
                  />
                }>
                  <FileText className="size-6 sm:size-7" />
                </DialogTrigger>
                <DialogContent className="bg-background border-border text-foreground sm:max-w-[700px] max-h-[80vh] overflow-hidden flex flex-col rounded-2xl shadow-2xl z-[80]">
                  <DialogHeader className="border-b border-border pb-4">
                    <DialogTitle className="text-2xl font-black uppercase tracking-wider">
                      Release Notes
                    </DialogTitle>
                  </DialogHeader>
                  <div className="flex-1 overflow-y-auto p-4 pt-0 custom-scrollbar">
                    {releases.find(r => r.tag_name === selectedVersion)?.body ? (
                      <ReactMarkdown
                        components={{
                          h1: ({ node, ...props }) => <h1 className="text-2xl font-black text-foreground mb-4" {...props} />,
                          h2: ({ node, ...props }) => <h2 className="text-xl font-bold text-foreground mt-5 mb-3 border-b border-border pb-2" {...props} />,
                          h3: ({ node, ...props }) => <h3 className="text-lg font-bold text-foreground/90 mt-4 mb-2" {...props} />,
                          p: ({ node, ...props }) => <p className="mb-4 text-muted-foreground leading-relaxed text-[15px]" {...props} />,
                          ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-4 space-y-1.5 text-muted-foreground text-[15px]" {...props} />,
                          ol: ({ node, ...props }) => <ol className="list-decimal pl-6 mb-4 space-y-1.5 text-muted-foreground text-[15px]" {...props} />,
                          li: ({ node, ...props }) => <li className="" {...props} />,
                          a: ({ node, href, children, ...props }) => (
                            <span
                              onClick={() => href && openUrl(href)}
                              className="text-primary hover:text-primary/80 hover:underline cursor-pointer font-medium"
                              {...props}
                            >
                              {children}
                            </span>
                          ),
                          pre: ({ node, ...props }) => (
                            <pre className="bg-secondary/50 p-4 rounded-xl overflow-x-auto border border-border mb-4 shadow-inner" {...props} />
                          ),
                          code: ({ node, className, children, ...props }: any) => {
                            const isBlock = /language-(\w+)/.exec(className || '');
                            return isBlock ? (
                              <code className={`${className} font-mono text-[13px] text-foreground/80`} {...props}>
                                {children}
                              </code>
                            ) : (
                              <code className="bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 font-mono text-[13px] border border-border" {...props}>
                                {children}
                              </code>
                            );
                          },
                          strong: ({ node, ...props }) => <strong className="font-bold text-foreground" {...props} />,
                          em: ({ node, ...props }) => <em className="italic" {...props} />,
                          blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-primary/50 pl-4 italic text-muted-foreground my-4 bg-primary/5 py-2 pr-4 rounded-r-lg" {...props} />,
                        }}
                      >
                        {releases.find(r => r.tag_name === selectedVersion)!.body!}
                      </ReactMarkdown>
                    ) : (
                      <div className="text-muted-foreground italic flex items-center justify-center h-full">No release notes available for this version.</div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
