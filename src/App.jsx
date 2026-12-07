import React, { useState, useEffect, useMemo } from "react";
import {
  Home,
  Wallet,
  PiggyBank,
  Settings,
  BarChart3,
  Plus,
  Minus,
  ArrowLeftRight,
  Trash2,
  Edit3,
  Check,
  X,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  Download,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "my_money_mood_public_v2";

const DEFAULT_DATA = {
  profile: {
    name: "Teman Moody",
    weeklyBudget: 250000,
  },
  accounts: [
    { id: "acc-cash", name: "Dompet / Tunai", balance: 0, color: "#FFB703" },
    { id: "acc-bank", name: "Rekening Bank", balance: 0, color: "#FF5A4E" },
  ],
  transactions: [],
  goals: [],
};

const EXPENSE_CATEGORIES = [
  "Makan & Minum",
  "Transportasi",
  "Belanja",
  "Tagihan & Kuota",
  "Hiburan",
  "Pendidikan / Kerja",
  "Lainnya",
];

const INCOME_CATEGORIES = [
  "Gaji / Uang Saku",
  "Bonus / Proyek",
  "Hadiah",
  "Lainnya",
];

const CATEGORY_COLORS = [
  "#FF5A4E",
  "#FFB703",
  "#2EC4B6",
  "#4ADE80",
  "#A855F7",
  "#38BDF8",
  "#FB7185",
];

const formatRp = (num) => {
  const n = Number(num) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
};

function playPopSound(level = 1) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    if (level >= 4) {
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.16);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else {
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (e) {}
}

function getFinancialLevel(pct) {
  if (pct < 50) {
    return {
      level: 1,
      badge: "LEVEL 1 • AMAN BANGET",
      color: "#4ADE80",
      cardBg: "#2E7D7B",
      defaultFace: "starry",
      defaultQuote: "Keuanganmu super aman! Pertahankan ritme hematnya ya ✨",
      tapReactions: [
        { face: "starry", quote: "Keren banget! Dompet aman, hati ikut tenang 🤩✨" },
        { face: "wink", quote: "Hehe, sisihkan sedikit ke Tabungan yuk biar makin cuan 😉" },
        { face: "laugh", quote: "Wkwk geli tau! Seneng banget liat pengeluaranmu rapi 😆" },
      ],
    };
  }
  if (pct < 75) {
    return {
      level: 2,
      badge: "LEVEL 2 • MULAI WASPADA",
      color: "#38BDF8",
      cardBg: "#375684",
      defaultFace: "calm",
      defaultQuote: "Sudah lewat setengah budget. Tetap ingat batas harianmu ya 👀",
      tapReactions: [
        { face: "wink", quote: "Masih aman kok, tapi jangan gampang tergoda diskon ya 😉" },
        { face: "blush", quote: "Makasih udah dielus~ Yuk cek lagi sisa jatah harianmu 😳" },
        { face: "calm", quote: "Sebelum jajan, tanya dulu: ini butuh atau cuma pengen? 🌿" },
      ],
    };
  }
  if (pct < 90) {
    return {
      level: 3,
      badge: "LEVEL 3 • HATI-HATI!",
      color: "#FACC15",
      cardBg: "#854D0E",
      defaultFace: "surprised",
      defaultQuote: "Lampu kuning! Budget mingguanmu tinggal sedikit lagi nih ⚠️",
      tapReactions: [
        { face: "surprised", quote: "Eh?! Tahan dulu jajan boba/kopinya minggu ini ya! 😮" },
        { face: "worried", quote: "Hati-hati ya, fokus buat kebutuhan pokok dulu sampai akhir minggu 🙏" },
        { face: "blush", quote: "Aku ingetin karena sayang sama dompetmu tau~ 💗" },
      ],
    };
  }
  if (pct < 100) {
    return {
      level: 4,
      badge: "LEVEL 4 • KRITIS!",
      color: "#FB923C",
      cardBg: "#9A3412",
      defaultFace: "worried",
      defaultQuote: "Hampir tembus batas! Mode hemat ketat diaktifkan 🚨",
      tapReactions: [
        { face: "worried", quote: "Dikit lagi jebol nih! Masak atau bawa bekal dulu yuk 😣" },
        { face: "surprised", quote: "Stop buka e-commerce dulu ya, bahaya! 🛒🚫" },
        { face: "dizzy", quote: "Deg-degan banget liat sisa budget minggu ini 😵‍💫" },
      ],
    };
  }
  return {
    level: 5,
    badge: "LEVEL 5 • OVERBUDGET!",
    color: "#FF5A4E",
    cardBg: "#881337",
    defaultFace: "dizzy",
    defaultQuote: "Waduh, budget mingguan sudah terlewat! Saatnya evaluasi di Recap 😵‍💫",
    tapReactions: [
      { face: "dizzy", quote: "Ampuuun dompet kita udah teriak minta istirahat! 😵‍💫💸" },
      { face: "worried", quote: "Nggak apa-apa, yuk cek tab Recap biar minggu depan lebih aman 🫂" },
      { face: "surprised", quote: "Puasa jajan dulu sampai minggu baru dimulai ya! 🚫" },
    ],
  };
}

function NikotoMascot({ face, isBouncing, onTap }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Sentuh Maskot"
      className={`relative select-none focus:outline-none transition-transform duration-200 active:scale-90 ${
        isBouncing ? "scale-115" : "hover:scale-105 nikoto-float"
      }`}
    >
      <svg
        width="108"
        height="108"
        viewBox="0 0 130 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_8px_14px_rgba(0,0,0,0.28)]"
      >
        <defs>
          <linearGradient id="nikotoBody" x1="20" y1="15" x2="110" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE066" />
            <stop offset="55%" stopColor="#FFB02E" />
            <stop offset="100%" stopColor="#FF6B4A" />
          </linearGradient>
          <linearGradient id="nikotoBlush" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF2E93" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FF758F" stopOpacity="0.18" />
          </linearGradient>
          <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </radialGradient>
        </defs>

        <path d="M16 26 L18 31 L23 33 L18 35 L16 40 L14 35 L9 33 L14 31 Z" fill="#FFE066" />
        <path d="M114 20 L115.5 24 L119.5 25.5 L115.5 27 L114 31 L112.5 27 L108.5 25.5 L112.5 24 Z" fill="#38BDF8" />

        <path
          d="M65 14 C73 14, 79 26, 88 26 C98 26, 108 20, 110 30 C112 40, 102 52, 106 62 C112 72, 120 79, 114 90 C108 101, 92 104, 82 108 C72 112, 58 112, 48 108 C38 104, 22 101, 16 90 C10 79, 18 72, 24 62 C28 52, 18 40, 20 30 C22 20, 32 26, 42 26 C51 26, 57 14, 65 14 Z"
          fill="url(#nikotoBody)"
        />

        <ellipse cx="36" cy="76" rx={face === "blush" ? "13" : "9"} ry={face === "blush" ? "8" : "5.5"} fill="url(#nikotoBlush)" />
        <ellipse cx="94" cy="76" rx={face === "blush" ? "13" : "9"} ry={face === "blush" ? "8" : "5.5"} fill="url(#nikotoBlush)" />

        <path d={face === "worried" ? "M35 52 Q44 47 51 54" : "M36 49 Q45 44 53 48"} stroke="#2A0845" strokeWidth="3" strokeLinecap="round" />
        <path d={face === "worried" ? "M95 52 Q86 47 79 54" : "M94 49 Q85 44 77 48"} stroke="#2A0845" strokeWidth="3" strokeLinecap="round" />

        {(face === "calm" || face === "blush" || face === "worried") && (
          <>
            <path d="M35 61 Q45 52 55 61 Q45 69 35 61 Z" fill="#FFFFFF" />
            <circle cx="45" cy="61" r="6" fill="url(#eyeGlow)" />
            <path d="M45 56 L46.3 59.7 L50 61 L46.3 62.3 L45 66 L43.7 62.3 L40 61 L43.7 59.7 Z" fill="#FFFFFF" />
            <path d="M34 61 Q45 51 56 61" stroke="#2A0845" strokeWidth="3" strokeLinecap="round" />

            <path d="M75 61 Q85 52 95 61 Q85 69 75 61 Z" fill="#FFFFFF" />
            <circle cx="85" cy="61" r="6" fill="url(#eyeGlow)" />
            <path d="M85 56 L86.3 59.7 L90 61 L86.3 62.3 L85 66 L83.7 62.3 L80 61 L83.7 59.7 Z" fill="#FFFFFF" />
            <path d="M74 61 Q85 51 96 61" stroke="#2A0845" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {face === "wink" && (
          <>
            <path d="M35 61 Q45 52 55 61 Q45 69 35 61 Z" fill="#FFFFFF" />
            <circle cx="45" cy="61" r="6" fill="url(#eyeGlow)" />
            <path d="M45 56 L46.3 59.7 L50 61 L46.3 62.3 L45 66 L43.7 62.3 L40 61 L43.7 59.7 Z" fill="#FFFFFF" />
            <path d="M34 61 Q45 51 56 61" stroke="#2A0845" strokeWidth="3" strokeLinecap="round" />
            <path d="M76 62 Q85 55 94 62" stroke="#2A0845" strokeWidth="3.4" strokeLinecap="round" />
          </>
        )}

        {face === "laugh" && (
          <>
            <path d="M36 62 Q45 53 54 62" stroke="#2A0845" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M76 62 Q85 53 94 62" stroke="#2A0845" strokeWidth="3.4" strokeLinecap="round" />
          </>
        )}

        {face === "surprised" && (
          <>
            <circle cx="45" cy="61" r="8.5" fill="#FFFFFF" stroke="#2A0845" strokeWidth="2.5" />
            <circle cx="45" cy="61" r="4.5" fill="#FF2E93" />
            <circle cx="43.5" cy="59.5" r="1.8" fill="#FFFFFF" />
            <circle cx="85" cy="61" r="8.5" fill="#FFFFFF" stroke="#2A0845" strokeWidth="2.5" />
            <circle cx="85" cy="61" r="4.5" fill="#FF2E93" />
            <circle cx="83.5" cy="59.5" r="1.8" fill="#FFFFFF" />
          </>
        )}

        {face === "starry" && (
          <>
            <path d="M45 51 L48 58 L55 61 L48 64 L45 71 L42 64 L35 61 L42 58 Z" fill="#FF2E93" />
            <path d="M85 51 L88 58 L95 61 L88 64 L85 71 L82 64 L75 61 L82 58 Z" fill="#06B6D4" />
          </>
        )}

        {face === "dizzy" && (
          <>
            <path d="M39 56 L51 66 M51 56 L39 66" stroke="#2A0845" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M79 56 L91 66 M91 56 L79 66" stroke="#2A0845" strokeWidth="3.2" strokeLinecap="round" />
          </>
        )}

        <circle cx="41" cy="72" r="2" fill="#2A0845" />
        <circle cx="89" cy="72" r="2" fill="#2A0845" />

        {face === "laugh" ? (
          <path d="M55 75 Q65 89 75 75 Z" fill="#FF2E93" stroke="#2A0845" strokeWidth="2.4" strokeLinejoin="round" />
        ) : face === "surprised" ? (
          <ellipse cx="65" cy="80" rx="5" ry="6" fill="#FF2E93" stroke="#2A0845" strokeWidth="2.4" />
        ) : face === "worried" || face === "dizzy" ? (
          <path d="M58 82 Q65 76 72 82" stroke="#2A0845" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path
