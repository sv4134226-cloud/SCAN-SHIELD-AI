import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { AiAssistant } from "./components/sections/AiAssistant";
import { GlobalThreatMap } from "./components/sections/GlobalThreatMap";
import { GmailCheck } from "./components/sections/GmailCheck";
import { OwnerControls } from "./components/sections/OwnerControls";
import { PaymentGuard } from "./components/sections/PaymentGuard";
import { PhoneAlerts } from "./components/sections/PhoneAlerts";
import { SafetyHub } from "./components/sections/SafetyHub";
import { ScanHistory } from "./components/sections/ScanHistory";
import { ThreatScanner } from "./components/sections/ThreatScanner";
import { api, downloadJson } from "./lib/api";
import type {
  AppSettings,
  HistoryItem,
  ScanResult,
  SectionId,
} from "./types";

const DEFAULT_SETTINGS: AppSettings = {
  reminders: true,
  high: true,
  sensitivity: "standard",
};

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>("scanner");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [aiEnabled, setAiEnabled] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const [historyData, settingsData, statusData] = await Promise.all([
        api.getHistory(),
        api.getSettings(),
        api.getStatus(),
      ]);
      setHistory(historyData);
      setSettings(settingsData);
      setAiEnabled(statusData.aiEnabled);
    } catch (err) {
      console.error("Failed to load workspace data:", err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const handleSelectSection = useCallback((section: SectionId) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleScan = useCallback(
    async (text: string, type: "message" | "url", category: string): Promise<ScanResult> => {
      const result = await api.scan({ text, type, category });
      const updatedHistory = await api.getHistory();
      setHistory(updatedHistory);
      return result;
    },
    []
  );

  const handleClearHistory = useCallback(async () => {
    await api.clearHistory();
    setHistory([]);
  }, []);

  const handleSaveSettings = useCallback(async (next: AppSettings) => {
    const saved = await api.saveSettings(next);
    setSettings(saved);
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#08101f] text-[#edf5ff]">
      <Sidebar
        activeSection={activeSection}
        historyCount={history.length}
        onSelectSection={handleSelectSection}
      />

      <main className="flex-1 min-w-0 px-4 py-5 md:px-8 md:py-7 max-w-[1440px] mx-auto w-full flex flex-col">
        <TopBar
          activeSection={activeSection}
          onExportHistory={() =>
            downloadJson(history, "scamshield-history.json")
          }
        />

        <div className="flex-1">
          {activeSection === "scanner" && (
            <ThreatScanner
              history={history}
              settings={settings}
              onScan={handleScan}
            />
          )}
          {activeSection === "payment" && (
            <PaymentGuard settings={settings} onScan={handleScan} />
          )}
          {activeSection === "map" && <GlobalThreatMap />}
          {activeSection === "assistant" && (
            <AiAssistant aiEnabled={aiEnabled} />
          )}
          {activeSection === "gmail" && (
            <GmailCheck settings={settings} onScan={handleScan} />
          )}
          {activeSection === "phone" && (
            <PhoneAlerts
              key={`${settings.reminders}-${settings.high}-${settings.sensitivity}`}
              settings={settings}
              onScan={handleScan}
              onSaveSettings={handleSaveSettings}
            />
          )}
          {activeSection === "history" && (
            <ScanHistory
              history={history}
              isLoading={isLoadingHistory}
              onClearHistory={handleClearHistory}
              onNavigate={handleSelectSection}
            />
          )}
          {activeSection === "safety" && <SafetyHub />}
          {activeSection === "owner" && (
            <OwnerControls
              key={`${settings.reminders}-${settings.high}-${settings.sensitivity}`}
              settings={settings}
              history={history}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </div>

        <footer className="mt-10 pt-5 border-t border-[#1a2b45] text-center text-xs text-[#7188a9]">
          ScamShield AI · Neural Nova · Security prototype
        </footer>
      </main>
    </div>
  );
}
