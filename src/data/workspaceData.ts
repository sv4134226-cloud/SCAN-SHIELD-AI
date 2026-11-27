import type { RegionInfo, SectionId } from "../types";

export const NAV_ITEMS: Array<{
  id: SectionId;
  label: string;
  crumb: string;
}> = [
  { id: "scanner", label: "Threat Scanner", crumb: "Threat Scanner" },
  { id: "payment", label: "Payment Guard", crumb: "Payment Guard" },
  { id: "map", label: "Global Threat Map", crumb: "Global Threat Map" },
  { id: "assistant", label: "AI Assistant", crumb: "AI Assistant" },
  { id: "gmail", label: "Gmail Check", crumb: "Gmail Check" },
  { id: "phone", label: "Phone & Alerts", crumb: "Phone & Alerts" },
  { id: "history", label: "Scan History", crumb: "Scan History" },
  { id: "safety", label: "Safety Hub", crumb: "Safety Hub" },
  { id: "owner", label: "Owner Controls", crumb: "Owner Controls" },
];

export const REGIONS: RegionInfo[] = [
  {
    id: "North America",
    name: "North America",
    alerts: 24,
    topPattern: "Phishing",
    description: "Sample phishing and impersonation indicators.",
    label: "N. AMERICA",
    labelX: 110,
    labelY: 118,
    path: "M65 105L100 65 155 48 205 62 236 96 215 130 185 143 170 183 130 190 102 165 78 154Z",
  },
  {
    id: "South America",
    name: "South America",
    alerts: 11,
    topPattern: "Account takeover",
    description: "Illustrative account-security and payment scam categories.",
    label: "S. AMERICA",
    labelX: 175,
    labelY: 270,
    path: "M185 194L220 207 235 250 222 295 203 342 181 320 176 275 157 238Z",
  },
  {
    id: "Europe",
    name: "Europe",
    alerts: 18,
    topPattern: "Business email fraud",
    description: "Illustrative invoice and business-email compromise patterns.",
    label: "EUROPE",
    labelX: 365,
    labelY: 105,
    path: "M350 93L390 69 431 80 446 111 423 134 392 126 374 151 347 130Z",
  },
  {
    id: "Africa",
    name: "Africa",
    alerts: 9,
    topPattern: "Mobile money fraud",
    description: "Illustrative mobile-payment and impersonation patterns.",
    label: "AFRICA",
    labelX: 405,
    labelY: 205,
    path: "M385 150L438 135 475 158 470 213 441 260 411 247 392 202 365 181Z",
  },
  {
    id: "Asia",
    name: "Asia",
    alerts: 31,
    topPattern: "UPI / payment scams",
    description: "Illustrative phishing, payment and messaging scam categories.",
    label: "ASIA",
    labelX: 535,
    labelY: 120,
    path: "M450 83L505 52 590 65 665 105 685 150 642 179 590 165 557 193 512 167 474 143Z",
  },
  {
    id: "Oceania",
    name: "Oceania",
    alerts: 7,
    topPattern: "Investment bait",
    description: "Illustrative fake investment and account-warning patterns.",
    label: "OCEANIA",
    labelX: 600,
    labelY: 250,
    path: "M580 220L625 207 670 229 654 272 612 282 584 256Z",
  },
];

export const THREAT_CATEGORIES = [
  {
    title: "Phishing",
    summary: "Fake sign-in pages and deceptive messages.",
  },
  {
    title: "Payment fraud",
    summary: "Impersonation and unauthorised transfer requests.",
  },
  {
    title: "Identity abuse",
    summary: "Attempts to obtain personal information.",
  },
];

export const QUICK_QUESTIONS = [
  {
    label: "Someone asked for my OTP",
    prompt: "Someone is asking me to share an OTP. What should I do?",
  },
  {
    label: "How do I check a link?",
    prompt: "How can I check if a link is phishing?",
  },
  {
    label: "I sent money to a scammer",
    prompt: "I sent money to a scammer. What should I do?",
  },
  {
    label: "Caller asks for remote access",
    prompt: "A caller asks me to install a screen sharing app. Is it safe?",
  },
];

export const SAFETY_CHECKLIST_ITEMS = [
  "I never share OTPs, UPI PINs or passwords.",
  "I verify payment requests independently.",
  "I use unique passwords and two-factor authentication.",
  "I avoid unknown APKs, attachments and shortened links.",
  "I keep my phone, browser and apps updated.",
];
