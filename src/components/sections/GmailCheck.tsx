import { useState } from "react";
import type { AppSettings, ScanResult } from "../../types";
import { ScanResultCard } from "../ScanResultCard";

interface GmailCheckProps {
  settings: AppSettings;
  onScan: (
    text: string,
    type: "message" | "url",
    category: string
  ) => Promise<ScanResult>;
}

export function GmailCheck({ settings, onScan }: GmailCheckProps) {
  const [sender, setSender] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  async function handleCheck() {
    if (!sender.trim() && !subject.trim() && !body.trim()) {
      setError("Enter email details to check for phishing.");
      return;
    }

    let combined = [sender, subject, body].filter((v) => v.trim()).join(" ");
    if (
      sender.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sender.trim())
    ) {
      combined += " suspicious sender address";
    }

    setError(null);
    setIsChecking(true);
    try {
      const outcome = await onScan(combined, "message", "Gmail check");
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Email check failed.");
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Email Security
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Gmail Check
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Paste sender, subject and email body to check common phishing indicators.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-5 items-start">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">Analyse an email</h2>

          <div className="space-y-4 mt-4">
            <div>
              <label
                htmlFor="gmail-sender"
                className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
              >
                Sender email address
              </label>
              <input
                id="gmail-sender"
                type="text"
                value={sender}
                onChange={(e) => {
                  setSender(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="sender@example.com"
                className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
              />
            </div>

            <div>
              <label
                htmlFor="gmail-subject"
                className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
              >
                Subject
              </label>
              <input
                id="gmail-subject"
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Urgent: Verify your account"
                className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
              />
            </div>

            <div>
              <label
                htmlFor="gmail-body"
                className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
              >
                Email body
              </label>
              <textarea
                id="gmail-body"
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  if (error) setError(null);
                }}
                rows={5}
                placeholder="Paste email content..."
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
              onClick={handleCheck}
              disabled={isChecking}
              className="px-4 py-2.5 rounded-lg bg-[#55d9ec] hover:bg-[#6be3f4] disabled:opacity-60 text-[#061326] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isChecking ? "Checking..." : "Check email for phishing"}
            </button>
          </div>

          <ScanResultCard result={result} emphasiseHighRisk={settings.high} />
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">How to use</h2>
          <ol className="list-decimal pl-5 mt-3.5 space-y-2 text-sm text-[#c6d6eb]">
            <li>Open the suspicious email in Gmail.</li>
            <li>Copy sender, subject and body.</li>
            <li>Paste details here and analyse.</li>
            <li>Review the result and recommendations.</li>
          </ol>

          <div className="mt-5 px-4 py-3 rounded-lg bg-[#272118] border border-[#6a542f] text-xs text-[#ffe0a4] leading-relaxed">
            This version does not connect to your Gmail inbox. Never paste passwords, OTPs or confidential data.
          </div>
        </div>
      </div>
    </section>
  );
}
