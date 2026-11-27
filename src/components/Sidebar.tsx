import {
  Bot,
  CreditCard,
  Globe,
  History,
  Mail,
  Phone,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  ScanSearch,
} from "lucide-react";
import type { ComponentType } from "react";
import { NAV_ITEMS } from "../data/workspaceData";
import type { SectionId } from "../types";

interface SidebarProps {
  activeSection: SectionId;
  historyCount: number;
  onSelectSection: (section: SectionId) => void;
}

const SECTION_ICONS: Record<SectionId, ComponentType<{ className?: string }>> = {
  scanner: ScanSearch,
  payment: CreditCard,
  map: Globe,
  assistant: Bot,
  gmail: Mail,
  phone: Phone,
  history: History,
  safety: ShieldCheck,
  owner: SlidersHorizontal,
};

export function Sidebar({
  activeSection,
  historyCount,
  onSelectSection,
}: SidebarProps) {
  return (
    <aside className="w-full md:w-[260px] md:shrink-0 md:sticky md:top-0 md:h-screen flex flex-col bg-[#0b1526] border-b md:border-b-0 md:border-r border-[#1f324d] px-3 py-3 md:px-4 md:py-5">
      <div className="flex items-center gap-3 px-2 pb-3 md:pb-6">
        <div className="w-9 h-9 rounded-lg border border-[#2f496e] bg-[#10213b] flex items-center justify-center text-[#55d9ec] shrink-0">
          <Shield className="w-5 h-5" />
        </div>
        <span className="text-lg font-extrabold tracking-tight text-[#edf5ff] whitespace-nowrap">
          ScamShield <span className="text-[#55d9ec]">AI</span>
        </span>
      </div>

      <div className="hidden md:block px-3 pb-2 text-[11px] font-semibold tracking-wider text-[#7d95b5]">
        Security Centre
      </div>

      <nav
        aria-label="Primary sections"
        className="flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-1 md:pb-0"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = SECTION_ICONS[item.id];
          const isActive = activeSection === item.id;
          const badgeValue =
            item.id === "map" ? 24 : item.id === "history" ? historyCount : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec] ${
                isActive
                  ? "bg-[#155a96] text-white border border-[#3d98d8]/60"
                  : "text-[#c8d8ed] hover:bg-[#13243d] hover:text-white border border-transparent"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {badgeValue !== null && (
                <span
                  className={`ml-auto pl-2 font-mono text-xs tabular-nums ${
                    isActive ? "text-[#b6f4ff]" : "text-[#55d9ec]"
                  }`}
                >
                  {badgeValue}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="hidden md:block mt-auto pt-4 border-t border-[#1f324d] px-2 text-xs text-[#7d95b5] leading-relaxed">
        Neural Nova · Security Workspace
      </div>
    </aside>
  );
}
