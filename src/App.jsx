import React, { useState, useEffect, useMemo } from "react";
import {
  Home,
  Wallet,
  PiggyBank,
  Settings,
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
} from "lucide-react";

const STORAGE_KEY = "my_money_mood_public_v2";

const DEFAULT_DATA = {
  profile: {
    name: "Teman Moody",
    weeklyBudget: 250000,
  },
  accounts: [
    { id: "acc-cash", name: "Dompet / Tunai", balance: 0, color: "#D1FAE5" },
    { id: "acc-bank", name: "Rekening Bank", balance: 0, color: "#E0E7FF" },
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

const MOODY_REACTIONS = [
  {
    face: "wink",
    quote: "Hehe, semangat ya hari ini! 😉✨",
    bg: "#F3E8FF",
  },
  {
    face: "laugh",
    quote: "Wkwk geli tau dipencet terus! 😆",
    bg: "#FEF3C7",
  },
  {
    face: "blush",
    quote: "Ih jadi salting deh dielus-elus~ 😳💗",
    bg: "#FCE7F3",
  },
  {
    face: "surprised",
    quote: "Eh?! Jangan lupa catat jajan ya! 😮",
    bg: "#E0F2FE",
  },
  {
    face: "starry",
    quote: "Keren banget! Yuk wujudkan targetmu! 🤩⭐",
    bg: "#DCFCE7",
  },
  {
    face: "dizzy",
    quote: "Ampuuun pusing muter-muter nih! 😵‍💫",
    bg: "#FFE4E6",
  },
];

const formatRp = (num) => {
  const n = Number(num) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
};

function playPopSound(isDizzy = false) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    if (isDizzy) {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.2);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } else {
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(740, now + 0.09);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (e) {}
}

function MoodyMascot({ face, isBouncing, onTap }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Sentuh Moody"
      className={`relative select-none focus:outline-none transition-transform duration-200 active:scale-90 ${
        isBouncing ? "scale-110" : "hover:scale-105"
      }`}
    >
      <svg
        width="108"
        height="108"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-sm"
      >
        {/* Daun di kepala */}
        <path
          d="M60 22 C56 10, 42 8, 44 18 C46 24, 56 24, 60 22 Z"
          fill="#86EFAC"
          stroke="#4ADE80"
          strokeWidth="2.5"
        />
        <path
          d="M60 22 C64 10, 78 8, 76 18 C74 24, 64 24, 60 22 Z"
          fill="#A7F3D0"
          stroke="#4ADE80"
          strokeWidth="2.5"
        />

        {/* Badan Mochi */}
        <rect
          x="18"
          y="22"
          width="84"
          height="82"
          rx="40"
          fill="#FFFFFF"
          stroke="#C4B5FD"
          strokeWidth="4.5"
        />

        {/* Tangan kecil */}
        <ellipse
          cx="18"
          cy="68"
          rx="7"
          ry="5"
          fill="#FFFFFF"
          stroke="#C4B5FD"
          strokeWidth="3.5"
        />
        <ellipse
          cx="102"
          cy="68"
          rx="7"
          ry="5"
          fill="#FFFFFF"
          stroke="#C4B5FD"
          strokeWidth="3.5"
        />

        {/* Pipi merona */}
        <ellipse
          cx="36"
          cy="70"
          rx={face === "blush" ? "10" : "7"}
          ry={face === "blush" ? "6" : "4.5"}
          fill={face === "blush" ? "#F472B6" : "#FBCFE8"}
          opacity={face === "blush" ? "0.85" : "0.9"}
        />
        <ellipse
          cx="84"
          cy="70"
          rx={face === "blush" ? "10" : "7"}
          ry={face === "blush" ? "6" : "4.5"}
          fill={face === "blush" ? "#F472B6" : "#FBCFE8"}
          opacity={face === "blush" ? "0.85" : "0.9"}
        />

        {/* EKSPESI WAJAH */}
        {face === "calm" && (
          <>
            <circle cx="44" cy="58" r="4.5" fill="#4C3F78" />
            <circle cx="42.5" cy="56.5" r="1.5" fill="#FFFFFF" />
            <circle cx="76" cy="58" r="4.5" fill="#4C3F78" />
            <circle cx="74.5" cy="56.5" r="1.5" fill="#FFFFFF" />
            <path
              d="M54 68 Q60 74 66 68"
              stroke="#4C3F78"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {face === "wink" && (
          <>
            <circle cx="44" cy="58" r="4.5" fill="#4C3F78" />
            <circle cx="42.5" cy="56.5" r="1.5" fill="#FFFFFF" />
            <path
              d="M70 58 Q76 52 82 58"
              stroke="#4C3F78"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M53 67 Q60 76 67 67"
              stroke="#4C3F78"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {face === "laugh" && (
          <>
            <path
              d="M38 59 Q44 51 50 59"
              stroke="#4C3F78"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M70 59 Q76 51 82 59"
              stroke="#4C3F78"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M50 66 Q60 80 70 66 Z"
              fill="#F472B6"
              stroke="#4C3F78"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </>
        )}

        {face === "blush" && (
          <>
            <circle cx="44" cy="59" r="4.8" fill="#4C3F78" />
            <circle cx="42" cy="57" r="1.8" fill="#FFFFFF" />
            <circle cx="76" cy="59" r="4.8" fill="#4C3F78" />
            <circle cx="74" cy="57" r="1.8" fill="#FFFFFF" />
            <path
              d="M53 69 Q56.5 73 60 69 Q63.5 73 67 69"
              stroke="#4C3F78"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        )}

        {face === "surprised" && (
          <>
            <circle cx="44" cy="57" r="6" fill="#4C3F78" />
            <circle cx="42" cy="55" r="2" fill="#FFFFFF" />
            <circle cx="76" cy="57" r="6" fill="#4C3F78" />
            <circle cx="74" cy="55" r="2" fill="#FFFFFF" />
            <circle
              cx="60"
              cy="71"
              r="5"
              fill="#FBCFE8"
              stroke="#4C3F78"
              strokeWidth="2.8"
            />
          </>
        )}

        {face === "starry" && (
          <>
            <path
              d="M44 50 L46 56 L52 57 L47 61 L48 67 L44 63 L40 67 L41 61 L36 57 L42 56 Z"
              fill="#F59E0B"
            />
            <path
              d="M76 50 L78 56 L84 57 L79 61 L80 67 L76 63 L72 67 L73 61 L68 57 L74 56 Z"
              fill="#F59E0B"
            />
            <path
              d="M52 69 Q60 77 68 69"
              stroke="#4C3F78"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {face === "dizzy" && (
          <>
            <path
              d="M39 54 L49 62 M49 54 L39 62"
              stroke="#4C3F78"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M71 54 L81 62 M81 54 L71 62"
              stroke="#4C3F78"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M52 72 Q56 67 60 72 Q64 77 68 72"
              stroke="#4C3F78"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        )}

        {face === "worried" && (
          <>
            <circle cx="44" cy="60" r="4.2" fill="#4C3F78" />
            <circle cx="76" cy="60" r="4.2" fill="#4C3F78" />
            <path
              d="M38 51 L48 54"
              stroke="#4C3F78"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M82 51 L72 54"
              stroke="#4C3F78"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M54 73 Q60 67 66 73"
              stroke="#4C3F78"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </button>
  );
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_DATA;
  });

  const [tab, setTab] = useState("home");
  const [showTxModal, setShowTxModal] = useState(false);
  const [txType, setTxType] = useState("expense");

  // State interaksi Moody
  const [reactionIdx, setReactionIdx] = useState(-1);
  const [isBouncing, setIsBouncing] = useState(false);

  // Form transaksi
  const [txAmount, setTxAmount] = useState("");
  const [txCategory, setTxCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [txAccount, setTxAccount] = useState("");
  const
