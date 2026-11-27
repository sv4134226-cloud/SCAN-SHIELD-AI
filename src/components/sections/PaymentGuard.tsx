import { useState } from "react";
import type { AppSettings, ScanResult } from "../../types";
import { ScanResultCard } from "../ScanResultCard";

interface PaymentGuardProps {
  settings: AppSettings;
  onScan: (
    text: string,
    type: "message" | "url",
    category: string
  ) => Promise<ScanResult>;
}

export function PaymentGuard({ settings, onScan }: PaymentGuardProps) {
  const [payee, setPayee] = useState("");
  const [upi, setUpi] = useState("");
  const [amount, setAmount] = useState("");
  const [details, setDetails] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  async function handleCheck() {
    let combined = [payee, upi, details].filter((v) => v.trim()).join(" ");
    if (!combined.trim() && !amount.trim()) {
      setError("Enter recipient details or payment request text to check.");
      return;
    }

    if (/upi pin|enter pin to receive|scan.*qr.*receive|refund.*qr/i.test(combined)) {
      combined += " UPI PIN requested to receive refund";
    }
    if (/advance fee|processing fee|registration fee/i.test(combined)) {
      combined += " processing fee requested";
    }
    if (Number(amount) > 50000) {
      combined += " large amount payment";
    }

    setError(null);
    setIsChecking(true);
    try {
      const outcome = await onScan(combined, "message", "Payment review");
      setResult(outcome);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment check failed.");
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Transaction Safety
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Payment Guard
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Review payment requests for common fraud signals. This app does not initiate or verify bank transfers.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-5 items-start">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Check a payment request
          </h2>

          <div className="space-y-4 mt-4">
            <div>
              <label
                htmlFor="pg-payee"
                className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
              >
                Payee / recipient
              </label>
              <input
                id="pg-payee"
                type="text"
                value={payee}
                onChange={(e) => setPayee(e.target.value)}
                placeholder="Recipient name"
                className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pg-upi"
                  className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
                >
                  UPI ID (optional)
                </label>
                <input
                  id="pg-upi"
                  type="text"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  placeholder="name@bank"
                  className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
                />
              </div>

              <div>
                <label
                  htmlFor="pg-amount"
                  className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
                >
                  Amount (INR)
                </label>
                <input
                  id="pg-amount"
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="2500"
                  className="w-full rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 font-mono tabular-nums text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pg-details"
                className="block text-xs font-semibold text-[#c5d4e9] mb-1.5"
              >
                Payment request details
              </label>
              <textarea
                id="pg-details"
                value={details}
                onChange={(e) => {
                  setDetails(e.target.value);
                  if (error) setError(null);
                }}
                rows={4}
                placeholder="Paste the request or describe what you were asked to do..."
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
              {isChecking ? "Checking..." : "Check payment risk"}
            </button>
          </div>

          <ScanResultCard result={result} emphasiseHighRisk={settings.high} />
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">
            Payment safety rules
          </h2>
          <ul className="list-disc pl-5 mt-3.5 space-y-2 text-sm text-[#c6d6eb]">
            <li>Never enter your UPI PIN to receive money.</li>
            <li>Do not scan unknown QR codes for refunds.</li>
            <li>Verify the recipient name in your payment app.</li>
            <li>Reject screen-sharing requests.</li>
            <li>Be wary of advance fees and guaranteed returns.</li>
          </ul>

          {settings.reminders && (
            <div className="mt-5 px-4 py-3 rounded-lg bg-[#272118] border border-[#6a542f] text-xs text-[#ffe0a4] leading-relaxed">
              The app cannot validate whether a UPI ID or bank account is genuine.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
