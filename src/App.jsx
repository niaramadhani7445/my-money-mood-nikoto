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
  const [txToAccount, setTxToAccount] = useState("");
  const [txNote, setTxNote] = useState("");

  // Form tambah rekening
  const [newAccName, setNewAccName] = useState("");
  const [newAccBalance, setNewAccBalance] = useState("");
  const [editingAccId, setEditingAccId] = useState(null);
  const [editAccName, setEditAccName] = useState("");
  const [editAccBalance, setEditAccBalance] = useState("");

  // Form tabungan
  const [newGoalName, setNewGoalName] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");

  // Form pengaturan
  const [editName, setEditName] = useState(data.profile.name);
  const [editBudget, setEditBudget] = useState(String(data.profile.weeklyBudget));
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }, [data]);

  useEffect(() => {
    if (data.accounts.length > 0 && !txAccount) {
      setTxAccount(data.accounts[0].id);
    }
    if (data.accounts.length > 1 && !txToAccount) {
      setTxToAccount(data.accounts[1].id);
    }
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

    let monthIncome = 0;
    let monthExpense = 0;
    let weekExpense = 0;

    data.transactions.forEach((t) => {
      const d = new Date(t.date);
      const isSameMonth =
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (isSameMonth) {
        if (t.type === "income") monthIncome += t.amount;
        if (t.type === "expense") monthExpense += t.amount;
      }
      if (t.type === "expense" && d >= startOfWeek) {
        weekExpense += t.amount;
      }
    });

    const budget = Number(data.profile.weeklyBudget) || 1;
    const budgetPercent = Math.min(100, Math.round((weekExpense / budget) * 100));

    return { totalBalance, monthIncome, monthExpense, weekExpense, budgetPercent };
  }, [data]);

  const handleMoodyTap = () => {
    const nextIdx = (reactionIdx + 1) % MOODY_REACTIONS.length;
    setReactionIdx(nextIdx);
    setIsBouncing(true);
    playPopSound(MOODY_REACTIONS[nextIdx].face === "dizzy");
    setTimeout(() => setIsBouncing(false), 260);
  };

  const activeMoody =
    reactionIdx >= 0
      ? MOODY_REACTIONS[reactionIdx]
      : stats.budgetPercent >= 90
      ? {
          face: "worried",
          quote: "Waduh, budget mingguan hampir habis nih! Cek lagi ya 👀",
          bg: "#FFE4E6",
        }
      : {
          face: "calm",
          quote: "Tap aku dong! Moody siap nemenin kamu atur keuangan ✨",
          bg: "#F5F3FF",
        };

  const openModal = (type) => {
    setTxType(type);
    setTxCategory(
      type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    );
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
      if (txType === "expense" && acc.id === txAccount) {
        return { ...acc, balance: acc.balance - amount };
      }
      if (txType === "income" && acc.id === txAccount) {
        return { ...acc, balance: acc.balance + amount };
      }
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
      if (tx.type === "expense" && acc.id === tx.accountId) {
        return { ...acc, balance: acc.balance + tx.amount };
      }
      if (tx.type === "income" && acc.id === tx.accountId) {
        return { ...acc, balance: acc.balance - tx.amount };
      }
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
    const colors = ["#D1FAE5", "#E0E7FF", "#FCE7F3", "#FEF3C7", "#E0F2FE"];
    const newAcc = {
      id: "acc-" + Date.now(),
      name: newAccName.trim(),
      balance: Number(newAccBalance) || 0,
      color: colors[data.accounts.length % colors.length],
    };
    setData((prev) => ({ ...prev, accounts: [...prev.accounts, newAcc] }));
    setNewAccName("");
    setNewAccBalance("");
  };

  const handleSaveEditAccount = (id) => {
    setData((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === id
          ? {
              ...a,
              name: editAccName.trim() || a.name,
              balance: Number(editAccBalance) || 0,
            }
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
      goals: [
        ...prev.goals,
        { id: "goal-" + Date.now(), name: newGoalName.trim(), target, current: 0 },
      ],
    }));
    setNewGoalName("");
    setNewGoalTarget("");
  };

  const handleAddGoalProgress = (id, addAmount) => {
    const num = Number(addAmount);
    if (!num) return;
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id ? { ...g, current: Math.max(0, g.current + num) } : g
      ),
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
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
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
    <div className="min-h-screen bg-[#FFFBF5] text-[#3D3456] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-[#FFFBF5]/90 backdrop-blur-md border-b border-[#EFE6FA] px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl tracking-wide leading-none">
              MY MONEY MOOD
            </h1>
            <p className="text-xs text-[#7C6F9F] mt-1">
              Halo, <span className="font-bold">{data.profile.name}</span>!
            </p>
          </div>
          <button
            onClick={() => openModal("expense")}
            className="flex items-center gap-1.5 bg-[#8B7CF6] hover:bg-[#7C6CEB] text-white px-4 py-2 rounded-2xl text-sm font-semibold shadow-sm transition active:scale-95"
          >
            <Plus className="w-4 h-4" /> Catat
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto px-4 pt-5 space-y-5">
        {/* TAB HOME */}
        {tab === "home" && (
          <>
            {/* Kartu Maskot Moody Interaktif */}
            <div
              className="rounded-3xl p-5 border border-[#EDE5FA] shadow-sm transition-colors duration-300 flex items-center gap-4"
              style={{ backgroundColor: activeMoody.bg }}
            >
              <div className="shrink-0">
                <MoodyMascot
                  face={activeMoody.face}
                  isBouncing={isBouncing}
                  onTap={handleMoodyTap}
                />
              </div>
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-white/80 text-[#6D5BD0] px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3" /> Tap Moody!
                </span>
                <p className="text-sm sm:text-base font-bold text-[#3D3456] leading-snug">
                  "{activeMoody.quote}"
                </p>
              </div>
            </div>

            {/* Tombol Cepat */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => openModal("expense")}
                className="flex items-center justify-center gap-1.5 bg-[#FFE4E6] hover:bg-[#FECDD3] text-[#BE123C] py-3 rounded-2xl text-xs sm:text-sm font-bold transition active:scale-95"
              >
                <Minus className="w-4 h-4" /> Keluar
              </button>
              <button
                onClick={() => openModal("income")}
                className="flex items-center justify-center gap-1.5 bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] py-3 rounded-2xl text-xs sm:text-sm font-bold transition active:scale-95"
              >
                <Plus className="w-4 h-4" /> Masuk
              </button>
              <button
                onClick={() => openModal("transfer")}
                className="flex items-center justify-center gap-1.5 bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#6D28D9] py-3 rounded-2xl text-xs sm:text-sm font-bold transition active:scale-95"
              >
                <ArrowLeftRight className="w-4 h-4" /> Transfer
              </button>
            </div>

            {/* Ringkasan Saldo */}
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm">
                <p className="text-xs text-[#7C6F9F] font-semibold">
                  Total Saldo Semua Rekening
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-[#3D3456] mt-1">
                  {formatRp(stats.totalBalance)}
                </p>
              </div>
              <div className="bg-[#F0FDF4] rounded-3xl p-4 border border-[#DCFCE7]">
                <div className="flex items-center gap-1.5 text-xs text-[#15803D] font-semibold">
                  <TrendingUp className="w-4 h-4" /> Masuk Bulan Ini
                </div>
                <p className="text-lg font-bold text-[#166534] mt-1">
                  {formatRp(stats.monthIncome)}
                </p>
              </div>
              <div className="bg-[#FFF1F2] rounded-3xl p-4 border border-[#FFE4E6]">
                <div className="flex items-center gap-1.5 text-xs text-[#BE123C] font-semibold">
                  <TrendingDown className="w-4 h-4" /> Keluar Bulan Ini
                </div>
                <p className="text-lg font-bold text-[#9F1239] mt-1">
                  {formatRp(stats.monthExpense)}
                </p>
              </div>
            </div>

            {/* Budget Mingguan (Bebas Edit) */}
            <div className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#3D3456]">
                    Budget Mingguan
                  </h2>
                  <p className="text-xs text-[#7C6F9F]">
                    Terpakai {formatRp(stats.weekExpense)} dari{" "}
                    <span className="font-bold text-[#3D3456]">
                      {formatRp(data.profile.weeklyBudget)}
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => setTab("settings")}
                  className="text-xs font-bold text-[#8B7CF6] bg-[#F5F3FF] px-3 py-1.5 rounded-xl hover:bg-[#EDE9FE]"
                >
                  Ubah Limit
                </button>
              </div>
              <div className="w-full h-3 bg-[#F3E8FF] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    stats.budgetPercent >= 90
                      ? "bg-[#F43F5E]"
                      : stats.budgetPercent >= 70
                      ? "bg-[#F59E0B]"
                      : "bg-[#8B7CF6]"
                  }`}
                  style={{ width: `${stats.budgetPercent}%` }}
                />
              </div>
            </div>

            {/* Transaksi Terbaru */}
            <div className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#3D3456]">
                Transaksi Terbaru
              </h2>
              {data.transactions.length === 0 ? (
                <p className="text-xs text-[#7C6F9F] text-center py-6">
                  Belum ada catatan. Klik tombol <b>+ Catat</b> di atas untuk
                  mulai!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.transactions.slice(0, 10).map((tx) => {
                    const accName =
                      data.accounts.find((a) => a.id === tx.accountId)?.name ||
                      "Rekening";
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF7FF] border border-[#F3ECFC]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#3D3456]">
                            {tx.category}
                          </p>
                          <p className="text-[11px] text-[#7C6F9F]">
                            {accName}
                            {tx.note ? ` • ${tx.note}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`text-sm font-bold ${
                              tx.type === "income"
                                ? "text-[#15803D]"
                                : tx.type === "expense"
                                ? "text-[#BE123C]"
                                : "text-[#6D28D9]"
                            }`}
                          >
                            {tx.type === "income"
                              ? "+"
                              : tx.type === "expense"
                              ? "-"
                              : ""}
                            {formatRp(tx.amount)}
                          </span>
                          <button
                            onClick={() => handleDeleteTx(tx)}
                            className="text-[#A78BFA] hover:text-[#E11D48] p-1"
                            title="Hapus"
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
          </>
        )}

        {/* TAB REKENING */}
        {tab === "accounts" && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-3">
              <h2 className="text-base font-bold text-[#3D3456]">
                Rekening & Dompet Kamu
              </h2>
              <p className="text-xs text-[#7C6F9F]">
                Bebas tambah, ubah saldo, atau hapus sesuai yang kamu pakai saja.
              </p>

              <div className="space-y-2.5">
                {data.accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-4 rounded-2xl border border-[#EFE6FA] flex items-center justify-between gap-2"
                    style={{ backgroundColor: acc.color + "55" }}
                  >
                    {editingAccId === acc.id ? (
                      <div className="flex-1 flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={editAccName}
                          onChange={(e) => setEditAccName(e.target.value)}
                          className="flex-1 min-w-[120px] px-3 py-1.5 rounded-xl bg-white border border-[#DDD6FE] text-sm text-[#3D3456]"
                        />
                        <input
                          type="number"
                          value={editAccBalance}
                          onChange={(e) => setEditAccBalance(e.target.value)}
                          className="w-32 px-3 py-1.5 rounded-xl bg-white border border-[#DDD6FE] text-sm text-[#3D3456]"
                        />
                        <button
                          onClick={() => handleSaveEditAccount(acc.id)}
                          className="p-2 bg-[#8B7CF6] text-white rounded-xl"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm font-bold text-[#3D3456]">
                            {acc.name}
                          </p>
                          <p className="text-base font-bold text-[#5B4B8A]">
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
                            className="p-2 text-[#6D5BD0] hover:bg-white/70 rounded-xl"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAccount(acc.id)}
                            className="p-2 text-[#E11D48] hover:bg-white/70 rounded-xl"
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
              className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-3"
            >
              <h3 className="text-sm font-bold text-[#3D3456]">
                + Tambah Rekening / E-Wallet Baru
              </h3>
              <input
                type="text"
                placeholder="Nama (contoh: BCA, GoPay, Dana, Tunai)"
                value={newAccName}
                onChange={(e) => setNewAccName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
                required
              />
              <input
                type="number"
                placeholder="Saldo awal (opsional, contoh: 150000)"
                value={newAccBalance}
                onChange={(e) => setNewAccBalance(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
              />
              <button
                type="submit"
                className="w-full bg-[#8B7CF6] hover:bg-[#7C6CEB] text-white py-2.5 rounded-2xl text-sm font-bold transition"
              >
                Simpan Rekening
              </button>
            </form>
          </div>
        )}

        {/* TAB TABUNGAN */}
        {tab === "goals" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddGoal}
              className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-3"
            >
              <h2 className="text-base font-bold text-[#3D3456]">
                Target Tabungan
              </h2>
              <input
                type="text"
                placeholder="Mau nabung buat apa? (contoh: Liburan, HP Baru)"
                value={newGoalName}
                onChange={(e) => setNewGoalName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
                required
              />
              <input
                type="number"
                placeholder="Target nominal (Rp)"
                value={newGoalTarget}
                onChange={(e) => setNewGoalTarget(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
                required
              />
              <button
                type="submit"
                className="w-full bg-[#8B7CF6] hover:bg-[#7C6CEB] text-white py-2.5 rounded-2xl text-sm font-bold transition"
              >
                + Buat Target
              </button>
            </form>

            {data.goals.map((g) => {
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              return (
                <div
                  key={g.id}
                  className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-bold text-[#3D3456]">
                        {g.name}
                      </h3>
                      <p className="text-xs text-[#7C6F9F]">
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
                      className="text-[#A78BFA] hover:text-[#E11D48]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="w-full h-3 bg-[#F3E8FF] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#34D399] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex gap-2">
                    {[10000, 50000, 100000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => handleAddGoalProgress(g.id, amt)}
                        className="flex-1 bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#15803D] py-1.5 rounded-xl text-xs font-bold"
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
              className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-4"
            >
              <h2 className="text-base font-bold text-[#3D3456]">
                Pengaturan Profil & Budget
              </h2>
              <div>
                <label className="block text-xs font-bold text-[#7C6F9F] mb-1">
                  Nama Panggilan
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#7C6F9F] mb-1">
                  Batas Budget Mingguan (Rp)
                </label>
                <input
                  type="number"
                  value={editBudget}
                  onChange={(e) => setEditBudget(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#8B7CF6] hover:bg-[#7C6CEB] text-white py-2.5 rounded-2xl text-sm font-bold transition"
              >
                {savedNotice ? "✓ Tersimpan!" : "Simpan Pengaturan"}
              </button>
            </form>

            <div className="bg-white rounded-3xl p-5 border border-[#EFE6FA] shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-[#3D3456]">
                Cadangkan & Reset Data
              </h3>
              <div className="flex gap-2.5">
                <button
                  onClick={handleExport}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#EDE9FE] text-[#6D28D9] py-2.5 rounded-2xl text-xs font-bold"
                >
                  <Download className="w-4 h-4" /> Export Backup
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#FFE4E6] text-[#BE123C] py-2.5 rounded-2xl text-xs font-bold"
                >
                  <RotateCcw className="w-4 h-4" /> Reset Semua
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal Catat Transaksi */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <form
            onSubmit={handleAddTransaction}
            className="w-full max-w-md bg-white rounded-3xl p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#3D3456]">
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
                className="p-1.5 text-[#7C6F9F] hover:bg-[#F5F3FF] rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "expense", label: "Keluar" },
                { id: "income", label: "Masuk" },
                { id: "transfer", label: "Transfer" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTxType(t.id);
                    if (t.id === "income") setTxCategory(INCOME_CATEGORIES[0]);
                    if (t.id === "expense") setTxCategory(EXPENSE_CATEGORIES[0]);
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition ${
                    txType === t.id
                      ? "bg-[#8B7CF6] text-white"
                      : "bg-[#FAF7FF] text-[#7C6F9F]"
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
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-base font-bold text-[#3D3456]"
              required
              autoFocus
            />

            {txType !== "transfer" && (
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
              >
                {(txType === "income"
                  ? INCOME_CATEGORIES
                  : EXPENSE_CATEGORIES
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#7C6F9F]">
                {txType === "transfer" ? "Dari Rekening" : "Pilih Rekening"}
              </label>
              <select
                value={txAccount}
                onChange={(e) => setTxAccount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
              >
                {data.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({formatRp(a.balance)})
                  </option>
                ))}
              </select>
            </div>

            {txType === "transfer" && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#7C6F9F]">
                  Ke Rekening
                </label>
                <select
                  value={txToAccount}
                  onChange={(e) => setTxToAccount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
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
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7FF] border border-[#E9D5FF] text-sm text-[#3D3456]"
            />

            <button
              type="submit"
              className="w-full bg-[#8B7CF6] hover:bg-[#7C6CEB] text-white py-3 rounded-2xl text-sm font-bold shadow-sm transition"
            >
              Simpan Transaksi
            </button>
          </form>
        </div>
      )}

      {/* Navigasi Bawah */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#EFE6FA] px-4 py-2 z-30">
        <div className="max-w-xl mx-auto grid grid-cols-4 gap-1">
          {[
            { id: "home", label: "Home", icon: Home },
            { id: "accounts", label: "Rekening", icon: Wallet },
            { id: "goals", label: "Tabungan", icon: PiggyBank },
            { id: "settings", label: "Pengaturan", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center py-1.5 rounded-2xl transition ${
                  active
                    ? "bg-[#F5F3FF] text-[#8B7CF6] font-bold"
                    : "text-[#8E82AD]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
