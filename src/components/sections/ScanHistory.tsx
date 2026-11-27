import { Download, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { downloadJson } from "../../lib/api";
import type { HistoryItem, RiskLevel, SectionId } from "../../types";

interface ScanHistoryProps {
  history: HistoryItem[];
  isLoading: boolean;
  onClearHistory: () => Promise<void>;
  onNavigate: (section: SectionId) => void;
}

type RiskFilter = "ALL" | "HIGH_CRITICAL" | "MEDIUM" | "LOW";

function riskColorClass(level: RiskLevel): string {
  if (level === "HIGH" || level === "CRITICAL") return "text-[#ff8da1]";
  if (level === "MEDIUM") return "text-[#ffd079]";
  return "text-[#58e3b0]";
}

export function ScanHistory({
  history,
  isLoading,
  onClearHistory,
  onNavigate,
}: ScanHistoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const filtered = history.filter((entry) => {
    if (
      riskFilter === "HIGH_CRITICAL" &&
      entry.level !== "HIGH" &&
      entry.level !== "CRITICAL"
    ) {
      return false;
    }
    if (riskFilter === "MEDIUM" && entry.level !== "MEDIUM") return false;
    if (riskFilter === "LOW" && entry.level !== "LOW") return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.type.toLowerCase().includes(q) ||
      entry.item.toLowerCase().includes(q) ||
      entry.level.toLowerCase().includes(q)
    );
  });

  async function handleConfirmClear() {
    setIsClearing(true);
    try {
      await onClearHistory();
      setConfirmingClear(false);
    } finally {
      setIsClearing(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Activity Log
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Scan History
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          History is stored by the app backend in data.json.
        </p>
      </header>

      <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#223654]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#7d95b5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search scans..."
                aria-label="Search scan history"
                className="w-full rounded-lg bg-[#081121] border border-[#2b4363] pl-9 pr-3.5 py-2 text-xs text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#081121] border border-[#223654] self-start">
              {(
                [
                  { id: "ALL", label: "All" },
                  { id: "HIGH_CRITICAL", label: "High / Critical" },
                  { id: "MEDIUM", label: "Medium" },
                  { id: "LOW", label: "Low" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRiskFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec] ${
                    riskFilter === tab.id
                      ? "bg-[#1a3457] text-[#55d9ec]"
                      : "text-[#9bb0cc] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => downloadJson(history, "scamshield-history.json")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1c2f4b] hover:bg-[#243d61] border border-[#2f496e] text-xs font-semibold text-[#e9f3ff] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec]"
          >
            <Download className="w-3.5 h-3.5 text-[#55d9ec]" />
            <span>Export JSON</span>
          </button>
        </div>

        <div className="overflow-x-auto mt-2">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#223654] text-[#8ba4c4]">
                <th className="py-3 pr-4 font-semibold tracking-wider">TYPE</th>
                <th className="py-3 pr-4 font-semibold tracking-wider">ITEM</th>
                <th className="py-3 pr-4 font-semibold tracking-wider">RISK</th>
                <th className="py-3 pr-4 font-semibold tracking-wider text-right">
                  SCORE
                </th>
                <th className="py-3 font-semibold tracking-wider text-right">
                  DATE
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c2d47]">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={5} className="py-3.5">
                      <div className="h-4 bg-[#172842] rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filtered.length > 0 ? (
                filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-[#14243d]/60 transition-colors"
                  >
                    <td className="py-3 pr-4 font-medium text-[#dce9fa] whitespace-nowrap">
                      {entry.type}
                    </td>
                    <td className="py-3 pr-4 text-[#c5d4e9] max-w-md truncate">
                      {entry.item}
                    </td>
                    <td
                      className={`py-3 pr-4 font-mono font-bold whitespace-nowrap ${riskColorClass(
                        entry.level
                      )}`}
                    >
                      {entry.level}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-right text-[#edf5ff] whitespace-nowrap">
                      {entry.score}/100
                    </td>
                    <td className="py-3 font-mono tabular-nums text-right text-[#8ba4c4] whitespace-nowrap">
                      {new Date(entry.date).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center">
                    <div className="text-sm text-[#9bb0cc]">
                      {history.length === 0
                        ? "No scans recorded yet. Run a message, URL, payment, or email check to populate your activity log."
                        : "No scan records match your current search or risk filter."}
                    </div>
                    {history.length === 0 && (
                      <button
                        type="button"
                        onClick={() => onNavigate("scanner")}
                        className="mt-4 px-4 py-2 rounded-lg bg-[#55d9ec] hover:bg-[#6be3f4] text-[#061326] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Run First Scan
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {history.length > 0 && (
          <div className="mt-5 pt-4 border-t border-[#223654] flex flex-wrap items-center gap-3">
            {!confirmingClear ? (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#471d2c] hover:bg-[#5c2539] border border-[#733248] text-xs font-bold text-[#ffe0e6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8da1]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear all history</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-medium text-[#ffc2cd]">
                  Delete all {history.length} saved scan records?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  disabled={isClearing}
                  className="px-3.5 py-2 rounded-lg bg-[#d63b5a] hover:bg-[#e44b6a] disabled:opacity-60 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isClearing ? "Deleting..." : "Confirm delete"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="px-3.5 py-2 rounded-lg bg-[#1c2f4b] hover:bg-[#243d61] border border-[#2f496e] text-xs font-semibold text-[#e9f3ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
