import { Download } from "lucide-react";

interface TopBarProps {
  onExportCsv: () => void;
  hasWorkouts: boolean;
  onNavigateSection: (section: "registrar" | "historial" | "conexion") => void;
}

export function TopBar({
  onExportCsv,
  hasWorkouts,
  onNavigateSection,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-12 md:h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
        <a
          href="#registrar"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection("registrar");
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#111317] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111317]"
        >
          <svg
            width="22"
            height="18"
            viewBox="0 0 22 18"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path d="M2 16L6.5 8H10.5L6 16H2Z" fill="#111317" />
            <path d="M8 16L13.5 5H17.5L12 16H8Z" fill="#111317" />
            <path d="M14 16L20 2H22L18 16H14Z" fill="#77A300" />
          </svg>
          <span
            className="text-xl md:text-2xl font-extrabold italic tracking-tight uppercase"
            style={{ fontFamily: "var(--font-display)" }}
          >
            RunTracker Sheets
          </span>
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
        >
          <a
            href="#registrar"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection("registrar");
            }}
            className="hover:text-[#111317] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Registrar
          </a>
          <a
            href="#historial"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection("historial");
            }}
            className="hover:text-[#111317] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Historial
          </a>
          <a
            href="#conexion"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection("conexion");
            }}
            className="hover:text-[#111317] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Conexión
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={!hasWorkouts}
            className="inline-flex items-center gap-1.5 min-h-[36px] md:min-h-[40px] px-3 md:px-4 rounded-lg bg-[#111317] text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
