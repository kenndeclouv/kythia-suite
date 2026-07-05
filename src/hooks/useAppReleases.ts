import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { toast } from "sonner";

export interface Release {
  id: number;
  name: string;
  tag_name: string;
  published_at: string;
  assets: any[];
  body?: string;
}

export interface UseAppReleasesProps {
  appId: string;       // "kythia-workspace"
  repoOwner: string;   // "kenndeclouv"
  repoName: string;    // "kythia-workspace"
  appName: string;     // "Kythia Workspace"
  comingSoon?: boolean;
}

// Compare two semver strings (with optional 'v' prefix). Returns positive if a > b.
export function compareSemver(a: string, b: string): number {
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

export function useAppReleases({ appId, repoOwner, repoName, appName, comingSoon }: UseAppReleasesProps) {
  const [releases, setReleases] = useState<Release[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [installedVersion, setInstalledVersion] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isComingSoon, setIsComingSoon] = useState(comingSoon || false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      if (isComingSoon) {
        if (isMounted) setIsLoading(false);
        return;
      }

      // 1. Check installed version & running state
      let currentVersion: string | null = null;
      try {
        currentVersion = await invoke<string | null>("get_app_version", { appId, appName });
        if (isMounted) {
          setInstalledVersion(currentVersion);
          setIsRunning(await invoke<boolean>("is_app_running", { appId }));
        }
      } catch (error) {
        console.error("Install check failed:", error);
        if (isMounted) {
          setInstalledVersion(null);
          setIsRunning(false);
        }
      }

      const CACHE_KEY = `kythia_releases_${appId}`;
      const CACHE_EXPIRY = 6 * 60 * 60 * 1000; // 6 hours

      // Helper: merge & apply a release list to state
      const applyReleases = (rawReleases: Release[]) => {
        if (!isMounted) return;
        const merged = mergeInstalledVersion(rawReleases.slice(0, 7), currentVersion);
        setReleases(merged);
        
        // Only set selectedVersion automatically if it's currently empty
        // This prevents overwriting user selection when the background fetch completes
        setSelectedVersion(prev => prev || (currentVersion ?? (merged[0]?.tag_name ?? '')));
      };

      // Helper: handle 404 (repo not public yet, may have local install)
      const handle404 = () => {
        if (!isMounted) return;
        if (currentVersion === null) {
          setIsComingSoon(true);
        } else {
          setIsComingSoon(false);
          applyReleases([]);
        }
      };

      // 2. Read cache & display IMMEDIATELY (Cache-First)
      let cachedData: Release[] | null = null;
      let isFresh = false;
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          isFresh = Date.now() - parsed.timestamp < CACHE_EXPIRY;
          
          if (parsed.is404) {
            handle404();
          } else {
            cachedData = parsed.data;
            applyReleases(cachedData!);
          }
          if (isMounted) setIsLoading(false); // Instantly loaded from cache
        }
      } catch { }

      // 3. Fetch from GitHub in background ONLY if cache is stale or missing
      if (isFresh) {
        return; // Skip background fetch to prevent GitHub API rate limit (60 req/hr)
      }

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
          if (isMounted) setIsOffline(false);
        } else {
          throw new Error(`GitHub API error: ${status}`);
        }
      } catch (fetchError) {
        console.error("Error fetching releases:", fetchError);
        if (!isMounted) return;

        if (cachedData) {
          // Show toast once if we are falling back to stale cache due to error
          toast.info("Offline mode: Using cached versions", { duration: 5000, id: `offline-toast-${appId}` });
        } else if (currentVersion !== null) {
          // No cache, but app IS installed — show it so user can still PLAY
          applyReleases([]);
          setIsOffline(true);
        } else {
          // No cache, not installed, no internet
          setIsOffline(true);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    init();

    if (isComingSoon) return;

    // Polling for is_app_running and installed version (auto-refresh)
    let isPolling = false;
    const interval = setInterval(async () => {
      if (isComingSoon || isPolling || !isMounted) return;
      isPolling = true;
      try {
        const running = await invoke<boolean>("is_app_running", { appId });
        if (isMounted) setIsRunning(running);

        const version = await invoke<string | null>("get_app_version", { appId, appName });
        if (isMounted) setInstalledVersion(version);
      } catch (e) { }
      finally { isPolling = false; }
    }, 15000); // 15s interval

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [appId, appName, repoOwner, repoName, isComingSoon]);

  return {
    releases,
    selectedVersion,
    setSelectedVersion,
    isLoading,
    installedVersion,
    setInstalledVersion,
    isRunning,
    isOffline,
    isComingSoon
  };
}
