import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import type { ScanResult } from "../types";

interface ScanResultCardProps {
  result: ScanResult | null;
  emphasiseHighRisk: boolean;
}

export function ScanResultCard({
  result,
  emphasiseHighRisk,
}: ScanResultCardProps) {
  if (!result) return null;

  const isHighOrCritical = result.level === "HIGH" || result.level === "CRITICAL";
  const isMedium = result.level === "MEDIUM";

  const barColor =
    result.score >= 60
      ? "bg-[#f0526c]"
      : result.score >= 30
      ? "bg-[#f5b041]"
      : "bg-[#34c995]";

  const statusTextColor = isHighOrCritical
    ? "text-[#ff8da1]"
    : isMedium
    ? "text-[#ffd079]"
    : "text-[#58e3b0]";

  const StatusIcon = isHighOrCritical
    ? ShieldAlert
    : isMedium
    ? AlertTriangle
    : CheckCircle2;

  return (
    <div
      className={`mt-6 pt-5 border-t transition-colors ${
        emphasiseHighRisk && isHighOrCritical
          ? "border-[#f0526c]/60"
          : "border-[#223654]"
      }`}
    >
      {emphasiseHighRisk && isHighOrCritical && (
        <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#3b1826] border border-[#7c2c44] text-xs font-medium text-[#ffc2cd]">
          High-risk indicators detected. Pause before replying, clicking links, or sending funds.
        </div>
      )}

      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[#8ba4c4]">
            Risk Score
          </div>
          <div className="mt-0.5 font-mono text-3xl font-bold tabular-nums text-[#edf5ff]">
            {result.score}
            <span className="text-base font-medium text-[#7d95b5]">/100</span>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wide ${statusTextColor}`}
        >
          <StatusIcon className="w-4 h-4 shrink-0" />
          <span>{result.level} RISK</span>
        </div>
      </div>

      <div className="w-full h-2 bg-[#1c2f4a] rounded-md overflow-hidden my-3.5">
        <div
          className={`h-full transition-all duration-200 ${barColor}`}
          style={{ width: `${result.score}%` }}
        />
      </div>

      <div className="space-y-4 mt-4">
        <div>
          <h3 className="text-xs font-bold tracking-wide text-[#edf5ff] mb-1.5">
            Detected indicators
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-[#c6d6eb]">
            {result.findings.map((finding, idx) => (
              <li key={idx}>{finding}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-wide text-[#edf5ff] mb-1.5">
            Recommended actions
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-[#c6d6eb]">
            {result.tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
