import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { SAFETY_CHECKLIST_ITEMS } from "../../data/workspaceData";

const STORAGE_KEY = "ss_checks";

export function SafetyHub() {
  const [checked, setChecked] = useState<boolean[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return SAFETY_CHECKLIST_ITEMS.map((_, idx) => Boolean(saved[idx]));
    } catch {
      return SAFETY_CHECKLIST_ITEMS.map(() => false);
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // Ignore storage quota errors
    }
  }, [checked]);

  const completedCount = checked.filter(Boolean).length;
  const totalCount = SAFETY_CHECKLIST_ITEMS.length;

  function toggleItem(index: number) {
    setChecked((prev) => prev.map((val, idx) => (idx === index ? !val : val)));
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Learn &amp; Protect
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Safety Hub
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Practical steps to reduce online scams and protect accounts.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#edf5ff]">
              Personal safety checklist
            </h2>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#55d9ec]">
              {completedCount} of {totalCount} completed
            </span>
          </div>

          <div className="w-full h-1.5 bg-[#1c2f4a] rounded-full overflow-hidden mt-3 mb-2">
            <div
              className="h-full bg-[#34c995] transition-all duration-200"
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>

          <div className="divide-y divide-[#223654] mt-2">
            {SAFETY_CHECKLIST_ITEMS.map((label, idx) => (
              <label
                key={label}
                className="flex items-start gap-3 py-3 text-sm text-[#dce9fa] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked[idx]}
                  onChange={() => toggleItem(idx)}
                  className="mt-0.5 w-4 h-4 accent-[#55d9ec] rounded shrink-0"
                />
                <span className={checked[idx] ? "text-[#9bb0cc] line-through" : ""}>
                  {label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Suspected financial fraud in India?
          </h2>

          <div className="mt-4 font-mono text-5xl font-extrabold tabular-nums text-[#55d9ec]">
            1930
          </div>
          <p className="mt-2 text-sm text-[#9bb0cc] leading-relaxed">
            Contact the cyber financial fraud helpline promptly if you have lost money.
          </p>

          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-[#55d9ec] hover:text-[#86e6f4] transition-colors"
          >
            <span>National Cyber Crime Portal</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <div className="mt-5 px-4 py-3 rounded-lg bg-[#272118] border border-[#6a542f] text-xs text-[#ffe0a4] leading-relaxed">
            Contact your bank immediately. Preserve transaction IDs, messages and screenshots.
          </div>
        </div>
      </div>
    </section>
  );
}
