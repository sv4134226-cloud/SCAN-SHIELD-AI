import { Download } from "lucide-react";
import { useState } from "react";
import { downloadJson } from "../../lib/api";
import type { AppSettings, HistoryItem } from "../../types";

interface OwnerControlsProps {
  settings: AppSettings;
  history: HistoryItem[];
  onSaveSettings: (next: AppSettings) => Promise<void>;
}

export function OwnerControls({
  settings,
  history,
  onSaveSettings,
}: OwnerControlsProps) {
  const [reminders, setReminders] = useState(settings.reminders);
  const [high, setHigh] = useState(settings.high);
  const [sensitivity, setSensitivity] = useState<"standard" | "strict">(
    settings.sensitivity
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    setIsSaving(true);
    setSavedNotice(null);
    try {
      await onSaveSettings({
        reminders,
        high,
        sensitivity,
      });
      setSavedNotice("Settings saved.");
    } catch (err) {
      setSavedNotice(
        err instanceof Error ? err.message : "Unable to save settings."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Application Settings
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Owner Controls
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Manage settings and local app data. This is not a secure production administrator console.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Workspace preferences
          </h2>

          <div className="divide-y divide-[#223654] mt-3">
            <label className="flex items-center gap-3 py-3 text-sm text-[#dce9fa] cursor-pointer">
              <input
                type="checkbox"
                checked={reminders}
                onChange={(e) => {
                  setReminders(e.target.checked);
                  setSavedNotice(null);
                }}
                className="w-4 h-4 accent-[#55d9ec] rounded"
              />
              <span>In-app safety reminders</span>
            </label>

            <label className="flex items-center gap-3 py-3 text-sm text-[#dce9fa] cursor-pointer">
              <input
                type="checkbox"
                checked={high}
                onChange={(e) => {
                  setHigh(e.target.checked);
                  setSavedNotice(null);
                }}
                className="w-4 h-4 accent-[#55d9ec] rounded"
              />
              <span>Emphasise high-risk results</span>
            </label>
          </div>

          <div className="mt-4">
            <label
              htmlFor="owner-sensitivity"
              className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
            >
              Risk sensitivity
            </label>
            <select
              id="owner-sensitivity"
              value={sensitivity}
              onChange={(e) => {
                setSensitivity(
                  e.target.value === "strict" ? "strict" : "standard"
                );
                setSavedNotice(null);
              }}
              className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 text-sm text-[#edf5ff] focus:outline-none focus:border-[#55d9ec]"
            >
              <option value="standard">Standard</option>
              <option value="strict">Strict</option>
            </select>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-lg bg-[#55d9ec] hover:bg-[#6be3f4] disabled:opacity-60 text-[#061326] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isSaving ? "Saving..." : "Save settings"}
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-[#58e3b0]">
                {savedNotice}
              </span>
            )}
          </div>
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">Data management</h2>
          <p className="mt-3 text-sm text-[#9bb0cc] leading-relaxed">
            Scan history is stored in the server&apos;s data.json file.
          </p>

          <button
            type="button"
            onClick={() =>
              downloadJson({ history, settings }, "scamshield-backup.json")
            }
            className="inline-flex items-center gap-2 mt-4 px-4 py-2.5 rounded-lg bg-[#1c2f4b] hover:bg-[#243d61] border border-[#2f496e] text-xs font-semibold text-[#e9f3ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec]"
          >
            <Download className="w-3.5 h-3.5 text-[#55d9ec]" />
            <span>Download data backup</span>
          </button>

          <div className="mt-5 px-4 py-3 rounded-lg bg-[#272118] border border-[#6a542f] text-xs text-[#ffe0a4] leading-relaxed">
            For production, add authenticated owner accounts, database backups and audit logging.
          </div>
        </div>
      </div>
    </section>
  );
}
