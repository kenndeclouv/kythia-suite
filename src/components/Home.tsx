import { useState, useEffect, useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Button } from "./ui/button";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { openUrl } from "@tauri-apps/plugin-opener";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useGamification } from "../hooks/useGamification";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "./ui/carousel";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "./ui/dialog";

interface Banner {
  id: number;
  image: string;
  title?: string;
  description?: string;
  link?: string;
  buttonText?: string;
}

interface NewsItem {
  id: number;
  image: string;
  badge: string | null;
  badgeColor: string;
  date: string;
  title: string;
  description: string;
  content: string[];
}

const FALLBACK_BANNERS: Banner[] = [
  {
    id: 1,
    image: "/workspace.webp",
    title: "Kythia Workspace",
    description: "Your ultimate development environment. Local, lightweight, and blazingly fast.",
    link: "/workspace",
    buttonText: "Play Now"
  },
  {
    id: 2,
    image: "/data.webp",
    title: "Kythia Data",
    description: "Manage your databases effortlessly with a beautiful modern interface.",
    link: "/data",
    buttonText: "Play Now"
  },
  {
    id: 3,
    image: "/shell.webp",
    title: "Kythia Shell",
    description: "A powerful integrated terminal for all your command-line needs.",
    link: "/shell",
    buttonText: "Play Now"
  },
  {
    id: 4,
    image: "/convert.webp",
    title: "Kythia Convert",
    description: "Convert everything from images to JSON instantly, right on your desktop.",
    link: "/convert",
    buttonText: "Play Now"
  }
];
const FALLBACK_NEWS_ITEMS: NewsItem[] = [];

const AUTOPLAY_DELAY = 8000;

export function Home() {
  const navigate = useNavigate();
  const { data: gamificationData } = useGamification();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playCount, setPlayCount] = useState(0);
  const [banners, setBanners] = useState<Banner[]>(FALLBACK_BANNERS);
  const [news, setNews] = useState<NewsItem[]>(FALLBACK_NEWS_ITEMS);
  const [updateInfo, setUpdateInfo] = useState<Update | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const autoplay = useRef(
    Autoplay({ delay: AUTOPLAY_DELAY, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  useEffect(() => {
    let isMounted = true;
    const CACHE_KEY = 'kythia_home_content';
    const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

    const fetchContent = async () => {
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        let isFresh = false;

        if (cached) {
          const parsed = JSON.parse(cached);
          isFresh = Date.now() - (parsed.timestamp || 0) < CACHE_TTL;
          
          if (isMounted) {
            // Handle both new format (parsed.data) and old format (parsed directly)
            const banners = parsed.data?.banners || parsed.banners;
            const news = parsed.data?.news || parsed.news;
            
            if (banners) setBanners(banners);
            if (news) setNews(news);
          }
        }

        // Skip fetch if cache is still fresh to prevent spamming requests
        if (isFresh) return;

        const res = await fetch('https://raw.githubusercontent.com/kenndeclouv/kythia-news/main/home.json', {
          cache: 'no-store'
        });

        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setBanners(data.banners || FALLBACK_BANNERS);
            setNews(data.news || FALLBACK_NEWS_ITEMS);
          }
          localStorage.setItem(CACHE_KEY, JSON.stringify({
            timestamp: Date.now(),
            data: data
          }));
        }
      } catch (e) {
        console.warn('Failed to fetch remote home content. Using fallback.', e);
      }
    };

    fetchContent();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    async function checkForUpdate() {
      try {
        const update = await check();
        if (update) {
          setUpdateInfo(update);
        }
      } catch (e) {
        console.warn("Failed to check for kythia-suite updates", e);
      }
    }
    checkForUpdate();
  }, []);

  const handleUpdate = async () => {
    if (!updateInfo) return;
    setIsUpdating(true);
    toast.info(`Downloading and installing ${updateInfo.version}...`, { duration: 10000 });
    try {
      await updateInfo.downloadAndInstall();
      toast.success("Update installed! Restarting Kythia Suite...", { duration: 3000 });
      setTimeout(async () => {
        await relaunch();
      }, 3000);
    } catch (e) {
      toast.error(`Update failed: ${e}`);
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    if (!api) {
      return;
    }

    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });

    const autoplayPlugin = api.plugins().autoplay;
    if (autoplayPlugin) {
      api.on("autoplay:play", () => {
        setIsPlaying(true);
        setPlayCount(c => c + 1);
      });
      api.on("autoplay:stop", () => setIsPlaying(false));
    }
  }, [api]);

  return (
    <div className="w-full flex-1 flex flex-col overflow-y-auto animate-in fade-in duration-500">
      <style>{`
        @keyframes timer-draw {
          0% { stroke-dashoffset: 101; }
          100% { stroke-dashoffset: 0; }
        }
      `}</style>

      {/* Page Header */}
      <div className="pb-2 shrink-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground">Discover</h2>
          <p className="text-muted-foreground mt-1.5 font-medium">
            Welcome back to the suite, <span className="text-primary font-bold">{gamificationData?.nickname || 'Developer'}</span>!
          </p>
        </div>
      </div>

      {/* Update Banner */}
      {updateInfo && (
        <div className="mb-6 bg-[#3e8e41]/10 border-[3px] border-[#3e8e41]/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3 text-[#4CAF50]">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
            <div className="flex flex-col justify-center">
              <span className="font-black text-[15px] sm:text-[17px] tracking-wide">
                NEW UPDATE AVAILABLE <span className="opacity-80 ml-1">({updateInfo.version})</span>
              </span>
              <p className="text-[12px] sm:text-[13px] text-foreground/70 font-medium mt-0.5">
                A new version of Kythia Suite is ready to download.
              </p>
            </div>
          </div>
          <Button
            onClick={handleUpdate}
            disabled={isUpdating}
            className="bg-[#3e8e41] text-white font-black hover:bg-[#4CAF50] rounded-xl h-12 px-8 uppercase tracking-wider border-b-[4px] border-[#1e5622] active:border-b-0 active:translate-y-[4px] transition-all shadow-[0_0_15px_rgba(76,175,80,0.3)] active:shadow-none w-full sm:w-auto shrink-0"
          >
            {isUpdating ? "UPDATING..." : "UPDATE NOW"}
          </Button>
        </div>
      )}

      {/* Hero Banner Section (Carousel with Thumbnails) */}
      <div className="w-full flex flex-col md:flex-row gap-4 pb-8 h-[400px] sm:h-[500px] md:h-auto md:aspect-video md:max-h-[600px]">
        {/* Main Carousel */}
        <div className="flex-1 min-w-0 h-full relative">
          <Carousel
            setApi={setApi}
            className="w-full h-full [&_[data-slot=carousel-content]]:h-full"
            opts={{ loop: true }}
            plugins={[autoplay.current]}
          >
            <CarouselContent className="h-full">
              {banners.map((banner) => (
                <CarouselItem key={banner.id} className="h-full">
                  <div className="w-full h-full relative overflow-hidden group rounded-2xl bg-background">
                    <img
                      src={banner.image}
                      alt={banner.title || "Banner"}
                      className="w-full h-full object-cover object-top transition-transform duration-700 "
                    />
                    {/* Premium Gradient & Content Overlay */}
                    {banner.title && (
                      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12">
                        {/* Deep gradient for text readability */}
                        {/* <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent opacity-95 pointer-events-none" /> */}

                        <div className="relative z-10 max-w-3xl animate-in slide-in-from-bottom-8 duration-700 fade-in">
                          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4 drop-shadow-2xl">
                            {banner.title}
                          </h1>

                          {banner.description && (
                            <p className="text-base md:text-lg lg:text-xl text-white/70 mb-8 drop-shadow-lg line-clamp-2 max-w-2xl">
                              {banner.description}
                            </p>
                          )}

                          <div className="flex items-center gap-4">
                            {banner.link && (
                              <Button
                                onClick={async () => {
                                  if (banner.link?.startsWith('/')) {
                                    navigate(banner.link);
                                  } else if (banner.link) {
                                    await openUrl(banner.link);
                                  }
                                }}
                                className="bg-[#3e8e41] hover:bg-[#4CAF50] border-[#1e5622] text-white text-lg font-black rounded-xl px-12 h-14 uppercase tracking-wider border-b-[5px] active:border-b-0 active:translate-y-[5px] transition-all shadow-[0_0_20px_rgba(76,175,80,0.3)] active:shadow-none"
                              >
                                {banner.buttonText || "Try It Now"}
                              </Button>
                            )}
                            {/* <Button 
                              variant="outline" 
                              onClick={() => navigate("/gallery")}
                              className="border-white/20 text-white bg-white/5 hover:bg-white/10 hover:text-white font-semibold rounded-xl px-6 h-12 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
                            >
                              View in Gallery
                            </Button> */}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {/* Visual Timer / Pause Button */}
          <div
            className="absolute bottom-4 right-4 z-10 w-9 h-9 rounded-full bg-black/60 border border-white/10 flex items-center justify-center cursor-pointer shadow-lg backdrop-blur-sm transition-colors hover:bg-black/80"
            onClick={() => {
              const autoplayPlugin = api?.plugins()?.autoplay;
              if (!autoplayPlugin) return;
              if (autoplayPlugin.isPlaying()) {
                autoplayPlugin.stop();
              } else {
                autoplayPlugin.play();
              }
            }}
          >
            <svg
              key={`${current}-${playCount}`}
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
              viewBox="0 0 36 36"
            >
              <circle
                cx="18" cy="18" r="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="101"
                strokeDashoffset="101"
                className="animate-[timer-draw_linear_forwards] text-primary"
                style={{
                  animationDuration: `${AUTOPLAY_DELAY}ms`,
                  animationPlayState: isPlaying ? 'running' : 'paused'
                }}
              />
            </svg>
            <div className="text-white z-10 flex items-center justify-center pointer-events-none">
              {isPlaying ? (
                <div className="w-[10px] h-3 flex justify-between">
                  <div className="w-[3px] h-full bg-white rounded-[1px]" />
                  <div className="w-[3px] h-full bg-white rounded-[1px]" />
                </div>
              ) : (
                <svg width="10" height="12" viewBox="0 0 12 14" fill="white" className="ml-1">
                  <path d="M0 0L12 7L0 14V0Z" />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* Thumbnails Sidebar (Right Side on MD, Bottom on SM) */}
        <div className="flex flex-row md:flex-col gap-3 w-full md:w-[180px] h-24 md:h-full shrink-0 overflow-x-auto md:overflow-hidden pb-1 md:pb-0 custom-scrollbar">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              onClick={() => {
                autoplay.current.reset();
                api?.scrollTo(index);
              }}
              className={`relative w-[160px] md:w-auto shrink-0 md:shrink md:flex-1 cursor-pointer overflow-hidden rounded-2xl border-[3px] transition-all duration-200 ${current === index ? "border-primary shadow-[0_0_15px_rgba(var(--primary),0.3)]" : "border-transparent opacity-60 hover:opacity-100"
                }`}
            >
              <img
                src={banner.image}
                alt={banner.title || "Thumbnail"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </div>

      {/* News & Updates Section */}
      {news.length > 0 && (
        <div className="p-8 max-w-7xl mx-auto w-full">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold tracking-tight">News & Updates</h2>
            <Button variant="ghost" className="text-primary hover:bg-primary/10">View All</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((newsItem) => (
              <Dialog key={newsItem.id}>
                <DialogTrigger render={<div className="group cursor-pointer rounded-2xl overflow-hidden bg-gradient-to-b from-card/80 to-background border border-border/40 hover:border-primary/40 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_15px_40px_-10px_rgba(59,130,246,0.15)] shadow-xl shadow-black/20 relative focus:outline-none" />}>

                  {/* Subtle top highlight */}
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10" />

                  <div className="relative overflow-hidden aspect-[16/10]">
                    {/* Gradient overlay for image to blend with card */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 opacity-80 group-hover:opacity-40 transition-opacity" />

                    <img
                      src={newsItem.image}
                      alt={newsItem.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />

                    {newsItem.badge && (
                      <div className={`absolute top-4 left-4 text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-wider z-20 shadow-lg ${newsItem.badgeColor}`}>
                        {newsItem.badge}
                      </div>
                    )}
                  </div>

                  <div className="p-6 relative z-20 -mt-6 text-start">
                    <p className="text-[11px] text-primary font-bold uppercase tracking-widest mb-3 flex items-center gap-2 mt-4">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      {newsItem.date}
                    </p>
                    <h3 className="text-xl font-extrabold tracking-tight mb-3 group-hover:text-primary transition-colors text-foreground">
                      {newsItem.title}
                    </h3>
                    <p className="text-[14px] text-muted-foreground leading-relaxed line-clamp-3 mb-5">
                      {newsItem.description}
                    </p>

                    {/* Read more fake link */}
                    <div className="flex items-center text-sm font-bold text-foreground/50 group-hover:text-primary transition-colors">
                      Read Article
                      <span className="ml-2 transition-transform duration-300 group-hover:translate-x-2">→</span>
                    </div>
                  </div>
                </DialogTrigger>

                <DialogContent className="bg-background border-border/50 text-foreground sm:max-w-[800px] max-h-[85vh] overflow-hidden flex flex-col rounded-2xl shadow-2xl z-[80] p-0 gap-0">
                  <div className="h-48 md:h-64 w-full relative shrink-0">
                    <img src={newsItem.image} className="w-full h-full object-cover object-top" alt="Article Header" />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent -mb-1" />
                    <div className="absolute bottom-6 left-6 right-6">
                      {newsItem.badge && (
                        <div className={`text-[10px] font-black px-2 py-1 rounded-md w-max uppercase tracking-wider mb-3 ${newsItem.badgeColor}`}>
                          {newsItem.badge}
                        </div>
                      )}
                      <DialogTitle className="text-2xl md:text-4xl font-black drop-shadow-sm">
                        {newsItem.title}
                      </DialogTitle>
                      <p className="text-primary text-[13px] font-bold mt-2 uppercase tracking-widest drop-shadow-sm">
                        {newsItem.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
                    <div className="space-y-6 text-[16px] text-muted-foreground leading-relaxed font-medium">
                      <p className="text-foreground text-lg font-semibold border-l-4 border-primary pl-4 bg-primary/5 py-2">
                        {newsItem.description}
                      </p>
                      {newsItem.content.map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
