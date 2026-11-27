import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { AppSettings, HistoryItem, ScanResult } from "../../types";
import { ScanResultCard } from "../ScanResultCard";

interface ThreatScannerProps {
  history: HistoryItem[];
  settings: AppSettings;
  onScan: (
    text: string,
    type: "message" | "url",
    category: string
  ) => Promise<ScanResult>;
}

const SAMPLE_URL = "http://secure-bank-kyc-update.example-login.com/verify";
const SAMPLE_MESSAGE =
  "URGENT! Your bank account will be blocked today. Update KYC immediately and verify your account using this link: http://secure-bank-kyc-update.example-login.com/verify";

export function ThreatScanner({
  history,
  settings,
  onScan,
}: ThreatScannerProps) {
  const [mode, setMode] = useState<"message" | "url">("message");
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const totalScans = history.length;
  const highCriticalCount = history.filter(
    (item) => item.level === "HIGH" || item.level === "CRITICAL"
  ).length;
  const lowRiskCount = history.filter((item) => item.level === "LOW").length;

  async function handleAnalyse() {
    if (!text.trim()) {
      setError("Please enter content to analyse.");
      return;
    }
    setError(null);
    setIsScanning(true);
    try {
      const category = mode === "url" ? "URL scan" : "Threat scan";
      const outcome = await onScan(text, mode, category);
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed.");
    } finally {
      setIsScanning(false);
    }
  }

  function handleModeChange(nextMode: "message" | "url") {
    setMode(nextMode);
    setError(null);
  }

  function handleSample() {
    setError(null);
    setText(mode === "url" ? SAMPLE_URL : SAMPLE_MESSAGE);
  }

  function handleClear() {
    setText("");
    setResult(null);
    setError(null);
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Security Intelligence
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Threat Scanner
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Analyse suspicious SMS messages, emails and website URLs. Review warning signs before interacting.
        </p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5">
          <div className="text-xs font-medium text-[#8ba4c4]">Total scans</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#edf5ff]">
            {totalScans}
          </div>
        </div>
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5">
          <div className="text-xs font-medium text-[#8ba4c4]">High / critical</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#ff8da1]">
            {highCriticalCount}
          </div>
        </div>
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5">
          <div className="text-xs font-medium text-[#8ba4c4]">Low risk</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#58e3b0]">
            {lowRiskCount}
          </div>
        </div>
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5">
          <div className="text-xs font-medium text-[#8ba4c4]">Engine</div>
          <div className="mt-2 text-lg font-bold text-[#55d9ec]">
            {settings.sensitivity === "strict" ? "Rule-based (Strict)" : "Rule-based"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-5 items-start">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Scan suspicious content
          </h2>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#091324] border border-[#223654] mt-4">
            <button
              type="button"
              onClick={() => handleModeChange("message")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec] ${
                mode === "message"
                  ? "bg-[#1a3457] text-[#55d9ec]"
                  : "text-[#9bb0cc] hover:text-white"
              }`}
            >
              Message / Email
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("url")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec] ${
                mode === "url"
                  ? "bg-[#1a3457] text-[#55d9ec]"
                  : "text-[#9bb0cc] hover:text-white"
              }`}
            >
              Website URL
            </button>
          </div>

          <div className="mt-4">
            <label
              htmlFor="scanner-input"
              className="block text-xs font-semibold text-[#c5d4e9] mb-2"
            >
              {mode === "url" ? "Website URL" : "Message or email content"}
            </label>
            <textarea
              id="scanner-input"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              placeholder={
                mode === "url"
                  ? "https://example.com"
                  : "Paste suspicious message here..."
              }
              rows={5}
              className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-3 text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec] resize-y"
            />
          </div>

          {error && (
            <p className="mt-3 text-xs font-medium text-[#ff94a4]" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            <button
              type="button"
              onClick={handleAnalyse}
              disabled={isScanning}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#55d9ec] hover:bg-[#6be3f4] disabled:opacity-60 text-[#061326] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>{isScanning ? "Analysing..." : "Analyse for scams"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleSample}
              className="px-4 py-2.5 rounded-lg bg-[#1c2f4b] hover:bg-[#243d61] border border-[#2f496e] text-[#e9f3ff] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec]"
            >
              Try sample
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2.5 rounded-lg bg-[#1c2f4b] hover:bg-[#243d61] border border-[#2f496e] text-[#e9f3ff] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec]"
            >
              Clear
            </button>
          </div>

          <ScanResultCard
            result={result}
            emphasiseHighRisk={settings.high}
          />
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Detection coverage
          </h2>
          <ul className="list-disc pl-5 mt-3.5 space-y-2 text-sm text-[#c6d6eb]">
            <li>Urgent or threatening language</li>
            <li>OTP, PIN and password requests</li>
            <li>Prize, refund and payment bait</li>
            <li>Shortened or deceptive links</li>
            <li>Suspicious domain structures</li>
            <li>Remote-access requests</li>
          </ul>

          {settings.reminders && (
            <div className="mt-5 px-4 py-3 rounded-lg bg-[#272118] border border-[#6a542f] text-xs text-[#ffe0a4] leading-relaxed">
              A low score does not prove content is safe. Do not open suspicious links to test them.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
