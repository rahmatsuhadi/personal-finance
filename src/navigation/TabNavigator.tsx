import { type ReactNode } from "react";
import { Home, Calendar, Plus, BarChart2, Settings } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

// ─── Tab Types ────────────────────────────────────────────────────────────────

export type TabId = "home" | "calendar" | "add" | "stats" | "settings";

interface Tab {
  id: TabId;
  label: string;
  Icon: typeof Home;
  isSpecial?: boolean;
  path: string;
}

const TABS: Tab[] = [
  { id: "home", label: "Utama", Icon: Home, path: "/" },
  { id: "calendar", label: "Kalender", Icon: Calendar, path: "/calendar" },
  { id: "add", label: "Tambah", Icon: Plus, isSpecial: true, path: "/add" },
  { id: "stats", label: "Statistik", Icon: BarChart2, path: "/stats" },
  { id: "settings", label: "Profil", Icon: Settings, path: "/settings" },
];

// ─── TabBar Component ─────────────────────────────────────────────────────────

interface TabBarProps {
  activeTab: TabId;
}

function TabBar({ activeTab }: TabBarProps) {
  const navigate = useNavigate();

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-[430px]",
        "border-t-[1.5px] border-ink-primary bg-surface-card",
        "pb-[var(--safe-bottom)] sm:border-x-2"
      )}
    >
      <div className="grid h-[64px] grid-cols-5 items-center gap-1 px-2 py-1.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          if (tab.isSpecial) {
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                onClick={() => navigate(tab.path)}
                aria-label="Tambah transaksi"
                className={cn(
                  "mx-auto flex h-11 w-12 items-center justify-center rounded-[8px]",
                  "border-[1.5px] border-ink-primary bg-ink-primary text-brand-lime",
                  "shadow-[2px_2px_0px_0px_#C6F135] transition-all duration-75",
                  "hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#C6F135]",
                  "active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer select-none"
                )}
              >
                <Plus size={24} strokeWidth={2.75} />
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-[8px] py-1.5 cursor-pointer select-none",
                isActive
                  ? "border-[1.5px] border-ink-primary bg-brand-lime text-ink-primary tactile-sm"
                  : "border-[1.5px] border-transparent bg-transparent text-ink-muted tactile-flat"
              )}
            >
              <tab.Icon
                size={20}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="text-[11px] font-bold leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ─── TabNavigator ─────────────────────────────────────────────────────────────

interface TabNavigatorProps {
  screens: Record<TabId, ReactNode>;
}

export function TabNavigator({
  screens,
}: TabNavigatorProps) {
  const location = useLocation();
  
  // Determine active tab from URL path
  let activeTab: TabId = "home";
  if (location.pathname.startsWith("/calendar")) activeTab = "calendar";
  else if (location.pathname.startsWith("/add")) activeTab = "add";
  else if (location.pathname.startsWith("/stats")) activeTab = "stats";
  else if (location.pathname.startsWith("/settings")) activeTab = "settings";

  return (
    <div className="relative flex h-dvh flex-col bg-surface-canvas">
      {/* Screen content */}
      <div className="flex-1 overflow-hidden">
        {Object.entries(screens).map(([tabId, screen]) => (
          <div
            key={tabId}
            className={cn(
              "h-full w-full overflow-y-auto",
              tabId === activeTab ? "block" : "hidden"
            )}
          >
            {screen}
          </div>
        ))}
      </div>

      {/* Bottom Tab Bar */}
      <TabBar activeTab={activeTab} />
    </div>
  );
}

export { TabBar };
