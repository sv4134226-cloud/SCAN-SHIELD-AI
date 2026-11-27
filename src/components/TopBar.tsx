import { Download } from "lucide-react";
import { NAV_ITEMS } from "../data/workspaceData";
import type { SectionId } from "../types";

interface TopBarProps {
  activeSection: SectionId;
  onExportHistory: () => void;
}

export function TopBar({ activeSection, onExportHistory }: TopBarProps) {
  const current = NAV_ITEMS.find((item) => item.id === activeSection);

  return (
    <header className="flex items-center justify-between gap-8 pb-6 mb-6 border-b border-[#1f324d]">
      <div className="flex items-center gap-2 text-xs font-medium text-[#8ba4c4] whitespace-nowrap shrink-0">
        <span>Neural Nova</span>
        <span aria-hidden="true">/</span>
        <span className="text-[#edf5ff] font-semibold">
          {current?.crumb ?? "Threat Scanner"}
        </span>
      </div>

      <button
        type="button"
        onClick={onExportHistory}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#162742] hover:bg-[#1d3356] border border-[#2b4363] text-xs font-semibold text-[#edf5ff] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec]"
      >
        <Download className="w-3.5 h-3.5 text-[#55d9ec]" />
        <span>Export Report</span>
      </button>
    </header>
  );
}
