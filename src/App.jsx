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
          <path d="M57 77 Q61 83 65 78 Q69 83 73 77" stroke="#2A0845" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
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
  const [recapPeriod, setRecapPeriod] = useState("week");
  const [showTxModal, setShowTxModal] = useState(false);
  const [txType, setTxType] = useState("expense");

  const [tapStep, setTapStep] = useState(-1);
  const [isBouncing, setIsBouncing] = useState(false);

  const [txAmount, setTxAmount] = useState("");
  const [txCategory, setTxCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [txAccount, setTxAccount] = useState("");
  const [txToAccount, setTxToAccount] = useState("");
  const [txNote, setTxNote] = useState("");

  const [newAccName, setNewAccName] = useState("");
  const [newAccBalance, setNewAccBalance] = useState("");
  const [editingAccId, setEditingAccId] = useState(null);
  const [editAccName, setEditAccName] = useState("");
  const [editAccBalance, setEditAccBalance] = useState("");

  const [newGoalName, setNewGoalName] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");

  const [editName, setEditName] = useState(data.profile.name);
  const [editBudget, setEditBudget] = useState(String(data.profile.weeklyBudget));
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }, [data]);

  useEffect(() => {
    if (data.accounts.length > 0 && !txAccount) setTxAccount(data.accounts[0].id);
    if (data.accounts.length > 1 && !txToAccount) setTxToAccount(data.accounts[1].id);
  }, [data.accounts, txAccount, txToAccount]);

  const stats = useMemo(() => {
    const totalBalance = data.accounts.reduce(
      (sum, acc) => sum + (Number(acc.balance) || 0),
      0
    );
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    let monthIncome = 0;
    let monthExpense = 0;
    let weekIncome = 0;
    let weekExpense = 0;
    let todayExpense = 0;
    const weekByCat = {};

    data.transactions.forEach((t) => {
      const d = new Date(t.date);
      const isSameMonth =
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (isSameMonth) {
        if (t.type === "income") monthIncome += t.amount;
        if (t.type === "expense") monthExpense += t.amount;
      }
      if (d >= startOfWeek) {
        if (t.type === "income") weekIncome += t.amount;
        if (t.type === "expense") {
          weekExpense += t.amount;
          weekByCat[t.category] = (weekByCat[t.category] || 0) + t.amount;
        }
      }
      if (t.type === "expense" && d >= startOfToday) {
        todayExpense += t.amount;
      }
    });

    const budget = Number(data.profile.weeklyBudget) || 1;
    const rawPercent = Math.round((weekExpense / budget) * 100);
    const budgetPercent = Math.min(100, rawPercent);
    const remainingBudget = Math.max(0, budget - weekExpense);
    const daysLeft = Math.max(1, 7 - now.getDay());

    const budgetBeforeToday = Math.max(0, budget - (weekExpense - todayExpense));
    const dailyAllowance = Math.floor(budgetBeforeToday / daysLeft);
    const todayRemaining = Math.max(0, dailyAllowance - todayExpense);
    const isOverToday = todayExpense > dailyAllowance && dailyAllowance > 0;

    const topWeekCat = Object.entries(weekByCat).sort((a, b) => b[1] - a[1])[0];

    return {
      totalBalance,
      monthIncome,
      monthExpense,
      weekIncome,
      weekExpense,
      todayExpense,
      rawPercent,
      budgetPercent,
      remainingBudget,
      daysLeft,
      dailyAllowance,
      todayRemaining,
      isOverToday,
      topWeekCat: topWeekCat ? { name: topWeekCat[0], amount: topWeekCat[1] } : null,
    };
  }, [data]);

  const finLevel = useMemo(
    () => getFinancialLevel(stats.rawPercent),
    [stats.rawPercent]
  );

  const actionPlan = useMemo(() => {
    const tips = [];

    if (stats.rawPercent >= 100) {
      tips.push("Stop pengeluaran non-pokok sampai akhir minggu (mode puasa jajan).");
      if (stats.topWeekCat) {
        tips.push(
          `Evaluasi kategori "${stats.topWeekCat.name}" (${formatRp(
            stats.topWeekCat.amount
          )}) karena ini yang paling menguras budget minggu ini.`
        );
      }
      tips.push("Cek menu Atur jika batas budget mingguanmu memang perlu disesuaikan.");
    } else if (stats.isOverToday) {
      tips.push(
        `Jatah jajan hari ini (${formatRp(
          stats.dailyAllowance
        )}) sudah terlampaui. Tahan jajan sampai besok ya!`
      );
      tips.push(
        `Besok jatah harianmu otomatis menyesuaikan ke kisaran ${formatRp(
          Math.floor(stats.remainingBudget / Math.max(1, stats.daysLeft - 1))
        )}/hari.`
      );
    } else if (stats.rawPercent >= 75) {
      tips.push(
        `Pakai maksimal ${formatRp(
          stats.todayRemaining
        )} lagi untuk sisa hari ini agar tidak tembus batas.`
      );
      tips.push("Prioritaskan makan & transport dulu, tunda belanja keinginan sampai minggu depan.");
    } else {
      tips.push(
        `Kamu masih punya ruang aman ${formatRp(
          stats.todayRemaining
        )} untuk sisa hari ini.`
      );
      tips.push("Kalau ada sisa jatah di malam hari, coba sisihkan Rp10.000 ke tab Tabungan!");
    }

    return tips;
  }, [stats]);

  useEffect(() => {
    setTapStep(-1);
  }, [finLevel.level]);

  const recapData = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const filtered = data.transactions.filter((t) => {
      const d = new Date(t.date);
      if (recapPeriod === "week") return d >= startOfWeek;
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    let income = 0;
    let expense = 0;
    const byCat = {};

    filtered.forEach((t) => {
      if (t.type === "income") income += t.amount;
      if (t.type === "expense") {
        expense += t.amount;
        byCat[t.category] = (byCat[t.category] || 0) + t.amount;
      }
    });

    const categories = Object.entries(byCat)
      .map(([name, amount]) => ({
        name,
        amount,
        pct: expense > 0 ? Math.round((amount / expense) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    const net = income - expense;

    let grade = "A";
    let gradeMsg = "Pengelolaan keuanganmu sudah sangat sehat!";
    if (stats.rawPercent >= 100 || (income > 0 && expense > income)) {
      grade = "D";
      gradeMsg = "Pengeluaran melewati batas. Yuk rem kategori terbesar di bawah!";
    } else if (stats.rawPercent >= 85) {
      grade = "C";
      gradeMsg = "Cukup tipis dari batas aman. Perlu ekstra hati-hati minggu ini.";
    } else if (stats.rawPercent >= 60) {
      grade = "B";
      gradeMsg = "Sudah cukup baik, tinggal jaga konsistensi biar makin hemat.";
    } else if (expense === 0 && income === 0) {
      grade = "-";
      gradeMsg = "Belum ada transaksi di periode ini. Yuk mulai catat!";
    } else if (stats.rawPercent < 40 && net >= 0) {
      grade = "S";
      gradeMsg = "Luar biasa! Kamu jago banget menjaga batas keuangan 🌟";
    }

    return { income, expense, net, categories, grade, gradeMsg, count: filtered.length };
  }, [data.transactions, recapPeriod, stats.rawPercent]);

  const handleMascotTap = () => {
    const next = (tapStep + 1) % finLevel.tapReactions.length;
    setTapStep(next);
    setIsBouncing(true);
    playPopSound(finLevel.level);
    setTimeout(() => setIsBouncing(false), 260);
  };

  const activeFace =
    tapStep >= 0 ? finLevel.tapReactions[tapStep].face : finLevel.defaultFace;
  const activeQuote =
    tapStep >= 0 ? finLevel.tapReactions[tapStep].quote : finLevel.defaultQuote;

  const openModal = (type) => {
    setTxType(type);
    setTxCategory(type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
    setTxAmount("");
    setTxNote("");
    if (data.accounts.length > 0) setTxAccount(data.accounts[0].id);
    if (data.accounts.length > 1) setTxToAccount(data.accounts[1].id);
    setShowTxModal(true);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const amount = Number(txAmount);
    if (!amount || amount <= 0) return;

    const newTx = {
      id: "tx-" + Date.now(),
      type: txType,
      amount,
      category: txType === "transfer" ? "Transfer" : txCategory,
      accountId: txAccount,
      toAccountId: txType === "transfer" ? txToAccount : null,
      note: txNote.trim(),
      date: new Date().toISOString(),
    };

    const updatedAccounts = data.accounts.map((acc) => {
      if (txType === "expense" && acc.id === txAccount) return { ...acc, balance: acc.balance - amount };
      if (txType === "income" && acc.id === txAccount) return { ...acc, balance: acc.balance + amount };
      if (txType === "transfer") {
        if (acc.id === txAccount) return { ...acc, balance: acc.balance - amount };
        if (acc.id === txToAccount) return { ...acc, balance: acc.balance + amount };
      }
      return acc;
    });

    setData((prev) => ({
      ...prev,
      accounts: updatedAccounts,
      transactions: [newTx, ...prev.transactions],
    }));
    setShowTxModal(false);
  };

  const handleDeleteTx = (tx) => {
    const updatedAccounts = data.accounts.map((acc) => {
      if (tx.type === "expense" && acc.id === tx.accountId) return { ...acc, balance: acc.balance + tx.amount };
      if (tx.type === "income" && acc.id === tx.accountId) return { ...acc, balance: acc.balance - tx.amount };
      if (tx.type === "transfer") {
        if (acc.id === tx.accountId) return { ...acc, balance: acc.balance + tx.amount };
        if (acc.id === tx.toAccountId) return { ...acc, balance: acc.balance - tx.amount };
      }
      return acc;
    });

    setData((prev) => ({
      ...prev,
      accounts: updatedAccounts,
      transactions: prev.transactions.filter((t) => t.id !== tx.id),
    }));
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!newAccName.trim()) return;
    const colors = ["#FFB703", "#FF5A4E", "#2EC4B6", "#4ADE80", "#A855F7"];
    setData((prev) => ({
      ...prev,
      accounts: [
        ...prev.accounts,
        {
          id: "acc-" + Date.now(),
          name: newAccName.trim(),
          balance: Number(newAccBalance) || 0,
          color: colors[data.accounts.length % colors.length],
        },
      ],
    }));
    setNewAccName("");
    setNewAccBalance("");
  };

  const handleSaveEditAccount = (id) => {
    setData((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === id
          ? { ...a, name: editAccName.trim() || a.name, balance: Number(editAccBalance) || 0 }
          : a
      ),
    }));
    setEditingAccId(null);
  };

  const handleDeleteAccount = (id) => {
    if (data.accounts.length <= 1) {
      alert("Minimal harus ada 1 rekening/dompet aktif ya.");
      return;
    }
    setData((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== id),
    }));
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    const target = Number(newGoalTarget);
    if (!newGoalName.trim() || !target) return;
    setData((prev) => ({
      ...prev,
      goals: [...prev.goals, { id: "goal-" + Date.now(), name: newGoalName.trim(), target, current: 0 }],
    }));
    setNewGoalName("");
    setNewGoalTarget("");
  };

  const handleAddGoalProgress = (id, addAmount) => {
    const num = Number(addAmount);
    if (!num) return;
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, current: Math.max(0, g.current + num) } : g)),
    }));
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setData((prev) => ({
      ...prev,
      profile: {
        name: editName.trim() || "Teman Moody",
        weeklyBudget: Math.max(1000, Number(editBudget) || 250000),
      },
    }));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-money-mood-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (window.confirm("Yakin mau reset semua data ke awal?")) {
      setData(DEFAULT_DATA);
      setEditName(DEFAULT_DATA.profile.name);
      setEditBudget(String(DEFAULT_DATA.profile.weeklyBudget));
    }
  };

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        background:
          "linear-gradient(180deg, #5B9BF8 0%, #86BDFD 38%, #6AA8F8 72%, #18181B 72%, #111114 100%)",
      }}
    >
      {/* Top Bar ala Game Poster */}
      <header className="sticky top-0 z-20 px-4 pt-3 pb-2">
        <div className="max-w-xl mx-auto bg-[#FF5A4E] text-white rounded-full px-4 py-2.5 shadow-[0_6px_0_#C83228] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
              ✨ {data.profile.name}
            </span>
          </div>
          <button
            onClick={() => openModal("expense")}
            className="flex items-center gap-1 bg-[#FFE066] hover:bg-[#FFD13B] text-[#1E1B2E] px-3.5 py-1 rounded-full text-xs font-extrabold shadow-[0_3px_0_#D99B00] transition active:translate-y-0.5"
          >
            <Plus className="w-3.5 h-3.5" /> CATAT
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-2 space-y-5">
        {/* Judul Besar Outlined */}
        <div className="text-center py-1">
          <h1 className="text-3xl sm:text-4xl tracking-tight leading-none">
            MY MONEY MOOD!
          </h1>
        </div>

        {/* TAB HOME */}
        {tab === "home" && (
          <>
            {/* Kartu Maskot (Warna Dinamis Sesuai Level) */}
            <div
              className="rounded-3xl p-5 text-white shadow-[0_8px_0_rgba(0,0,0,0.2)] border-2 border-white/25 transition-all duration-300 space-y-3"
              style={{ backgroundColor: finLevel.cardBg }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1 rounded-full bg-black/25"
                  style={{ color: finLevel.color }}
                >
                  {finLevel.level <= 2 ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : finLevel.level <= 4 ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <Flame className="w-3.5 h-3.5" />
                  )}
                  {finLevel.badge}
                </span>
                <span className="text-[11px] text-white/85 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#FFE066]" /> Tap aku!
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <NikotoMascot
                    face={activeFace}
                    isBouncing={isBouncing}
                    onTap={handleMascotTap}
                  />
                </div>
                <p className="text-sm sm:text-base font-bold text-white leading-snug">
                  "{activeQuote}"
                </p>
              </div>
            </div>

            {/* 3 Kartu Saldo Warna Biru Tua (Gaya 3 Kartu Overcooked) */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#3B5984] text-white rounded-2xl p-3.5 shadow-[0_6px_0_#243A59] text-center">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#B8D4FA]">
                  TOTAL SALDO
                </p>
                <p className="text-sm sm:text-base font-extrabold text-[#FFE066] mt-1 break-words">
                  {formatRp(stats.totalBalance)}
                </p>
              </div>
              <div className="bg-[#2E7D7B] text-white rounded-2xl p-3.5 shadow-[0_6px_0_#1D5453] text-center">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#A7F3D0]">
                  MASUK
                </p>
                <p className="text-sm sm:text-base font-extrabold text-white mt-1 break-words">
                  {formatRp(stats.monthIncome)}
                </p>
              </div>
              <div className="bg-[#C83E4D] text-white rounded-2xl p-3.5 shadow-[0_6px_0_#8C2430] text-center">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FECDD3]">
                  KELUAR
                </p>
                <p className="text-sm sm:text-base font-extrabold text-white mt-1 break-words">
                  {formatRp(stats.monthExpense)}
                </p>
              </div>
            </div>

            {/* Tombol Cepat */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => openModal("expense")}
                className="flex items-center justify-center gap-1.5 bg-[#FF5A4E] hover:bg-[#F0483C] text-white py-3 rounded-2xl text-xs sm:text-sm font-extrabold shadow-[0_5px_0_#B82B22] transition active:translate-y-0.5"
              >
                <Minus className="w-4 h-4" /> KELUAR
              </button>
              <button
                onClick={() => openModal("income")}
                className="flex items-center justify-center gap-1.5 bg-[#22C55E] hover:bg-[#16A34A] text-white py-3 rounded-2xl text-xs sm:text-sm font-extrabold shadow-[0_5px_0_#15803D] transition active:translate-y-0.5"
              >
                <Plus className="w-4 h-4" /> MASUK
              </button>
              <button
                onClick={() => openModal("transfer")}
                className="flex items-center justify-center gap-1.5 bg-[#FFE066] hover:bg-[#FACC15] text-[#1E1B2E] py-3 rounded-2xl text-xs sm:text-sm font-extrabold shadow-[0_5px_0_#CA8A04] transition active:translate-y-0.5"
              >
                <ArrowLeftRight className="w-4 h-4" /> TRANSFER
              </button>
            </div>

            {/* Kartu Krem Hangat: Panduan Jajan & Solusi Hari Ini */}
            <div className="bg-[#FFF4D6] text-[#1E1B2E] rounded-3xl p-5 shadow-[0_8px_0_#D9B973] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-[#E63946]" />
                  <h2 className="text-base font-extrabold uppercase tracking-tight">
                    Panduan Jajan Hari Ini
                  </h2>
                </div>
                <span className="text-[11px] font-bold bg-[#1E1B2E] text-[#FFE066] px-2.5 py-0.5 rounded-full">
                  Sisa {stats.daysLeft} hari
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white/80 rounded-2xl p-2.5 border-2 border-[#E6D19C]">
                  <p className="text-[10px] font-bold text-[#6B5B3E]">Jatah Hari Ini</p>
                  <p className="text-xs sm:text-sm font-extrabold text-[#1E1B2E] mt-0.5">
                    {formatRp(stats.dailyAllowance)}
                  </p>
                </div>
                <div className="bg-[#FFE4E6] rounded-2xl p-2.5 border-2 border-[#FDA4AF]">
                  <p className="text-[10px] font-bold text-[#9F1239]">Terpakai</p>
                  <p className="text-xs sm:text-sm font-extrabold text-[#E11D48] mt-0.5">
                    {formatRp(stats.todayExpense)}
                  </p>
                </div>
                <div className="bg-[#DCFCE7] rounded-2xl p-2.5 border-2 border-[#86EFAC]">
                  <p className="text-[10px] font-bold text-[#166534]">Sisa Aman</p>
                  <p
                    className={`text-xs sm:text-sm font-extrabold mt-0.5 ${
                      stats.isOverToday ? "text-[#E11D48]" : "text-[#15803D]"
                    }`}
                  >
                    {formatRp(stats.todayRemaining)}
                  </p>
                </div>
              </div>

              {stats.dailyAllowance > 0 && (
                <div className="bg-[#3B5984] text-white rounded-2xl p-3.5 space-y-1.5">
                  <p className="text-[11px] font-extrabold text-[#FFE066] uppercase">
                    Perkiraan Pembagian Harian:
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <div>
                      <span className="text-white/70 block text-[10px]">Makan (60%)</span>
                      <b>{formatRp(Math.floor(stats.dailyAllowance * 0.6))}</b>
                    </div>
                    <div>
                      <span className="text-white/70 block text-[10px]">Transport (25%)</span>
                      <b>{formatRp(Math.floor(stats.dailyAllowance * 0.25))}</b>
                    </div>
                    <div>
                      <span className="text-white/70 block text-[10px]">Jajan (15%)</span>
                      <b>{formatRp(Math.floor(stats.dailyAllowance * 0.15))}</b>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-extrabold text-[#C83228] uppercase">
                  Yang Harus Dilakukan:
                </p>
                {actionPlan.map((tip, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs font-medium text-[#2D261E] leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Section Gelap Bawah (Gaya Bagian KHAOSIKI di Referensi) */}
            <div className="bg-[#18181B] text-white rounded-3xl p-5 border-2 border-white/10 shadow-xl space-y-4">
              {/* Meteran Batas Mingguan */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#FFE066] uppercase">
                      Batas Mingguan ({stats.rawPercent}%)
                    </h2>
                    <p className="text-xs text-white/70">
                      {formatRp(stats.weekExpense)} / {formatRp(data.profile.weeklyBudget)}
                    </p>
                  </div>
                  <button
                    onClick={() => setTab("settings")}
                    className="text-xs font-extrabold bg-[#FF5A4E] text-white px-3 py-1.5 rounded-xl"
                  >
                    Atur Batas
                  </button>
                </div>
                <div className="w-full h-3.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${stats.budgetPercent}%`,
                      backgroundColor: finLevel.color,
                    }}
                  />
                </div>
              </div>

              <hr className="border-white/10" />

              {/* Transaksi Terbaru */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-white uppercase">
                    Transaksi Terbaru
                  </h2>
                  <button
                    onClick={() => setTab("recap")}
                    className="text-xs font-bold text-[#38BDF8] hover:underline"
                  >
                    Lihat Recap →
                  </button>
                </div>
                {data.transactions.length === 0 ? (
                  <p className="text-xs text-white/60 text-center py-5">
                    Belum ada catatan. Klik tombol <b>+ CATAT</b> di atas untuk mulai!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {data.transactions.slice(0, 8).map((tx) => {
                      const accName =
                        data.accounts.find((a) => a.id === tx.accountId)?.name || "Rekening";
                      return (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-3 rounded-2xl bg-white/8 border border-white/10"
                        >
                          <div>
                            <p className="text-sm font-bold text-white">{tx.category}</p>
                            <p className="text-[11px] text-white/60">
                              {accName}
                              {tx.note ? ` • ${tx.note}` : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`text-sm font-extrabold ${
                                tx.type === "income"
                                  ? "text-[#4ADE80]"
                                  : tx.type === "expense"
                                  ? "text-[#FF5A4E]"
                                  : "text-[#38BDF8]"
                              }`}
                            >
                              {tx.type === "income" ? "+" : tx.type === "expense" ? "-" : ""}
                              {formatRp(tx.amount)}
                            </span>
                            <button
                              onClick={() => handleDeleteTx(tx)}
                              className="text-white/40 hover:text-[#FF5A4E] p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* TAB RECAP */}
        {tab === "recap" && (
          <div className="space-y-4">
            <div className="flex bg-[#3B5984] p-1.5 rounded-2xl shadow-[0_5px_0_#243A59]">
              {[
                { id: "week", label: "MINGGU INI" },
                { id: "month", label: "BULAN INI" },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setRecapPeriod(p.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
                    recapPeriod === p.id
                      ? "bg-[#FFE066] text-[#1E1B2E]"
                      : "text-white/80"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="bg-[#FFF4D6] text-[#1E1B2E] rounded-3xl p-5 shadow-[0_8px_0_#D9B973] flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-extrabold shrink-0 bg-[#18181B]"
                style={{ color: finLevel.color }}
              >
                {recapData.grade}
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#C83228] uppercase">
                  Rapor Keuangan ({recapData.count} transaksi)
                </p>
                <p className="text-sm font-bold text-[#1E1B2E] mt-0.5 leading-snug">
                  {recapData.gradeMsg}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#2E7D7B] text-white rounded-2xl p-3.5 shadow-[0_5px_0_#1D5453]">
                <p className="text-[10px] font-bold text-[#A7F3D0] uppercase">Masuk</p>
                <p className="text-sm font-extrabold mt-1">{formatRp(recapData.income)}</p>
              </div>
              <div className="bg-[#C83E4D] text-white rounded-2xl p-3.5 shadow-[0_5px_0_#8C2430]">
                <p className="text-[10px] font-bold text-[#FECDD3] uppercase">Keluar</p>
                <p className="text-sm font-extrabold mt-1">{formatRp(recapData.expense)}</p>
              </div>
              <div className="bg-[#18181B] text-white rounded-2xl p-3.5 border border-white/15">
                <p className="text-[10px] font-bold text-[#FFE066] uppercase">Selisih</p>
                <p
                  className={`text-sm font-extrabold mt-1 ${
                    recapData.net >= 0 ? "text-[#4ADE80]" : "text-[#FF5A4E]"
                  }`}
                >
                  {recapData.net >= 0 ? "+" : ""}
                  {formatRp(recapData.net)}
                </p>
              </div>
            </div>

            <div className="bg-[#18181B] text-white rounded-3xl p-5 border border-white/15 space-y-3.5">
              <h2 className="text-sm font-extrabold text-[#FFE066] uppercase">
                Pengeluaran per Kategori
              </h2>
              {recapData.categories.length === 0 ? (
                <p className="text-xs text-white/60 text-center py-6">
                  Belum ada pengeluaran di periode ini.
                </p>
              ) : (
                <div className="space-y-3">
                  {recapData.categories.map((cat, idx) => (
                    <div key={cat.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span>
                          {idx === 0 ? "🔥 " : ""}
                          {cat.name}
                        </span>
                        <span className="text-[#FFE066]">
                          {formatRp(cat.amount)} ({cat.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${cat.pct}%`,
                            backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB REKENING */}
        {tab === "accounts" && (
          <div className="space-y-4">
            <div className="bg-[#3B5984] text-white rounded-3xl p-5 shadow-[0_8px_0_#243A59] space-y-3">
              <h2 className="text-base font-extrabold uppercase">Rekening & Dompet</h2>
              <p className="text-xs text-white/80">
                Bebas tambah, ubah saldo, atau hapus sesuai yang kamu pakai.
              </p>

              <div className="space-y-2.5">
                {data.accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-4 rounded-2xl bg-[#18181B]/75 border border-white/15 flex items-center justify-between gap-2"
                    style={{ borderLeft: `6px solid ${acc.color || "#FFB703"}` }}
                  >
                    {editingAccId === acc.id ? (
                      <div className="flex-1 flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={editAccName}
                          onChange={(e) => setEditAccName(e.target.value)}
                          className="flex-1 min-w-[120px] px-3 py-1.5 rounded-xl bg-white text-sm text-[#1E1B2E] font-bold"
                        />
                        <input
                          type="number"
                          value={editAccBalance}
                          onChange={(e) => setEditAccBalance(e.target.value)}
                          className="w-32 px-3 py-1.5 rounded-xl bg-white text-sm text-[#1E1B2E] font-bold"
                        />
                        <button
                          onClick={() => handleSaveEditAccount(acc.id)}
                          className="p-2 bg-[#22C55E] text-white rounded-xl"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm font-bold text-white">{acc.name}</p>
                          <p className="text-base font-extrabold text-[#FFE066]">
                            {formatRp(acc.balance)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingAccId(acc.id);
                              setEditAccName(acc.name);
                              setEditAccBalance(String(acc.balance));
                            }}
                            className="p-2 text-[#38BDF8] hover:bg-white/10 rounded-xl"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAccount(acc.id)}
                            className="p-2 text-[#FF5A4E] hover:bg-white/10 rounded-xl"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddAccount}
              className="bg-[#FFF4D6] text-[#1E1B2E] rounded-3xl p-5 shadow-[0_8px_0_#D9B973] space-y-3"
            >
              <h3 className="text-sm font-extrabold uppercase">
                + Tambah Rekening / E-Wallet
              </h3>
              <input
                type="text"
                placeholder="Nama (contoh: BCA, GoPay, Dana, Tunai)"
                value={newAccName}
                onChange={(e) => setNewAccName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-semibold text-[#1E1B2E]"
                required
              />
              <input
                type="number"
                placeholder="Saldo awal (opsional)"
                value={newAccBalance}
                onChange={(e) => setNewAccBalance(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-semibold text-[#1E1B2E]"
              />
              <button
                type="submit"
                className="w-full bg-[#FF5A4E] text-white py-2.5 rounded-2xl text-sm font-extrabold shadow-[0_4px_0_#B82B22]"
              >
                SIMPAN REKENING
              </button>
            </form>
          </div>
        )}

        {/* TAB TABUNGAN */}
        {tab === "goals" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddGoal}
              className="bg-[#FFF4D6] text-[#1E1B2E] rounded-3xl p-5 shadow-[0_8px_0_#D9B973] space-y-3"
            >
              <h2 className="text-base font-extrabold uppercase">Target Tabungan</h2>
              <input
                type="text"
                placeholder="Mau nabung buat apa? (contoh: iPad, Liburan)"
                value={newGoalName}
                onChange={(e) => setNewGoalName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-semibold text-[#1E1B2E]"
                required
              />
              <input
                type="number"
                placeholder="Target nominal (Rp)"
                value={newGoalTarget}
                onChange={(e) => setNewGoalTarget(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-semibold text-[#1E1B2E]"
                required
              />
              <button
                type="submit"
                className="w-full bg-[#FF5A4E] text-white py-2.5 rounded-2xl text-sm font-extrabold shadow-[0_4px_0_#B82B22]"
              >
                + BUAT TARGET
              </button>
            </form>

            {data.goals.map((g) => {
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              return (
                <div
                  key={g.id}
                  className="bg-[#18181B] text-white rounded-3xl p-5 border border-white/15 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#FFE066]">{g.name}</h3>
                      <p className="text-xs text-white/75">
                        {formatRp(g.current)} / {formatRp(g.target)} ({pct}%)
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          goals: prev.goals.filter((x) => x.id !== g.id),
                        }))
                      }
                      className="text-white/40 hover:text-[#FF5A4E]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="w-full h-3 bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4ADE80] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex gap-2">
                    {[10000, 50000, 100000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => handleAddGoalProgress(g.id, amt)}
                        className="flex-1 bg-[#2E7D7B] hover:bg-[#389491] text-white py-1.5 rounded-xl text-xs font-extrabold"
                      >
                        +{amt / 1000}rb
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB PENGATURAN */}
        {tab === "settings" && (
          <div className="space-y-4">
            <form
              onSubmit={handleSaveProfile}
              className="bg-[#FFF4D6] text-[#1E1B2E] rounded-3xl p-5 shadow-[0_8px_0_#D9B973] space-y-4"
            >
              <h2 className="text-base font-extrabold uppercase">
                Profil & Batas Budget
              </h2>
              <div>
                <label className="block text-xs font-bold text-[#6B5B3E] mb-1">
                  Nama Panggilan
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-bold text-[#1E1B2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B5B3E] mb-1">
                  Batas Budget Mingguan (Rp)
                </label>
                <input
                  type="number"
                  value={editBudget}
                  onChange={(e) => setEditBudget(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-bold text-[#1E1B2E]"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#FF5A4E] text-white py-2.5 rounded-2xl text-sm font-extrabold shadow-[0_4px_0_#B82B22]"
              >
                {savedNotice ? "✓ TERSIMPAN!" : "SIMPAN PENGATURAN"}
              </button>
            </form>

            <div className="bg-[#18181B] text-white rounded-3xl p-5 border border-white/15 space-y-3">
              <h3 className="text-sm font-extrabold text-[#FFE066] uppercase">
                Backup & Reset Data
              </h3>
              <div className="flex gap-2.5">
                <button
                  onClick={handleExport}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#3B5984] text-white py-2.5 rounded-2xl text-xs font-extrabold"
                >
                  <Download className="w-4 h-4" /> EXPORT
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#C83E4D] text-white py-2.5 rounded-2xl text-xs font-extrabold"
                >
                  <RotateCcw className="w-4 h-4" /> RESET
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal Catat Transaksi */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <form
            onSubmit={handleAddTransaction}
            className="w-full max-w-md bg-[#FFF4D6] text-[#1E1B2E] border-4 border-[#18181B] rounded-3xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold uppercase">
                Catat{" "}
                {txType === "expense"
                  ? "Pengeluaran"
                  : txType === "income"
                  ? "Pemasukan"
                  : "Transfer"}
              </h3>
              <button
                type="button"
                onClick={() => setShowTxModal(false)}
                className="p-1.5 text-[#1E1B2E] hover:bg-black/10 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "expense", label: "KELUAR" },
                { id: "income", label: "MASUK" },
                { id: "transfer", label: "TRANSFER" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTxType(t.id);
                    if (t.id === "income") setTxCategory(INCOME_CATEGORIES[0]);
                    if (t.id === "expense") setTxCategory(EXPENSE_CATEGORIES[0]);
                  }}
                  className={`py-2 rounded-xl text-xs font-extrabold transition ${
                    txType === t.id
                      ? "bg-[#FF5A4E] text-white shadow-[0_3px_0_#B82B22]"
                      : "bg-white text-[#1E1B2E]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <input
              type="number"
              placeholder="Nominal (contoh: 25000)"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#E6D19C] text-base font-extrabold text-[#1E1B2E]"
              required
              autoFocus
            />

            {txType !== "transfer" && (
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-bold text-[#1E1B2E]"
              >
                {(txType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-[#6B5B3E]">
                {txType === "transfer" ? "Dari Rekening" : "Pilih Rekening"}
              </label>
              <select
                value={txAccount}
                onChange={(e) => setTxAccount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-bold text-[#1E1B2E]"
              >
                {data.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({formatRp(a.balance)})
                  </option>
                ))}
              </select>
            </div>

            {txType === "transfer" && (
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#6B5B3E]">
                  Ke Rekening
                </label>
                <select
                  value={txToAccount}
                  onChange={(e) => setTxToAccount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-bold text-[#1E1B2E]"
                >
                  {data.accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({formatRp(a.balance)})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <input
              type="text"
              placeholder="Catatan singkat (opsional)"
              value={txNote}
              onChange={(e) => setTxNote(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#E6D19C] text-sm font-semibold text-[#1E1B2E]"
            />

            <button
              type="submit"
              className="w-full bg-[#22C55E] text-white py-3 rounded-2xl text-sm font-extrabold shadow-[0_4px_0_#15803D]"
            >
              SIMPAN TRANSAKSI
            </button>
          </form>
        </div>
      )}

      {/* Navigasi Bawah Gelap Tegas */}
      <nav className="fixed bottom-0 inset-x-0 bg-[#111114] border-t-2 border-white/10 px-2 py-2 z-30">
        <div className="max-w-xl mx-auto grid grid-cols-5 gap-1">
          {[
            { id: "home", label: "Home", icon: Home },
            { id: "recap", label: "Recap", icon: BarChart3 },
            { id: "accounts", label: "Rekening", icon: Wallet },
            { id: "goals", label: "Tabungan", icon: PiggyBank },
            { id: "settings", label: "Atur", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center py-1.5 rounded-2xl transition ${
                  active
                    ? "bg-[#FF5A4E] text-white font-extrabold"
                    : "text-white/60"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
