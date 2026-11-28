import { Activity, History, Settings2 } from "lucide-react";

export type MobileTab = "registrar" | "historial" | "conexion";

interface MobileBottomNavProps {
  activeTab: MobileTab;
  onSelectTab: (tab: MobileTab) => void;
  workoutCount: number;
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  workoutCount,
}: MobileBottomNavProps) {
  const tabs: Array<{
    id: MobileTab;
    label: string;
    icon: typeof Activity;
  }> = [
    { id: "registrar", label: "Registrar", icon: Activity },
    {
      id: "historial",
      label: workoutCount > 0 ? `Historial (${workoutCount})` : "Historial",
      icon: History,
    },
    { id: "conexion", label: "Conexión", icon: Settings2 },
  ];

  return (
    <nav
      aria-label="Navegación móvil"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-3 h-14 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? "text-[#111317] font-bold" : "text-slate-500 font-medium"
              }`}
            >
              <Icon
                className={`w-5 h-5 ${active ? "stroke-[2.5]" : "stroke-[1.75]"}`}
                aria-hidden="true"
              />
              <span className="text-[11px] tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
