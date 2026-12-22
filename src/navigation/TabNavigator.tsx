import { type ReactNode } from "react";
import { Home, Calendar, Plus, BarChart2, Settings } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

// ─── Tab Types ────────────────────────────────────────────────────────────────

export type TabId = "home" | "calendar" | "stats" | "settings";

interface TabItem {
  id: TabId | "add";
  label: string;
  Icon: typeof Home;
  isSpecial?: boolean;
  path: string;
}

const TABS: TabItem[] = [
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
        "border-t-2 border-ink-primary bg-surface-card",
        "pb-[var(--safe-bottom)] sm:border-x-2"
      )}
    >
      <div className="flex h-[72px] items-center justify-between px-3">
        {TABS.map((tab) => {
          if (tab.isSpecial) {
            return (
              <button
                key={tab.id}
                id="tab-add"
                type="button"
                onClick={() => navigate(tab.path)}
                aria-label="Tambah transaksi"
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px]",
                  "border-2 border-ink-primary bg-brand-lime text-ink-primary",
                  "tactile-md cursor-pointer select-none"
                )}
              >
                <Plus size={22} strokeWidth={2.75} />
              </button>
            );
          }

          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex h-[52px] w-[66px] shrink-0 flex-col items-center justify-center gap-1 rounded-[8px] cursor-pointer select-none",
                isActive
                  ? "border-[1.5px] border-ink-primary bg-surface-sand text-ink-primary"
                  : "border-[1.5px] border-transparent bg-transparent text-ink-muted tactile-flat"
              )}
            >
              <tab.Icon size={19} strokeWidth={isActive ? 2.4 : 2} />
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

export function TabNavigator({ screens }: TabNavigatorProps) {
  const location = useLocation();

  // Keep underlying tab highlighted across stack overlays
  let activeTab: TabId = "home";
  if (location.pathname.startsWith("/calendar")) activeTab = "calendar";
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
