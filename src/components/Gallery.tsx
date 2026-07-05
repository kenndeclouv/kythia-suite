import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "./ui/dialog";
import { Download, Lock } from "lucide-react";
import { save } from '@tauri-apps/plugin-dialog';
import { writeFile } from '@tauri-apps/plugin-fs';
import { toast } from 'sonner';
import { invoke } from '@tauri-apps/api/core';
import { useGamification } from "../hooks/useGamification";

interface GalleryImage {
  src: string;
  alt: string;
  className: string;
  requiredLevel: number;
  downloadUrl?: string;
}

const images: GalleryImage[] = [
  {
    src: '/gallery_frisbee.webp',
    alt: 'Kythia Frisbee',
    className: 'md:col-span-2 md:row-span-2',
    requiredLevel: 3,
    downloadUrl: 'https://cdn.kythia.moe/assets/images/wallpaper/kythia_frisbee.png'
  },
  {
    src: '/gallery_park.webp',
    alt: 'Kythia Park',
    className: 'md:col-span-1 md:row-span-2',
    requiredLevel: 5,
    downloadUrl: 'https://cdn.kythia.moe/assets/images/wallpaper/kythia_park.png'
  },
  {
    src: '/gallery_picnic.webp',
    alt: 'Kythia Picnic',
    className: 'md:col-span-1 md:row-span-2',
    requiredLevel: 7,
    downloadUrl: 'https://cdn.kythia.moe/assets/images/wallpaper/kythia_picnic.png'
  },
];


export function Gallery() {
  const { data } = useGamification();
  const currentLevel = data.level;

  const handleDownload = async (src: string, alt: string, downloadUrl?: string) => {
    try {
      const targetUrl = downloadUrl || src;
      const ext = targetUrl.split('.').pop()?.toLowerCase() || 'png';
      const cleanAlt = alt.toLowerCase().replace(/\s+/g, '-');
      const defaultName = `${cleanAlt}.${ext}`;

      const filePath = await save({
        filters: [{ name: 'Image', extensions: [ext, 'png', 'jpg', 'webp'] }],
        defaultPath: defaultName,
        title: "Save Image As"
      });

      if (!filePath) return;

      toast.loading("Downloading...", { id: 'gallery-dl' });

      let bytes: Uint8Array;
      if (downloadUrl) {
        // External URL — use Rust/reqwest to bypass WebView2 CORS restrictions
        const rawBytes = await invoke<number[]>('fetch_file_bytes', { url: downloadUrl });
        bytes = new Uint8Array(rawBytes);
      } else {
        // Local asset — resolve via webview
        const absoluteSrc = new URL(src, window.location.href).href;
        const res = await fetch(absoluteSrc);
        if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
        bytes = new Uint8Array(await res.arrayBuffer());
      }

      await writeFile(filePath, bytes);

      toast.dismiss('gallery-dl');

      toast.success("Image saved successfully!");
    } catch (error: any) {
      toast.dismiss('gallery-dl');
      console.error('Download error:', error);
      // Show real error so we can diagnose
      const msg = error?.message || String(error) || 'Failed to save image';
      toast.error(msg, { duration: 6000 });
    }
  };

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto  animate-in fade-in duration-500">
      <div className="pb-4 shrink-0">
        <h2 className="text-3xl font-extrabold tracking-tight text-foreground">Kythia Gallery</h2>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          A visual showcase of the Kythia Suite ecosystem. Discover the powerful tools and beautifully designed interfaces that make up the suite. Level up to unlock more galleries!
        </p>
      </div>

      <div className="pt-4 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[250px] w-full">
          {images.map((item, i) => {
            const isLocked = currentLevel < item.requiredLevel;

            const content = (
              <div
                key={i}
                className={`relative w-full h-full overflow-hidden rounded-3xl border border-border/50 bg-secondary/20 shadow-lg ${item.className} animate-in fade-in slide-in-from-bottom-8 ${isLocked ? 'cursor-not-allowed' : 'group cursor-pointer'}`}
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className={`w-full h-full object-cover transition-all duration-700 ease-out opacity-90 ${isLocked
                    ? 'blur-md brightness-50 scale-105'
                    : 'group-hover:scale-110 group-hover:rotate-1 group-hover:opacity-100'
                    }`}
                />

                {isLocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/20 backdrop-blur-sm z-10">
                    <div className="w-16 h-16 bg-background/80 rounded-full flex items-center justify-center mb-3 shadow-xl border border-white/10">
                      <Lock className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <span className="font-bold text-lg text-white drop-shadow-md">
                      Unlocks at Level {item.requiredLevel}
                    </span>
                  </div>
                )}
              </div>
            );

            if (isLocked) {
              return content;
            }

            return (
              <Dialog key={i}>
                <DialogTrigger render={content} />
                <DialogContent className="sm:max-w-fit w-fit h-fit p-0 overflow-visible bg-transparent border-0 shadow-none">
                  <DialogTitle className="sr-only">Kythia {item.alt}</DialogTitle>
                  <div className="relative group flex flex-col items-center justify-center">
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="object-contain max-w-[95vw] max-h-[90vh] rounded-2xl drop-shadow-2xl border border-white/10"
                    />
                    <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={() => handleDownload(item.src, item.alt, item.downloadUrl)}
                        className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-full shadow-2xl hover:bg-primary/80 hover:scale-105 transition-all"
                      >
                        <Download className="w-8 h-8" />
                      </button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          })}
        </div>
      </div>
    </div>
  );
}

