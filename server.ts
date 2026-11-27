import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DATA_PATH = path.resolve(process.cwd(), "data.json");
const IS_PROD = process.env.NODE_ENV === "production";

interface AppSettings {
  reminders: boolean;
  high: boolean;
  sensitivity: "standard" | "strict";
}

interface HistoryEntry {
  id: string;
  type: string;
  item: string;
  score: number;
  level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  date: string;
}

interface StoredData {
  history: HistoryEntry[];
  settings: AppSettings;
}

interface ScanOutcome {
  score: number;
  level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  findings: string[];
  tips: string[];
}

const DEFAULT_SETTINGS: AppSettings = {
  reminders: true,
  high: true,
  sensitivity: "standard",
};

function readData(): StoredData {
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    const history = Array.isArray(parsed.history) ? parsed.history : [];
    const s = parsed.settings ?? DEFAULT_SETTINGS;
    return {
      history,
      settings: {
        reminders: typeof s.reminders === "boolean" ? s.reminders : true,
        high: typeof s.high === "boolean" ? s.high : true,
        sensitivity: s.sensitivity === "strict" ? "strict" : "standard",
      },
    };
  } catch {
    return { history: [], settings: { ...DEFAULT_SETTINGS } };
  }
}

function writeData(data: StoredData): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

const DETECTION_RULES: Array<[RegExp, number, string]> = [
  [
    /urgent|immediately|act now|within \d+ hours|suspended|blocked|account will be closed/i,
    16,
    "Urgency or threat language is used.",
  ],
  [
    /otp|one.time password|password|pin\b|cvv|card number|bank details|upi pin/i,
    28,
    "Sensitive credentials or financial information are requested.",
  ],
  [
    /prize|winner|lottery|claim your reward|free gift|cashback/i,
    15,
    "Prize or reward bait may be used.",
  ],
  [
    /click here|verify now|login now|update kyc|kyc expires|account verification/i,
    14,
    "A link or prompt asks you to verify account information.",
  ],
  [
    /pay now|processing fee|send money|transfer funds|refund pending/i,
    18,
    "The message pressures you to make a payment.",
  ],
  [
    /gift card|crypto|investment guaranteed|double your money/i,
    20,
    "An unusually attractive financial offer appears.",
  ],
  [
    /dear customer|dear user|valued customer/i,
    5,
    "A generic greeting may indicate bulk impersonation.",
  ],
  [
    /screen share|remote access|install anydesk|install quicksupport/i,
    25,
    "The sender requests remote access to your device.",
  ],
];

function scoreResult(
  text: string,
  type: "message" | "url" = "message",
  sensitivity: "standard" | "strict" = "standard"
): ScanOutcome {
  let score = 0;
  const findings: string[] = [];
  const s = String(text || "");

  if (type === "url") {
    let candidate = s.trim();
    if (!/^https?:\/\//i.test(candidate)) {
      candidate = "https://" + candidate;
    }
    try {
      const u = new URL(candidate);
      const h = u.hostname.toLowerCase();
      if (u.protocol !== "https:") {
        score += 18;
        findings.push("The URL does not use HTTPS.");
      }
      if (u.username || u.password) {
        score += 30;
        findings.push("The URL contains embedded login credentials.");
      }
      if (h.startsWith("xn--") || h.includes(".xn--")) {
        score += 25;
        findings.push("The domain uses punycode characters.");
      }
      if ((h.match(/\./g) || []).length >= 3) {
        score += 12;
        findings.push("The domain has an unusually deep subdomain structure.");
      }
      if (h.includes("-") || /\d{4,}/.test(h)) {
        score += 8;
        findings.push("The domain contains unusual hyphens or long number sequences.");
      }
      if (/bit\.ly|tinyurl\.com|t\.co|cutt\.ly|is\.gd|rb\.gy/i.test(h)) {
        score += 25;
        findings.push("A URL shortener hides the final destination.");
      }
      if (/login|verify|secure|bank|wallet|kyc|gift|claim/i.test(h)) {
        score += 12;
        findings.push("The domain uses terms often seen in impersonation links.");
      }
      if (h.length > 35) {
        score += 8;
        findings.push("The hostname is unusually long.");
      }
    } catch {
      score = 55;
      findings.push("The URL is malformed or invalid.");
    }
  } else {
    for (const [re, points, msg] of DETECTION_RULES) {
      if (re.test(s)) {
        score += points;
        findings.push(msg);
      }
    }
    const links = s.match(/(?:https?:\/\/|www\.)[^\s<>"')]+/gi) || [];
    if (links.length) {
      score += 8;
      findings.push("The content contains a website link.");
    }
    if ((s.match(/[!?]/g) || []).length >= 5) {
      score += 5;
      findings.push("Repeated punctuation may be creating pressure.");
    }
  }

  if (sensitivity === "strict" && score > 0) {
    score += 8;
  }
  score = Math.min(100, score);

  const level: ScanOutcome["level"] =
    score >= 85
      ? "CRITICAL"
      : score >= 60
      ? "HIGH"
      : score >= 30
      ? "MEDIUM"
      : "LOW";

  if (!findings.length) {
    findings.push("No common warning patterns were detected by this basic scanner.");
  }

  const tips =
    score >= 60
      ? [
          "Do not click, reply or send money.",
          "Never share OTPs, passwords, PINs or card details.",
          "Block and report the sender.",
          "If money or credentials were shared, contact your bank and report promptly.",
        ]
      : score >= 30
      ? [
          "Do not use links in the message.",
          "Verify the sender through an independently obtained contact method.",
          "Do not provide personal or financial information.",
        ]
      : [
          "No strong warning pattern was detected, but safety is not guaranteed.",
          "Verify important requests through official channels.",
          "Never share OTPs, passwords or PINs.",
        ];

  return { score, level, findings, tips };
}

function addHistory(type: string, item: string, result: ScanOutcome): HistoryEntry {
  const d = readData();
  const entry: HistoryEntry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    type: String(type || "Threat Scanner").slice(0, 48),
    item: String(item || "").trim().slice(0, 140),
    score: result.score,
    level: result.level,
    date: new Date().toISOString(),
  };
  d.history.unshift(entry);
  d.history = d.history.slice(0, 250);
  writeData(d);
  return entry;
}

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

app.use(express.json({ limit: "1mb" }));

app.get("/api/status", (_req, res) => {
  res.json({
    ok: true,
    aiEnabled: Boolean(process.env.GEMINI_API_KEY),
    historyCount: readData().history.length,
  });
});

app.get("/api/history", (_req, res) => {
  res.json(readData().history);
});

app.delete("/api/history", (_req, res) => {
  const d = readData();
  d.history = [];
  writeData(d);
  res.json({ ok: true });
});

app.get("/api/settings", (_req, res) => {
  res.json(readData().settings);
});

app.put("/api/settings", (req, res) => {
  const d = readData();
  const s = (req.body ?? {}) as Partial<AppSettings>;
  d.settings = {
    reminders: Boolean(s.reminders),
    high: Boolean(s.high),
    sensitivity: s.sensitivity === "strict" ? "strict" : "standard",
  };
  writeData(d);
  res.json(d.settings);
});

app.post("/api/scan", (req, res) => {
  const body = (req.body ?? {}) as {
    text?: unknown;
    type?: unknown;
    category?: unknown;
  };
  const text = String(body.text ?? "").trim();
  if (!text) {
    res.status(400).json({ error: "Please enter content to analyse." });
    return;
  }
  const scanType: "message" | "url" = body.type === "url" ? "url" : "message";
  const category = String(body.category ?? "Threat Scanner").trim() || "Threat Scanner";
  const settings = readData().settings;
  const result = scoreResult(text, scanType, settings.sensitivity);
  const entry = addHistory(category, text, result);
  res.json({ ...result, entry });
});

app.post("/api/assistant", async (req, res) => {
  const body = (req.body ?? {}) as { message?: unknown };
  const q = String(body.message ?? "").trim();
  if (!q) {
    res.status(400).json({ error: "Enter a question." });
    return;
  }

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: q,
        config: {
          systemInstruction:
            "You are ScamShield AI, a careful cybersecurity safety assistant. Give concise, actionable defensive advice. Never ask for OTPs, passwords, PINs or private credentials. For suspected financial cyber fraud in India, advise contacting the bank immediately and calling 1930 promptly, plus reporting at cybercrime.gov.in. Do not claim to have checked a live threat database.",
        },
      });
      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: "AI service returned an empty response." });
        return;
      }
      res.json({ reply, mode: "live-ai" });
      return;
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI provider request failed";
      res.status(502).json({ error: "AI service error: " + message });
      return;
    }
  }

  const s = q.toLowerCase();
  let reply: string;
  if (/otp|pin|password|cvv/.test(s)) {
    reply =
      "Do not share your OTP, UPI PIN, password or CVV with anyone. A genuine bank or support agent should not ask you to disclose these secrets. Stop the conversation and contact the organisation through its official app or number.";
  } else if (/money|paid|sent|transfer|payment|scammer/.test(s)) {
    reply =
      "Contact your bank or payment provider immediately and request that the transaction be flagged. In India, call 1930 promptly and submit a report at cybercrime.gov.in. Keep the transaction ID, time, recipient details and screenshots. Beware of fake recovery agents.";
  } else if (/link|url|website|phish/.test(s)) {
    reply =
      "Do not open the suspicious link. Check the exact domain spelling, avoid shortened links, and visit the organisation by typing its known official address or using its official app. HTTPS alone does not prove a site is legitimate.";
  } else if (/screen|remote|anydesk|install/.test(s)) {
    reply =
      "Do not install remote-access or screen-sharing apps at an unknown caller's request. Never share your screen while using banking or payment apps. End the call and contact the organisation using a trusted number.";
  } else {
    reply =
      "Treat unexpected requests for money, credentials or urgent action with caution. Verify the sender independently, do not click unknown links, and never share OTPs or payment PINs. Paste suspicious content into Threat Scanner for a basic pattern check.";
  }

  res.json({ reply, mode: "built-in-guidance" });
});

async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ScamShield AI running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
