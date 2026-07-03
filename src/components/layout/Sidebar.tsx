import { Home, Database, Terminal, Info, Settings, Power, Combine, CodeXml, ArrowDownToLine, Image as ImageIcon, Store, Webhook } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useGamification } from "../../hooks/useGamification";
import { SHOP_ITEMS } from "../../lib/shop";

import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../ui/sidebar";

import kythiaAppLogo from "../../assets/kythia-app-logo.webp";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  const { data } = useGamification();

  const activeBadge = SHOP_ITEMS.find(item => item.type === "badge" && item.id === data?.active_badge);
  const BadgeIcon = activeBadge?.icon;
  const activeTitle = activeBadge ? activeBadge.name : (data?.active_title || "Newbie");

  return (
    <ShadcnSidebar collapsible="icon">
      <SidebarHeader className="p-4 group-data-[collapsible=icon]:p-2 border-b border-border/50">
        <div className="flex items-center group-data-[collapsible=icon]:justify-center">
          <img src={kythiaAppLogo} alt="Kythia Logo" className="w-8 h-8 mr-3 group-data-[collapsible=icon]:mr-0 shrink-0" />
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <h2 className="text-sm font-semibold tracking-wide text-foreground">KYTHIA</h2>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-0.5">Suite</div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-1">
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/"}
                onClick={() => navigate("/")}
                tooltip="Home"
                className="py-5"
              >
                <Home className="!size-5" />
                <span className="text-[14px] font-medium">Home</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/gallery"}
                onClick={() => navigate("/gallery")}
                tooltip="Gallery"
                className="py-5"
              >
                <ImageIcon className="!size-5" />
                <span className="text-[14px] font-medium">App Gallery</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <div className="my-2 border-t border-border/50" />
            <div className="px-2 py-1 text-[10px] uppercase font-bold text-muted-foreground tracking-widest group-data-[collapsible=icon]:hidden">
              ECOSYSTEM
            </div>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/workspace"}
                onClick={() => navigate("/workspace")}
                tooltip="Kythia Workspace"
                className="py-5"
              >
                <CodeXml className="!size-5" />
                <span className="text-[14px] font-medium">Kythia Workspace</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/data"}
                onClick={() => navigate("/data")}
                tooltip="Kythia Data"
                className="py-5"
              >
                <Database className="!size-5" />
                <span className="text-[14px] font-medium">Kythia Data</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/shell"}
                onClick={() => navigate("/shell")}
                tooltip="Kythia Shell"
                className="py-5"
              >
                <Terminal className="!size-5" />
                <span className="text-[14px] font-medium">Kythia Shell</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/control"}
                onClick={() => navigate("/control")}
                tooltip="Control"
                className="py-5"
              >
                <Power className="!size-5" />
                <span className="text-[14px] font-medium">Kythia Control</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/convert"}
                onClick={() => navigate("/convert")}
                tooltip="Convert"
                className="py-5"
              >
                <Combine className="!size-5" />
                <span className="text-[14px] font-medium">Kythia Convert</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/downloader"}
                onClick={() => navigate("/downloader")}
                tooltip="Downloader"
                className="py-5"
              >
                <ArrowDownToLine className="!size-5" />
                <span className="text-[14px] font-medium">Kythia Downloader</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/api"}
                onClick={() => navigate("/api")}
                tooltip="API"
                className="py-5"
              >
                <Webhook className="!size-5" />
                <span className="text-[14px] font-medium">Kythia API</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <div className="border-t border-border/50 mb-2"></div>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/shop"}
                onClick={() => navigate("/shop")}
                tooltip="Coin Store"
                className="py-5"
              >
                <Store className="!size-5 text-amber-500" />
                <span className="text-[14px] font-medium text-amber-500">Coin Store</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/about"}
                onClick={() => navigate("/about")}
                tooltip="About"
                className="py-5"
              >
                <Info className="!size-5" />
                <span className="text-[14px] font-medium">About</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={path === "/settings"}
                onClick={() => navigate("/settings")}
                tooltip="Settings"
                className="py-5"
              >
                <Settings className="!size-5" />
                <span className="text-[14px] font-medium">Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2 border-t border-border/50 flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={path === "/profile"}
              onClick={() => navigate("/profile")}
              className="py-2 h-auto flex items-center gap-3 bg-secondary/30 border border-border/50 hover:border-primary/50 transition-colors group-data-[collapsible=icon]:!bg-transparent group-data-[collapsible=icon]:!border-transparent group-data-[collapsible=icon]:!p-0"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-primary/20 bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground">
                {data?.avatar_data ? (
                  <img src={data.avatar_data} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  data?.nickname?.substring(0, 2).toUpperCase() || "KY"
                )}
              </div>
              <div className="flex flex-col text-left flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                <span className="text-[14px] font-bold truncate text-foreground flex items-center gap-1.5">
                  {data?.nickname || "Loading..."}
                  {BadgeIcon && activeBadge && <BadgeIcon className={`w-3 h-3 ${activeBadge.color}`} />}
                </span>
                <span className="text-[11px] text-muted-foreground truncate">Lv. {data?.level || 1} • {activeTitle}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </ShadcnSidebar>
  );
}



