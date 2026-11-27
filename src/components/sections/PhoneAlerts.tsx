import { Bell } from "lucide-react";
import { useState } from "react";
import type { AppSettings, ScanResult } from "../../types";
import { ScanResultCard } from "../ScanResultCard";

interface PhoneAlertsProps {
  settings: AppSettings;
  onScan: (
    text: string,
    type: "message" | "url",
    category: string
  ) => Promise<ScanResult>;
  onSaveSettings: (next: AppSettings) => Promise<void>;
}

export function PhoneAlerts({
  settings,
  onScan,
  onSaveSettings,
}: PhoneAlertsProps) {
  const [phoneNo, setPhoneNo] = useState("");
  const [callText, setCallText] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const [reminders, setReminders] = useState(settings.reminders);
  const [highAlerts, setHighAlerts] = useState(settings.high);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [notifStatus, setNotifStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleCallCheck() {
    if (!phoneNo.trim() && !callText.trim()) {
      setError("Enter a phone number or call description.");
      return;
    }

    let combined = [phoneNo, callText].filter((v) => v.trim()).join(" ");
    if (/police|arrest|cbi|customs|parcel|sim blocked|digital arrest/i.test(combined)) {
      combined += " digital arrest authority impersonation";
    }

    setError(null);
    setIsChecking(true);
    try {
      const outcome = await onScan(combined, "message", "Phone review");
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Call review failed.");
    } finally {
      setIsChecking(false);
    }
  }

  async function handleSavePreferences() {
    setIsSaving(true);
    setSavedNotice(null);
    try {
      await onSaveSettings({
        ...settings,
        reminders,
        high: highAlerts,
      });
      setSavedNotice("Saved to server.");
    } catch (err) {
      setSavedNotice(
        err instanceof Error ? err.message : "Failed to save preferences."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleEnableNotifications() {
    if (!("Notification" in window)) {
      setNotifStatus("Browser notifications are not supported in this context.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setNotifStatus(`Notification permission: ${permission}`);
    } catch {
      setNotifStatus("Unable to request browser notification permission.");
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Call &amp; Message Safety
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Phone &amp; Alerts
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Review a suspicious call and configure in-app alert preferences.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-5 items-start">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Review a suspicious call
          </h2>

          <div className="space-y-4 mt-4">
            <div>
              <label
                htmlFor="pa-phone"
                className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
              >
                Phone number
              </label>
              <input
                id="pa-phone"
                type="tel"
                value={phoneNo}
                onChange={(e) => {
                  setPhoneNo(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="+91 98765 43210"
                className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 font-mono text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
              />
            </div>

            <div>
              <label
                htmlFor="pa-call"
                className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
              >
                What did the caller say?
              </label>
              <textarea
                id="pa-call"
                value={callText}
                onChange={(e) => {
                  setCallText(e.target.value);
                  if (error) setError(null);
                }}
                rows={4}
                placeholder="Caller says my bank account will be blocked unless I share an OTP..."
                className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-3 text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec] resize-y"
              />
            </div>
          </div>

          {error && (
            <p className="mt-3 text-xs font-medium text-[#ff94a4]" role="alert">
              {error}
            </p>
          )}

          <div className="mt-4">
            <button
              type="button"
              onClick={handleCallCheck}
              disabled={isChecking}
              className="px-4 py-2.5 rounded-lg bg-[#55d9ec] hover:bg-[#6be3f4] disabled:opacity-60 text-[#061326] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isChecking ? "Analysing..." : "Analyse call warning signs"}
            </button>
          </div>

          <ScanResultCard result={result} emphasiseHighRisk={settings.high} />
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Alert preferences
          </h2>

          <div className="divide-y divide-[#223654]">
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
              <span>Show in-app safety reminders</span>
            </label>

            <label className="flex items-center gap-3 py-3 text-sm text-[#dce9fa] cursor-pointer">
              <input
                type="checkbox"
                checked={highAlerts}
                onChange={(e) => {
                  setHighAlerts(e.target.checked);
                  setSavedNotice(null);
                }}
                className="w-4 h-4 accent-[#55d9ec] rounded"
              />
              <span>Emphasise high-risk alerts</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleSavePreferences}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-lg bg-[#55d9ec] hover:bg-[#6be3f4] disabled:opacity-60 text-[#061326] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isSaving ? "Saving..." : "Save preferences"}
            </button>

            <button
              type="button"
              onClick={handleEnableNotifications}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1c2f4b] hover:bg-[#243d61] border border-[#2f496e] text-[#e9f3ff] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec]"
            >
              <Bell className="w-3.5 h-3.5 text-[#55d9ec]" />
              <span>Enable browser notifications</span>
            </button>
          </div>

          {savedNotice && (
            <p className="text-xs font-medium text-[#58e3b0]">{savedNotice}</p>
          )}
          {notifStatus && (
            <p className="text-xs font-medium text-[#9bb0cc]">{notifStatus}</p>
          )}

          <div className="px-4 py-3 rounded-lg bg-[#272118] border border-[#6a542f] text-xs text-[#ffe0a4] leading-relaxed">
            Browsers cannot monitor calls or SMS from this web app. Notifications require browser permission and an open/installed app context.
          </div>
        </div>
      </div>
    </section>
  );
}
