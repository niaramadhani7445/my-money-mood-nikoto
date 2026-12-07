import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Home,
  Wallet,
  PiggyBank,
  User,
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
  Camera,
  Image as ImageIcon,
  Calendar,
  Clock,
  Target,
  Globe,
  Plane,
  MapPin,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Menu,
  RefreshCw,
  Smile,
  ZoomIn,
  Move,
  Wand2,
  ScanLine,
  LogIn,
  LogOut,
  Cloud,
} from "lucide-react";

const STORAGE_KEY = "my_money_mood_public_v2";
const ONBOARDING_KEY = "my_money_mood_onboarding_done_v1";
const FIREBASE_CFG_KEY = "my_money_mood_firebase_cfg_v1";

const DEFAULT_DATA = {
  profile: {
    name: "Teman Moody",
    weeklyBudget: 250000,
    birthDate: "",
    job: "Mahasiswa",
    jobDetail: "",
    country: "Indonesia",
    avatar: "",
    avatarCharId: 1,
    banner: "",
    language: "id",
    travelMode: false,
    travelCurrency: "THB",
    customRates: {},
  },
  accounts: [
    { id: "acc-cash", name: "Dompet / Tunai", balance: 0, color: "#FFE066" },
    { id: "acc-bank", name: "Rekening Bank", balance: 0, color: "#FF2E93" },
  ],
  transactions: [],
  goals: [],
};

const COUNTRIES = [
  { name: "Indonesia", flag: "🇮🇩" },
  { name: "Thailand", flag: "🇹🇭" },
  { name: "Jepang", flag: "🇯🇵" },
  { name: "Singapura", flag: "🇸🇬" },
  { name: "Malaysia", flag: "🇲🇾" },
  { name: "Korea Selatan", flag: "🇰🇷" },
  { name: "Amerika Serikat", flag: "🇺🇸" },
  { name: "Australia", flag: "🇦🇺" },
  { name: "Inggris", flag: "🇬🇧" },
  { name: "Eropa", flag: "🇪🇺" },
  { name: "Lainnya", flag: "🌍" },
];

const CURRENCIES = {
  THB: { code: "THB", symbol: "฿", name: "Baht Thailand", flag: "🇹🇭", defaultRate: 465 },
  USD: { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸", defaultRate: 15900 },
  JPY: { code: "JPY", symbol: "¥", name: "Yen Jepang", flag: "🇯🇵", defaultRate: 105 },
  SGD: { code: "SGD", symbol: "S$", name: "Dollar Singapura", flag: "🇸🇬", defaultRate: 11900 },
  MYR: { code: "MYR", symbol: "RM", name: "Ringgit Malaysia", flag: "🇲🇾", defaultRate: 3600 },
  KRW: { code: "KRW", symbol: "₩", name: "Won Korea", flag: "🇰🇷", defaultRate: 11.4 },
  EUR: { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺", defaultRate: 17100 },
  GBP: { code: "GBP", symbol: "£", name: "Poundsterling", flag: "🇬🇧", defaultRate: 20200 },
  AUD: { code: "AUD", symbol: "A$", name: "Dollar Australia", flag: "🇦🇺", defaultRate: 10300 },
};

const LANGUAGES = [
  { code: "id", label: "🇮🇩 Bahasa Indonesia" },
  { code: "en", label: "🇺🇸 English" },
  { code: "ja", label: "🇯🇵 日本語 (Japanese)" },
  { code: "ko", label: "🇰🇷 한국어 (Korean)" },
  { code: "th", label: "🇹🇭 ไทย (Thai)" },
];

const NIKOTO_CHARACTERS = [
  { id: 1, name: "Starry", shape: "star", c1: "#FFE066", c2: "#FFB02E", c3: "#FF6B4A" },
  { id: 2, name: "Mochi Cat", shape: "cat", c1: "#F9A8D4", c2: "#FF2E93", c3: "#BE185D" },
  { id: 3, name: "Bunny Pop", shape: "bunny", c1: "#DDD6FE", c2: "#A855F7", c3: "#6D28D9" },
  { id: 4, name: "Cloudy", shape: "cloud", c1: "#BAE6FD", c2: "#38BDF8", c3: "#0284C7" },
  { id: 5, name: "Bloomy", shape: "flower", c1: "#FDE68A", c2: "#F472B6", c3: "#DB2777" },
  { id: 6, name: "Boo Ghost", shape: "ghost", c1: "#F5F3FF", c2: "#C4B5FD", c3: "#7C3AED" },
  { id: 7, name: "Bearie", shape: "bear", c1: "#FED7AA", c2: "#FB923C", c3: "#EA580C" },
  { id: 8, name: "Sparky", shape: "flame", c1: "#FEF08A", c2: "#F97316", c3: "#E11D48" },
  { id: 9, name: "Royale", shape: "crown", c1: "#FDE047", c2: "#F59E0B", c3: "#B45309" },
  { id: 10, name: "Luna", shape: "moon", c1: "#E9D5FF", c2: "#9333EA", c3: "#3B0764" },
  { id: 11, name: "Lovey", shape: "heart", c1: "#FECDD3", c2: "#FF2E93", c3: "#9F1239" },
  { id: 12, name: "Gemmy", shape: "gem", c1: "#A7F3D0", c2: "#10B981", c3: "#047857" },
  { id: 13, name: "Zuzu Alien", shape: "alien", c1: "#D9F99D", c2: "#84CC16", c3: "#15803D" },
  { id: 14, name: "Sunny", shape: "sun", c1: "#FEF08A", c2: "#FACC15", c3: "#EA580C" },
  { id: 15, name: "Dino Mint", shape: "dino", c1: "#99F6E4", c2: "#14B8A6", c3: "#0F766E" },
];

const T = {
  id: {
    record: "CATAT",
    totalBalance: "SISA SALDO KAMU",
    accountDetail: "Detail Rekening →",
    incomeMonth: "Masuk Bulan Ini",
    expenseMonth: "Keluar Bulan Ini",
    out: "KELUAR",
    in: "MASUK",
    transfer: "TRANSFER",
    tapMe: "Tap aku!",
    dailyGuide: "Jatah Jajan Hari Ini",
    daysLeft: "Sisa {n} hari",
    safeToday: "Sisa Boleh Jajan Hari Ini",
    allowance: "Jatah",
    used: "Pakai",
    dailySplit: "Perkiraan Pembagian Harian:",
    food: "Makan (60%)",
    transport: "Transport (25%)",
    snack: "Jajan (15%)",
    whatToDo: "Yang Harus Dilakukan:",
    weeklyLimit: "Batas Mingguan",
    setLimit: "Atur Batas",
    recentTx: "Transaksi Terbaru",
    seeRecap: "Lihat Recap →",
    noTx: "Belum ada catatan. Klik tombol + CATAT di atas untuk mulai!",
    navHome: "Home",
    navRecap: "Recap",
    navAccounts: "Rekening",
    navGoals: "Tabungan",
    navProfile: "Profil",
    weekly: "MINGGUAN",
    monthly: "BULANAN",
    yearly: "TAHUNAN",
    reportCard: "Rapor Keuangan",
    income: "Masuk",
    expense: "Keluar",
    net: "Selisih",
    byCat: "Pengeluaran per Kategori",
    txHistory: "Riwayat Transaksi",
    all: "Semua",
    withPhoto: "Ada Foto",
    travelOff: "Mode Luar Negeri",
    saveProfile: "SIMPAN PROFIL",
    saved: "✓ TERSIMPAN!",
    saveTx: "SIMPAN TRANSAKSI",
    menuTitle: "Menu & Pengaturan",
    appLang: "Bahasa Aplikasi",
    liveRate: "Kurs Live",
    defaultRate: "Kurs Default",
    seeGuide: "Lihat Panduan / Opening",
    exportData: "Export Backup Data",
    resetData: "Reset Semua Data",
    switchOff: "Ganti / Matikan",
    editProfile: "Edit Profil",
    close: "Tutup",
    cover: "Sampul",
    pickChar: "Pilih Karakter (15)",
    delPhoto: "Hapus Foto",
    editInfoTitle: "Edit Data Diri & Budget",
    nickname: "Nama Panggilan",
    country: "Negara",
    birthDate: "Tanggal Lahir (Zodiak & Umur)",
    jobStatus: "Status / Pekerjaan",
    jobDetail: "Detail (Jurusan / Bidang)",
    weeklyBudgetRp: "Batas Budget Mingguan (Rp)",
    yearsOld: "Tahun",
    addAccount: "+ Tambah Rekening / E-Wallet",
    accNamePh: "Nama (contoh: BCA, GoPay, DANA, ShopeePay)",
    initBalPh: "Saldo awal (Rp)",
    save: "SIMPAN",
    createGoal: "Buat Target Tabungan",
    goalNamePh: "Nama target (contoh: Liburan, iPad)",
    goalTargetPh: "Target nominal (Rp)",
    targetDate: "Tanggal Target",
    btnCreateGoal: "+ BUAT TARGET",
    collected: "Terkumpul",
    remaining: "Kurang",
    noDeadline: "Tanpa tenggat",
    overdue: "Lewat tenggat",
    achieved: "Target Tercapai! 🎉",
    savePerDay: "Sisihkan sekitar",
    day: "hari",
    freeAmountPh: "Nominal bebas (Rp)",
    btnSaveGoal: "+ TABUNG",
    chartTitle: "Grafik Progres",
    notePh: "Ketik/paste info jajan atau notifikasi ('kopi 25rb', 'DANA Rp35.000')",
    photoOpt: "Foto / Struk / Scan Nota",
    camera: "Kamera",
    gallery: "Galeri",
    scanReceipt: "Scan Nota",
    scanning: "Membaca nota...",
    toAcc: "Ke",
    lvl1: "LEVEL 1 • AMAN BANGET",
    lvl2: "LEVEL 2 • MULAI WASPADA",
    lvl3: "LEVEL 3 • HATI-HATI!",
    lvl4: "LEVEL 4 • KRITIS!",
    lvl5: "LEVEL 5 • OVERBUDGET!",
    q1: "Keuanganmu super aman! Pertahankan ritme hematnya ya ✨",
    q2: "Sudah lewat setengah budget. Tetap ingat batas harianmu ya 👀",
    q3: "Lampu kuning! Budget mingguanmu tinggal sedikit lagi nih ⚠️",
    q4: "Hampir tembus batas! Mode hemat ketat diaktifkan 🚨",
    q5: "Waduh, budget mingguan sudah terlewat! Yuk evaluasi di Recap 😵‍💫",
    tipOver: "Stop pengeluaran non-pokok sampai akhir minggu (mode puasa jajan).",
    tipTodayOver: "Jatah jajan hari ini sudah terlampaui. Tahan jajan sampai besok ya!",
    tipCareful: "Pakai maksimal {x} lagi untuk sisa hari ini agar tidak tembus batas.",
    tipSafe: "Kamu masih punya ruang aman {x} untuk sisa hari ini.",
    tipSave: "Kalau ada sisa jatah di malam hari, yuk tabung di menu Tabungan!",
    recapQuote: "Cek aliran uangmu per minggu, bulan, atau tahun! Foto strukmu juga tersimpan rapi di sini.",
    vaultQuote: "Total semua dompetmu ada {x}.",
    goalQuote: "Pasang tenggat waktu & tabung nominal bebas sesuai kemampuanmu!",
    gradeS: "Luar biasa! Kamu jago banget menjaga batas keuangan 🌟",
    gradeA: "Pengelolaan keuanganmu sudah sangat sehat!",
    gradeB: "Sudah cukup baik, tinggal jaga konsistensi biar makin hemat.",
    gradeC: "Cukup tipis dari batas aman. Perlu ekstra hati-hati.",
    gradeD: "Pengeluaran melewati batas. Yuk rem kategori terbesar!",
    gradeEmpty: "Belum ada transaksi di periode ini.",
  },
  en: {
    record: "ADD",
    totalBalance: "YOUR BALANCE",
    accountDetail: "Accounts →",
    incomeMonth: "Monthly Income",
    expenseMonth: "Monthly Expense",
    out: "EXPENSE",
    in: "INCOME",
    transfer: "TRANSFER",
    tapMe: "Tap me!",
    dailyGuide: "Today's Spending Guide",
    daysLeft: "{n} days left",
    safeToday: "Safe to Spend Today",
    allowance: "Limit",
    used: "Used",
    dailySplit: "Estimated Daily Split:",
    food: "Food (60%)",
    transport: "Transport (25%)",
    snack: "Treats (15%)",
    whatToDo: "Action Plan:",
    weeklyLimit: "Weekly Limit",
    setLimit: "Edit Limit",
    recentTx: "Recent Transactions",
    seeRecap: "View Recap →",
    noTx: "No records yet. Tap + ADD above to start!",
    navHome: "Home",
    navRecap: "Recap",
    navAccounts: "Wallets",
    navGoals: "Goals",
    navProfile: "Profile",
    weekly: "WEEKLY",
    monthly: "MONTHLY",
    yearly: "YEARLY",
    reportCard: "Financial Grade",
    income: "Income",
    expense: "Expense",
    net: "Net",
    byCat: "Spending by Category",
    txHistory: "Transaction History",
    all: "All",
    withPhoto: "With Photo",
    travelOff: "Travel Mode",
    saveProfile: "SAVE PROFILE",
    saved: "✓ SAVED!",
    saveTx: "SAVE TRANSACTION",
    menuTitle: "Menu & Settings",
    appLang: "App Language",
    liveRate: "Live Rate",
    defaultRate: "Default Rate",
    seeGuide: "View Guide / Opening",
    exportData: "Export Backup Data",
    resetData: "Reset All Data",
    switchOff: "Change / Off",
    editProfile: "Edit Profile",
    close: "Close",
    cover: "Cover",
    pickChar: "Pick Character (15)",
    delPhoto: "Delete Photo",
    editInfoTitle: "Edit Profile & Budget",
    nickname: "Nickname",
    country: "Country",
    birthDate: "Birth Date (Zodiac & Age)",
    jobStatus: "Occupation / Status",
    jobDetail: "Detail (Major / Field)",
    weeklyBudgetRp: "Weekly Budget Limit (IDR)",
    yearsOld: "Years Old",
    addAccount: "+ Add Wallet / Bank",
    accNamePh: "Name (e.g., Bank, Cash, E-Wallet)",
    initBalPh: "Initial balance (IDR)",
    save: "SAVE",
    createGoal: "Create Savings Goal",
    goalNamePh: "Goal name (e.g., Vacation, iPad)",
    goalTargetPh: "Target amount (IDR)",
    targetDate: "Target Date",
    btnCreateGoal: "+ CREATE GOAL",
    collected: "Collected",
    remaining: "Remaining",
    noDeadline: "No deadline",
    overdue: "Overdue",
    achieved: "Goal Achieved! 🎉",
    savePerDay: "Save around",
    day: "day",
    freeAmountPh: "Custom amount (IDR)",
    btnSaveGoal: "+ SAVE",
    chartTitle: "Progress Chart",
    notePh: "Paste notif or note (e.g. 'coffee 25k', 'DANA Rp35.000')",
    photoOpt: "Photo / Receipt / Scan",
    camera: "Camera",
    gallery: "Gallery",
    scanReceipt: "Scan Receipt",
    scanning: "Scanning...",
    toAcc: "To",
    lvl1: "LEVEL 1 • SUPER SAFE",
    lvl2: "LEVEL 2 • STAY ALERT",
    lvl3: "LEVEL 3 • BE CAREFUL!",
    lvl4: "LEVEL 4 • CRITICAL!",
    lvl5: "LEVEL 5 • OVERBUDGET!",
    q1: "Your finances are super safe! Keep up the great habit ✨",
    q2: "Past half your budget. Remember your daily limit 👀",
    q3: "Yellow light! Your weekly budget is getting low ⚠️",
    q4: "Almost at the limit! Strict saving mode activated 🚨",
    q5: "Oops, weekly budget exceeded! Let's review in Recap 😵‍💫",
    tipOver: "Pause non-essential spending until the end of the week.",
    tipTodayOver: "Today's limit is exceeded. Hold off spending until tomorrow!",
    tipCareful: "Spend at most {x} more today to stay within your limit.",
    tipSafe: "You still have {x} safe room left for today.",
    tipSave: "If you have leftovers tonight, put them into your Goals!",
    recapQuote: "Check your cashflow weekly, monthly, or yearly! Your receipt photos are saved here.",
    vaultQuote: "Your total balance across all wallets is {x}.",
    goalQuote: "Set a deadline & save any amount you want!",
    gradeS: "Amazing! You're a master at managing your budget 🌟",
    gradeA: "Your financial management is super healthy!",
    gradeB: "Pretty good, just stay consistent to save even more.",
    gradeC: "Getting close to the limit. Be extra careful.",
    gradeD: "Spending exceeded the limit. Let's cut the top category!",
    gradeEmpty: "No transactions in this period yet.",
  },
};

const JOB_OPTIONS = [
  "Pelajar",
  "Mahasiswa",
  "Karyawan Swasta",
  "PNS / BUMN",
  "Freelancer",
  "Kreator / Seniman",
  "Wirausaha / Bisnis",
  "Ibu Rumah Tangga",
  "Lainnya",
];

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
  "#FF2E93",
  "#FFE066",
  "#A855F7",
  "#FFFFFF",
  "#F472B6",
  "#FACC15",
  "#C084FC",
];

const formatIDR = (num) => {
  const n = Number(num) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
};

const formatShortDate = (iso) => {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "-";
  }
};

function compressImage(file, maxDim = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderAdjustedPhoto(src, zoom, panX, panY, outW, outH, boxW, boxH) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#141218";
      ctx.fillRect(0, 0, outW, outH);

      const baseScale = Math.max(boxW / img.width, boxH / img.height);
      const scaleRatio = outW / boxW;
      const drawW = img.width * baseScale * zoom * scaleRatio;
      const drawH = img.height * baseScale * zoom * scaleRatio;
      const cx = outW / 2 + panX * scaleRatio;
      const cy = outH / 2 + panY * scaleRatio;

      ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
      resolve(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.src = src;
  });
}

function parseSmartText(text) {
  if (!text) return null;
  let foundAmount = 0;

  const rbMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|ribu|k)\b/i);
  if (rbMatch) {
    foundAmount = Math.round(parseFloat(rbMatch[1].replace(",", ".")) * 1000);
  } else {
    const matches = [...text.matchAll(/(?:rp\.?|idr)?\s*(\d{1,3}(?:[.,]\d{3})+|\d{4,})/gi)];
    if (matches.length > 0) {
      // Ambil angka terbesar (biasanya total pembayaran di nota)
      const nums = matches.map((m) => parseInt(m[1].replace(/[.,]/g, ""), 10)).filter((n) => n >= 500);
      if (nums.length > 0) foundAmount = Math.max(...nums);
    }
  }

  let suggestedCat = null;
  const lower = text.toLowerCase();
  if (/makan|nasi|ayam|mie|kopi|coffee|boba|teh|snack|jajan|bakso|soto|warteg|gofood|grabfood|shopeefood|resto|cafe/.test(lower)) {
    suggestedCat = "Makan & Minum";
  } else if (/grab|gojek|bensin|pertamax|parkir|tol|kereta|krl|mrt|transjakarta|bus|tiket/.test(lower)) {
    suggestedCat = "Transportasi";
  } else if (/kuota|pulsa|listrik|pln|wifi|air|tagihan|langganan/.test(lower)) {
    suggestedCat = "Tagihan & Kuota";
  } else if (/baju|kaos|sepatu|shopee|tokopedia|belanja|skin|buku|indomaret|alfamart|struk|total/.test(lower)) {
    suggestedCat = "Belanja";
  } else if (/nonton|bioskop|game|konser|healing|liburan/.test(lower)) {
    suggestedCat = "Hiburan";
  }

  let walletHint = null;
  if (/dana/.test(lower)) walletHint = "DANA";
  else if (/shopeepay|shopee/.test(lower)) walletHint = "ShopeePay";
  else if (/ovo/.test(lower)) walletHint = "OVO";
  else if (/gopay/.test(lower)) walletHint = "GoPay";

  return {
    amount: foundAmount > 0 ? foundAmount : null,
    category: suggestedCat,
    walletHint,
  };
}

/* Scan Teks Nota via Tesseract.js (CDN) */
async function scanReceiptImage(dataUrl) {
  if (!window.Tesseract) {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  const res = await window.Tesseract.recognize(dataUrl, "ind+eng");
  return res?.data?.text || "";
}

function getZodiacAndAge(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - d.getFullYear();
  const mDiff = today.getMonth() - d.getMonth();
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < d.getDate())) age--;

  const month = d.getMonth() + 1;
  const day = d.getDate();

  let sign = "Capricorn";
  let emoji = "♑";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    sign = "Aquarius"; emoji = "♒";
  } else if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) {
    sign = "Pisces"; emoji = "♓";
  } else if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    sign = "Aries"; emoji = "♈";
  } else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    sign = "Taurus"; emoji = "♉";
  } else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    sign = "Gemini"; emoji = "♊";
  } else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    sign = "Cancer"; emoji = "♋";
  } else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    sign = "Leo"; emoji = "♌";
  } else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    sign = "Virgo"; emoji = "♍";
  } else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    sign = "Libra"; emoji = "♎";
  } else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    sign = "Scorpio"; emoji = "♏";
  } else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    sign = "Sagitarius"; emoji = "♐";
  }

  return { age: Math.max(0, age), sign, emoji };
}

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

function getFinancialLevel(pct, t) {
  if (pct < 50) {
    return {
      level: 1,
      badge: t.lvl1,
      color: "#FFE066",
      cardBg: "#141218",
      defaultFace: "starry",
      defaultQuote: t.q1,
      tapReactions: [
        { face: "starry", quote: t.q1 },
        { face: "wink", quote: t.tipSave },
        { face: "laugh", quote: "Hehe! ✨" },
      ],
    };
  }
  if (pct < 75) {
    return {
      level: 2,
      badge: t.lvl2,
      color: "#FFE066",
      cardBg: "#3B0764",
      defaultFace: "calm",
      defaultQuote: t.q2,
      tapReactions: [
        { face: "wink", quote: t.q2 },
        { face: "blush", quote: "😳💗" },
        { face: "calm", quote: t.tipSave },
      ],
    };
  }
  if (pct < 90) {
    return {
      level: 3,
      badge: t.lvl3,
      color: "#FFE066",
      cardBg: "#581C87",
      defaultFace: "surprised",
      defaultQuote: t.q3,
      tapReactions: [
        { face: "surprised", quote: t.q3 },
        { face: "worried", quote: t.tipOver },
        { face: "blush", quote: "💗" },
      ],
    };
  }
  if (pct < 100) {
    return {
      level: 4,
      badge: t.lvl4,
      color: "#FF85C0",
      cardBg: "#831843",
      defaultFace: "worried",
      defaultQuote: t.q4,
      tapReactions: [
        { face: "worried", quote: t.q4 },
        { face: "surprised", quote: t.tipOver },
        { face: "dizzy", quote: "😵‍💫" },
      ],
    };
  }
  return {
    level: 5,
    badge: t.lvl5,
    color: "#FFE066",
    cardBg: "#BE185D",
    defaultFace: "dizzy",
    defaultQuote: t.q5,
    tapReactions: [
      { face: "dizzy", quote: t.q5 },
      { face: "worried", quote: t.tipOver },
      { face: "surprised", quote: "🚫💸" },
    ],
  };
}

function NikotoAvatar({ charId = 1, size = 80, face = "calm", onTap }) {
  const ch = NIKOTO_CHARACTERS.find((c) => c.id === charId) || NIKOTO_CHARACTERS[0];
  const gradId = `nikotoAv-${ch.id}-${size}`;

  const renderBody = () => {
    switch (ch.shape) {
      case "cat":
        return <path d="M28 50 L22 20 L48 34 Q65 28 82 34 L108 20 L102 50 C114 64, 112 96, 94 108 C78 116, 52 116, 36 108 C18 96, 16 64, 28 50 Z" fill={`url(#${gradId})`} />;
      case "bunny":
        return (
          <>
            <ellipse cx="44" cy="28" rx="11" ry="24" transform="rotate(-12 44 28)" fill={`url(#${gradId})`} />
            <ellipse cx="86" cy="28" rx="11" ry="24" transform="rotate(12 86 28)" fill={`url(#${gradId})`} />
            <circle cx="65" cy="76" r="40" fill={`url(#${gradId})`} />
          </>
        );
      case "cloud":
        return <path d="M36 98 C20 98, 12 84, 18 70 C14 54, 28 40, 44 42 C52 26, 78 26, 86 42 C102 40, 116 54, 112 70 C118 84, 110 98, 94 98 Z" fill={`url(#${gradId})`} />;
      case "flower":
        return (
          <>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle key={deg} cx={65 + Math.cos((deg * Math.PI) / 180) * 32} cy={66 + Math.sin((deg * Math.PI) / 180) * 32} r="22" fill={`url(#${gradId})`} />
            ))}
            <circle cx="65" cy="66" r="32" fill={`url(#${gradId})`} />
          </>
        );
      case "ghost":
        return <path d="M25 106 L25 60 C25 32, 43 18, 65 18 C87 18, 105 32, 105 60 L105 106 Q95 96 85 106 Q75 96 65 106 Q55 96 45 106 Q35 96 25 106 Z" fill={`url(#${gradId})`} />;
      case "bear":
        return (
          <>
            <circle cx="32" cy="34" r="16" fill={`url(#${gradId})`} />
            <circle cx="98" cy="34" r="16" fill={`url(#${gradId})`} />
            <circle cx="65" cy="70" r="42" fill={`url(#${gradId})`} />
          </>
        );
      case "flame":
        return <path d="M65 12 C82 32, 106 48, 106 76 C106 98, 88 114, 65 114 C42 114, 24 98, 24 76 C24 54, 42 44, 48 26 C54 38, 60 24, 65 12 Z" fill={`url(#${gradId})`} />;
      case "crown":
        return (
          <>
            <path d="M32 42 L36 16 L54 32 L65 12 L76 32 L94 16 L98 42 Z" fill="#FFE066" />
            <rect x="22" y="38" width="86" height="74" rx="36" fill={`url(#${gradId})`} />
          </>
        );
      case "moon":
        return <circle cx="65" cy="66" r="44" fill={`url(#${gradId})`} />;
      case "heart":
        return <path d="M65 112 C65 112, 18 82, 18 48 C18 30, 32 18, 48 18 C57 18, 62 24, 65 30 C68 24, 73 18, 82 18 C98 18, 112 30, 112 48 C112 82, 65 112, 65 112 Z" fill={`url(#${gradId})`} />;
      case "gem":
        return <polygon points="65,12 108,48 92,110 38,110 22,48" fill={`url(#${gradId})`} />;
      case "alien":
        return (
          <>
            <line x1="45" y1="30" x2="36" y2="14" stroke={ch.c2} strokeWidth="5" strokeLinecap="round" />
            <circle cx="36" cy="14" r="6" fill="#FFE066" />
            <line x1="85" y1="30" x2="94" y2="14" stroke={ch.c2} strokeWidth="5" strokeLinecap="round" />
            <circle cx="94" cy="14" r="6" fill="#FF2E93" />
            <ellipse cx="65" cy="70" rx="44" ry="38" fill={`url(#${gradId})`} />
          </>
        );
      case "sun":
        return (
          <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <circle key={deg} cx={65 + Math.cos((deg * Math.PI) / 180) * 42} cy={66 + Math.sin((deg * Math.PI) / 180) * 42} r="12" fill="#FFE066" />
            ))}
            <circle cx="65" cy="66" r="38" fill={`url(#${gradId})`} />
          </>
        );
      case "dino":
        return (
          <>
            <circle cx="52" cy="24" r="10" fill="#FFE066" />
            <circle cx="72" cy="22" r="10" fill="#FF2E93" />
            <circle cx="90" cy="32" r="9" fill="#FFE066" />
            <rect x="20" y="30" width="90" height="82" rx="40" fill={`url(#${gradId})`} />
          </>
        );
      default:
        return <path d="M65 14 C73 14, 79 26, 88 26 C98 26, 108 20, 110 30 C112 40, 102 52, 106 62 C112 72, 120 79, 114 90 C108 101, 92 104, 82 108 C72 112, 58 112, 48 108 C38 104, 22 101, 16 90 C10 79, 18 72, 24 62 C28 52, 18 40, 20 30 C22 20, 32 26, 42 26 C51 26, 57 14, 65 14 Z" fill={`url(#${gradId})`} />;
    }
  };

  return (
    <div onClick={onTap} className={onTap ? "cursor-pointer select-none inline-flex" : "select-none inline-flex"}>
      <svg width={size} height={size} viewBox="0 0 130 130" fill="none">
        <defs>
          <linearGradient id={gradId} x1="20" y1="15" x2="110" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={ch.c1} />
            <stop offset="55%" stopColor={ch.c2} />
            <stop offset="100%" stopColor={ch.c3} />
          </linearGradient>
        </defs>
        {renderBody()}
        <ellipse cx="38" cy="76" rx="8" ry="5" fill="#FF2E93" opacity="0.4" />
        <ellipse cx="92" cy="76" rx="8" ry="5" fill="#FF2E93" opacity="0.4" />
        {face === "wink" ? (
          <>
            <circle cx="46" cy="63" r="6.5" fill="#141218" />
            <path d="M46 58 L47.2 61.8 L51 63 L47.2 64.2 L46 68 L44.8 64.2 L41 63 L44.8 61.8 Z" fill="#FFFFFF" />
            <path d="M76 64 Q84 57 92 64" stroke="#141218" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="46" cy="63" r="6.5" fill="#141218" />
            <path d="M46 58 L47.2 61.8 L51 63 L47.2 64.2 L46 68 L44.8 64.2 L41 63 L44.8 61.8 Z" fill="#FFFFFF" />
            <circle cx="84" cy="63" r="6.5" fill="#141218" />
            <path d="M84 58 L85.2 61.8 L89 63 L85.2 64.2 L84 68 L82.8 64.2 L79 63 L82.8 61.8 Z" fill="#FFFFFF" />
          </>
        )}
        <circle cx="42" cy="74" r="2" fill="#141218" />
        <circle cx="88" cy="74" r="2" fill="#141218" />
        <path d="M57 78 Q61 84 65 79 Q69 84 73 78" stroke="#141218" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function NikotoMascot({ face = "calm", isBouncing = false, onTap, size = 104, palette = "gold" }) {
  const gradId = `nikotoBody-${palette}-${size}`;
  const colors = {
    gold: ["#FFE066", "#FFB02E", "#FF6B4A"],
    pink: ["#F9A8D4", "#FF2E93", "#BE185D"],
    purple: ["#DDD6FE", "#A855F7", "#6D28D9"],
    mint: ["#A7F3D0", "#34D399", "#059669"],
  }[palette] || ["#FFE066", "#FFB02E", "#FF6B4A"];

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Sentuh Maskot"
      className={`relative select-none focus:outline-none transition-transform duration-200 active:scale-90 ${
        isBouncing ? "scale-115" : "hover:scale-105 nikoto-float"
      }`}
    >
      <svg width={size} height={size} viewBox="0 0 130 130" fill="none" className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]">
        <defs>
          <linearGradient id={gradId} x1="20" y1="15" x2="110" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={colors[0]} />
            <stop offset="55%" stopColor={colors[1]} />
            <stop offset="100%" stopColor={colors[2]} />
          </linearGradient>
          <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </radialGradient>
        </defs>
        <path d="M16 26 L18 31 L23 33 L18 35 L16 40 L14 35 L9 33 L14 31 Z" fill="#FF2E93" />
        <path d="M114 20 L115.5 24 L119.5 25.5 L115.5 27 L114 31 L112.5 27 L108.5 25.5 L112.5 24 Z" fill="#FFE066" />
        <path d="M65 14 C73 14, 79 26, 88 26 C98 26, 108 20, 110 30 C112 40, 102 52, 106 62 C112 72, 120 79, 114 90 C108 101, 92 104, 82 108 C72 112, 58 112, 48 108 C38 104, 22 101, 16 90 C10 79, 18 72, 24 62 C28 52, 18 40, 20 30 C22 20, 32 26, 42 26 C51 26, 57 14, 65 14 Z" fill={`url(#${gradId})`} />
        <ellipse cx="36" cy="76" rx={face === "blush" ? "13" : "9"} ry={face === "blush" ? "8" : "5.5"} fill="#FF2E93" opacity="0.45" />
        <ellipse cx="94" cy="76" rx={face === "blush" ? "13" : "9"} ry={face === "blush" ? "8" : "5.5"} fill="#FF2E93" opacity="0.45" />
        <path d={face === "worried" ? "M35 52 Q44 47 51 54" : "M36 49 Q45 44 53 48"} stroke="#141218" strokeWidth="3" strokeLinecap="round" />
        <path d={face === "worried" ? "M95 52 Q86 47 79 54" : "M94 49 Q85 44 77 48"} stroke="#141218" strokeWidth="3" strokeLinecap="round" />
        {(face === "calm" || face === "blush" || face === "worried") && (
          <>
            <path d="M35 61 Q45 52 55 61 Q45 69 35 61 Z" fill="#FFFFFF" />
            <circle cx="45" cy="61" r="6" fill="url(#eyeGlow)" />
            <path d="M45 56 L46.3 59.7 L50 61 L46.3 62.3 L45 66 L43.7 62.3 L40 61 L43.7 59.7 Z" fill="#FFFFFF" />
            <path d="M34 61 Q45 51 56 61" stroke="#141218" strokeWidth="3" strokeLinecap="round" />
            <path d="M75 61 Q85 52 95 61 Q85 69 75 61 Z" fill="#FFFFFF" />
            <circle cx="85" cy="61" r="6" fill="url(#eyeGlow)" />
            <path d="M85 56 L86.3 59.7 L90 61 L86.3 62.3 L85 66 L83.7 62.3 L80 61 L83.7 59.7 Z" fill="#FFFFFF" />
            <path d="M74 61 Q85 51 96 61" stroke="#141218" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {face === "wink" && (
          <>
            <path d="M35 61 Q45 52 55 61 Q45 69 35 61 Z" fill="#FFFFFF" />
            <circle cx="45" cy="61" r="6" fill="url(#eyeGlow)" />
            <path d="M45 56 L46.3 59.7 L50 61 L46.3 62.3 L45 66 L43.7 62.3 L40 61 L43.7 59.7 Z" fill="#FFFFFF" />
            <path d="M34 61 Q45 51 56 61" stroke="#141218" strokeWidth="3" strokeLinecap="round" />
            <path d="M76 62 Q85 55 94 62" stroke="#141218" strokeWidth="3.4" strokeLinecap="round" />
          </>
        )}
        {face === "laugh" && (
          <>
            <path d="M36 62 Q45 53 54 62" stroke="#141218" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M76 62 Q85 53 94 62" stroke="#141218" strokeWidth="3.4" strokeLinecap="round" />
          </>
        )}
        {face === "surprised" && (
          <>
            <circle cx="45" cy="61" r="8.5" fill="#FFFFFF" stroke="#141218" strokeWidth="2.5" />
            <circle cx="45" cy="61" r="4.5" fill="#FF2E93" />
            <circle cx="43.5" cy="59.5" r="1.8" fill="#FFFFFF" />
            <circle cx="85" cy="61" r="8.5" fill="#FFFFFF" stroke="#141218" strokeWidth="2.5" />
            <circle cx="85" cy="61" r="4.5" fill="#FF2E93" />
            <circle cx="83.5" cy="59.5" r="1.8" fill="#FFFFFF" />
          </>
        )}
        {face === "starry" && (
          <>
            <path d="M45 51 L48 58 L55 61 L48 64 L45 71 L42 64 L35 61 L42 58 Z" fill="#FF2E93" />
            <path d="M85 51 L88 58 L95 61 L88 64 L85 71 L82 64 L75 61 L82 58 Z" fill="#FFE066" />
          </>
        )}
        {face === "dizzy" && (
          <>
            <path d="M39 56 L51 66 M51 56 L39 66" stroke="#141218" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M79 56 L91 66 M91 56 L79 66" stroke="#141218" strokeWidth="3.2" strokeLinecap="round" />
          </>
        )}
        <circle cx="41" cy="72" r="2" fill="#141218" />
        <circle cx="89" cy="72" r="2" fill="#141218" />
        {face === "laugh" ? (
          <path d="M55 75 Q65 89 75 75 Z" fill="#FF2E93" stroke="#141218" strokeWidth="2.4" strokeLinejoin="round" />
        ) : face === "surprised" ? (
          <ellipse cx="65" cy="80" rx="5" ry="6" fill="#FF2E93" stroke="#141218" strokeWidth="2.4" />
        ) : face === "worried" || face === "dizzy" ? (
          <path d="M58 82 Q65 76 72 82" stroke="#141218" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path d="M57 77 Q61 83 65 78 Q69 83 73 77" stroke="#141218" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </button>
  );
}

function PhotoAdjustModal({ rawSrc, mode, onCancel, onConfirm }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const isAvatar = mode === "avatar";
  const boxW = isAvatar ? 220 : 300;
  const boxH = isAvatar ? 220 : 150;

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    setPan({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleSave = async () => {
    const outW = isAvatar ? 420 : 800;
    const outH = isAvatar ? 420 : 400;
    const finalDataUrl = await renderAdjustedPhoto(
      rawSrc,
      zoom,
      pan.x,
      pan.y,
      outW,
      outH,
      boxW,
      boxH
    );
    onConfirm(finalDataUrl);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white text-[#141218] border-4 border-[#141218] rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase text-[#7C3AED] flex items-center gap-1.5">
            <Move className="w-4 h-4" /> Adjust {isAvatar ? "Foto Profil" : "Sampul"}
          </h3>
          <button type="button" onClick={onCancel} className="p-1 hover:bg-black/10 rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[11px] font-semibold text-[#52525B] text-center">
          Geser gambar untuk posisi & atur zoom di bawah
        </p>

        <div className="flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: boxW, height: boxH }}
            className={`relative overflow-hidden bg-[#141218] border-3 border-[#141218] cursor-grab active:cursor-grabbing select-none touch-none ${
              isAvatar ? "rounded-3xl" : "rounded-2xl"
            }`}
          >
            <img
              src={rawSrc}
              alt="Adjust"
              draggable={false}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="w-full h-full object-cover pointer-events-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#7C3AED]">
            <span className="flex items-center gap-1">
              <ZoomIn className="w-3.5 h-3.5" /> Zoom
            </span>
            <span>{zoom.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="1"
            max="2.5"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-full accent-[#FF2E93]"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="px-3.5 py-2.5 rounded-2xl bg-[#FAF5FF] text-[#141218] text-xs font-extrabold border-2 border-[#141218]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-2xl bg-[#FFE066] text-[#141218] text-xs font-extrabold border-2 border-[#141218] shadow-[0_3px_0_#141218]"
          >
            TERAPKAN FOTO
          </button>
        </div>
      </div>
    </div>
  );
}

function MoneyVal({ amount, prefix = "", isTravel, formatMoney, className = "", subClassName = "" }) {
  return (
    <span className={`inline-flex flex-col leading-tight ${className}`}>
      <span>
        {prefix}
        {formatMoney(amount)}
      </span>
      {isTravel && (
        <span className={`text-[10px] font-bold opacity-75 mt-0.5 ${subClassName}`}>
          ≈ {prefix}
          {formatIDR(amount)}
        </span>
      )}
    </span>
  );
}

function OnboardingModal({ profile, onFinish, onQuickSave }) {
  const [step, setStep] = useState(0);
  const [quickName, setQuickName] = useState(profile.name === "Teman Moody" ? "" : profile.name);
  const [quickBudget, setQuickBudget] = useState(String(profile.weeklyBudget || 250000));

  const slides = [
    {
      badge: "STEP 1 / 5 • WELCOME",
      title: "MY MONEY MOOD!",
      desc: "Catat keuangan seru biar selalu tahu batas jajan harian, level dompetmu, dan target tabunganmu.",
      palette: "gold",
      face: "starry",
      hasQuickSetup: true,
    },
    {
      badge: "STEP 2 / 5 • CATAT & SCAN NOTA",
      title: "Catat Cepat + Scan Nota",
      desc: "Klik + CATAT di pojok kanan atas. Bisa foto struk, scan nota otomatis, atau paste teks notifikasi DANA/ShopeePay/OVO!",
      palette: "pink",
      face: "wink",
      tips: [
        "🔴 KELUAR: Catat jajan, makan, belanja",
        "🟡 MASUK: Catat gaji, uang saku, bonus",
        "🧾 SCAN NOTA: Otomatis baca nominal dari foto struk",
      ],
    },
    {
      badge: "STEP 3 / 5 • LEVEL & JATAH HARIAN",
      title: "Tau Batas Jajan Setiap Hari",
      desc: "Ekspresi Moody berubah dari Level 1 (Aman) sampai Level 5 (Overbudget). Cek kartu kuning di Home untuk jatah jajan hari ini!",
      palette: "purple",
      face: "surprised",
      tips: [
        "💡 Otomatis membagi jatah Makan, Transport & Jajan",
        "✨ Tap badan Moody kapan saja untuk lihat reaksinya!",
      ],
    },
    {
      badge: "STEP 4 / 5 • LOGIN GMAIL & MENU (☰)",
      title: "Sinkron Gmail, Kurs Live & Bahasa",
      desc: "Buka menu (☰) di kiri atas untuk Mode Luar Negeri (kurs terbaru otomatis!) & ganti bahasa. Login Gmail di Profil biar sinkron lintas HP/laptop!",
      palette: "mint",
      face: "laugh",
      tips: [
        "✈️ Mode Luar Negeri tetap menampilkan setara Rupiah (≈ Rp)!",
        "🎨 Pilih 15 Karakter Nikoto, Adjust Foto, Wallpaper & Zodiak di Profil.",
      ],
    },
    {
      badge: "STEP 5 / 5 • SIAP MULAI!",
      title: "Yuk Mulai Atur Keuanganmu!",
      desc: "Semua datamu tersimpan aman dan bisa disinkronkan lewat akun Gmail.",
      palette: "gold",
      face: "starry",
      isLast: true,
    },
  ];

  const current = slides[step];

  const handleNext = () => {
    playPopSound(1);
    if (step === 0) {
      onQuickSave(quickName.trim() || profile.name, Number(quickBudget) || profile.weeklyBudget);
    }
    if (step < slides.length - 1) setStep(step + 1);
    else onFinish();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#141218]/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-white text-[#141218] rounded-3xl border-4 border-[#141218] shadow-[0_10px_0_#FF2E93] overflow-hidden my-auto">
        <div className="bg-[#7C3AED] px-5 pt-4 pb-6 text-white relative">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold bg-[#141218] text-[#FFE066] px-2.5 py-1 rounded-full">
              {current.badge}
            </span>
            <button type="button" onClick={onFinish} className="text-xs font-extrabold text-white/80 hover:text-white underline">
              Skip
            </button>
          </div>
          <div className="flex justify-center py-1">
            <NikotoMascot face={current.face} palette={current.palette} size={104} onTap={() => playPopSound(1)} />
          </div>
          <div className="flex justify-center gap-1.5 mt-3">
            {slides.map((_, i) => (
              <div key={i} className={`h-2 rounded-full transition-all ${i === step ? "w-7 bg-[#FFE066]" : "w-2 bg-white/35"}`} />
            ))}
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="text-center space-y-1.5">
            <h2 className="text-xl font-extrabold text-[#141218] leading-tight">{current.title}</h2>
            <p className="text-xs sm:text-sm text-[#52525B] font-medium leading-relaxed">{current.desc}</p>
          </div>

          {current.hasQuickSetup && (
            <div className="bg-[#FAF5FF] p-3.5 rounded-2xl border-2 border-[#141218] space-y-2.5">
              <input type="text" placeholder="Nama panggilanmu..." value={quickName} onChange={(e) => setQuickName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#141218] text-sm font-bold" />
              <div>
                <label className="block text-[10px] font-extrabold text-[#52525B] mb-1">Batas Budget Mingguan (Rp)</label>
                <input type="number" value={quickBudget} onChange={(e) => setQuickBudget(e.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#141218] text-sm font-bold" />
              </div>
            </div>
          )}

          {current.tips && (
            <div className="bg-[#FFE066]/40 p-3.5 rounded-2xl border-2 border-[#141218] space-y-2">
              {current.tips.map((tip, idx) => (
                <p key={idx} className="text-xs font-bold text-[#141218] leading-snug">{tip}</p>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="px-4 py-3 rounded-2xl bg-[#FAF5FF] text-[#141218] font-extrabold text-xs border-2 border-[#141218] flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> BACK
              </button>
            )}
            <button type="button" onClick={handleNext} className="flex-1 py-3 rounded-2xl bg-[#FF2E93] hover:bg-[#E61E80] text-white font-extrabold text-sm border-2 border-[#141218] shadow-[0_4px_0_#141218] flex items-center justify-center gap-1 transition active:translate-y-0.5">
              {current.isLast ? <>START! ✨</> : <>NEXT <ChevronRight className="w-4 h-4" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoalLineChart({ history = [], target = 1, formatMoney, isTravel, title }) {
  const [selectedIdx, setSelectedIdx] = useState(null);

  const points = useMemo(() => {
    const base = [{ date: "Start", total: 0 }];
    const items = (history || []).map((h) => ({
      date: formatShortDate(h.date),
      total: h.total,
    }));
    const merged = [...base, ...items];
    if (merged.length === 1) merged.push({ date: "Now", total: 0 });
    return merged;
  }, [history]);

  const W = 280;
  const H = 96;
  const padX = 14;
  const padY = 14;
  const maxVal = Math.max(target, ...points.map((p) => p.total), 1);

  const coords = points.map((p, idx) => {
    const x = padX + (points.length > 1 ? (idx / (points.length - 1)) * (W - padX * 2) : 0);
    const y = H - padY - (p.total / maxVal) * (H - padY * 2);
    return { ...p, x, y };
  });

  const polylineStr = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaStr = `${padX},${H - padY} ${polylineStr} ${coords[coords.length - 1].x},${H - padY}`;
  const activePoint =
    selectedIdx !== null && coords[selectedIdx] ? coords[selectedIdx] : coords[coords.length - 1];

  return (
    <div className="bg-white/6 rounded-2xl p-3 border border-white/10 space-y-2">
      <div className="flex items-start justify-between text-[11px] gap-2">
        <span className="font-bold text-[#FFE066]">{title}</span>
        <div className="text-right text-white/80 font-semibold">
          <div>
            {activePoint.date}: <b className="text-white">{formatMoney(activePoint.total)}</b>
          </div>
          {isTravel && (
            <div className="text-[10px] text-[#FFE066]/85">≈ {formatIDR(activePoint.total)}</div>
          )}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-24 overflow-visible">
        <defs>
          <linearGradient id="goalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE066" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFE066" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <line x1={padX} y1={padY} x2={W - padX} y2={padY} stroke="#FF2E93" strokeDasharray="4 4" strokeWidth="1.2" opacity="0.7" />
        <polygon points={areaStr} fill="url(#goalGrad)" />
        <polyline fill="none" stroke="#FFE066" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polylineStr} />
        {coords.map((c, i) => (
          <g key={i} onClick={() => setSelectedIdx(i)} className="cursor-pointer">
            <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
            <circle
              cx={c.x}
              cy={c.y}
              r={selectedIdx === i || (selectedIdx === null && i === coords.length - 1) ? 5 : 3.5}
              fill={i === coords.length - 1 ? "#FF2E93" : "#FFE066"}
              stroke="#141218"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_DATA,
          ...parsed,
          profile: { ...DEFAULT_DATA.profile, ...(parsed.profile || {}) },
        };
      }
    } catch (e) {}
    return DEFAULT_DATA;
  });

  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return !localStorage.getItem(ONBOARDING_KEY);
    } catch {
      return true;
    }
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showCharPicker, setShowCharPicker] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState(null);

  // ==================== FIREBASE GMAIL AUTH & CLOUD SYNC ====================
  const [fbConfig, setFbConfig] = useState(() => {
    try {
      const c = localStorage.getItem(FIREBASE_CFG_KEY);
      return c ? JSON.parse(c) : { apiKey: "", authDomain: "", projectId: "" };
    } catch {
      return { apiKey: "", authDomain: "", projectId: "" };
    }
  });
  const [showFbSetup, setShowFbSetup] = useState(false);
  const [gmailUser, setGmailUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState("");
  const fbRefs = useRef({ auth: null, db: null, provider: null, signIn: null, signOut: null, doc: null, setDoc: null, getDoc: null, uid: null });
  const skipNextCloudSave = useRef(false);

  const initFirebaseCloud = async (cfg) => {
    if (!cfg?.apiKey || !cfg?.projectId) return;
    try {
      const [{ initializeApp, getApps }, authMod, fsMod] = await Promise.all([
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"),
      ]);

      const app = getApps().length
        ? getApps()[0]
        : initializeApp({
            apiKey: cfg.apiKey.trim(),
            authDomain: (cfg.authDomain || `${cfg.projectId.trim()}.firebaseapp.com`).trim(),
            projectId: cfg.projectId.trim(),
          });

      const auth = authMod.getAuth(app);
      const db = fsMod.getFirestore(app);
      const provider = new authMod.GoogleAuthProvider();

      fbRefs.current = {
        auth,
        db,
        provider,
        signIn: authMod.signInWithPopup,
        signOut: authMod.signOut,
        doc: fsMod.doc,
        setDoc: fsMod.setDoc,
        getDoc: fsMod.getDoc,
        uid: null,
      };

      authMod.onAuthStateChanged(auth, async (user) => {
        if (user) {
          setGmailUser(user);
          fbRefs.current.uid = user.uid;
          setCloudStatus("Memuat cloud...");
          try {
            const snap = await fsMod.getDoc(fsMod.doc(db, "users", user.uid));
            if (snap.exists() && snap.data()?.payload) {
              skipNextCloudSave.current = true;
              const cloudPayload = snap.data().payload;
              setData((prev) => ({
                ...prev,
                ...cloudPayload,
                profile: { ...prev.profile, ...(cloudPayload.profile || {}) },
              }));
              setCloudStatus("✓ Tersinkron");
            } else {
              await fsMod.setDoc(fsMod.doc(db, "users", user.uid), {
                email: user.email,
                payload: data,
                updatedAt: new Date().toISOString(),
              });
              setCloudStatus("✓ Cloud Siap");
            }
          } catch {
            setCloudStatus("Mode Offline");
          }
        } else {
          setGmailUser(null);
          fbRefs.current.uid = null;
          setCloudStatus("");
        }
      });
    } catch {
      setCloudStatus("Cek config Firebase");
    }
  };

  useEffect(() => {
    if (fbConfig?.apiKey && fbConfig?.projectId) {
      initFirebaseCloud(fbConfig);
    }
  }, [fbConfig.apiKey, fbConfig.projectId]);

  const handleSaveFbConfig = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(FIREBASE_CFG_KEY, JSON.stringify(fbConfig));
    } catch {}
    setShowFbSetup(false);
    initFirebaseCloud(fbConfig);
  };

  const handleGmailLogin = async () => {
    if (!fbConfig?.apiKey || !fbConfig?.projectId) {
      setShowFbSetup(true);
      return;
    }
    const { auth, provider, signIn } = fbRefs.current;
    if (!auth || !signIn) {
      await initFirebaseCloud(fbConfig);
    }
    try {
      await fbRefs.current.signIn(fbRefs.current.auth, fbRefs.current.provider);
    } catch (err) {
      alert("Gagal login Gmail. Pastikan Google Sign-In sudah aktif di Firebase Console.");
    }
  };

  const handleGmailLogout = async () => {
    try {
      if (fbRefs.current.auth && fbRefs.current.signOut) {
        await fbRefs.current.signOut(fbRefs.current.auth);
      }
      setGmailUser(null);
      setCloudStatus("");
    } catch {}
  };

  // Simpan otomatis ke Firestore saat login Gmail & data berubah
  useEffect(() => {
    if (!gmailUser || !fbRefs.current.uid || !fbRefs.current.db) return;
    if (skipNextCloudSave.current) {
      skipNextCloudSave.current = false;
      return;
    }
    const tmr = setTimeout(async () => {
      try {
        setCloudStatus("Menyimpan...");
        await fbRefs.current.setDoc(
          fbRefs.current.doc(fbRefs.current.db, "users", fbRefs.current.uid),
          {
            email: gmailUser.email,
            payload: data,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        setCloudStatus("✓ Tersimpan");
      } catch {
        setCloudStatus("Gagal sync");
      }
    }, 800);
    return () => clearTimeout(tmr);
  }, [data, gmailUser]);

  const [liveRates, setLiveRates] = useState({});
  const [ratesUpdatedAt, setRatesUpdatedAt] = useState("");
  const [isFetchingRates, setIsFetchingRates] = useState(false);

  const [tab, setTab] = useState("home");
  const [recapPeriod, setRecapPeriod] = useState("month");
  const [recapPhotoOnly, setRecapPhotoOnly] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const [showTxModal, setShowTxModal] = useState(false);
  const [txType, setTxType] = useState("expense");
  const [isScanning, setIsScanning] = useState(false);

  const [tapStep, setTapStep] = useState(-1);
  const [isBouncing, setIsBouncing] = useState(false);
  const [subMascotFace, setSubMascotFace] = useState("wink");

  const [txAmount, setTxAmount] = useState("");
  const [txCategory, setTxCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [txAccount, setTxAccount] = useState("");
  const [txToAccount, setTxToAccount] = useState("");
  const [txNote, setTxNote] = useState("");
  const [txPhoto, setTxPhoto] = useState("");

  const txCameraRef = useRef(null);
  const txGalleryRef = useRef(null);
  const scanInputRef = useRef(null);
  const avatarCameraRef = useRef(null);
  const avatarGalleryRef = useRef(null);
  const bannerCameraRef = useRef(null);
  const bannerGalleryRef = useRef(null);

  const [newAccName, setNewAccName] = useState("");
  const [newAccBalance, setNewAccBalance] = useState("");
  const [editingAccId, setEditingAccId] = useState(null);
  const [editAccName, setEditAccName] = useState("");
  const [editAccBalance, setEditAccBalance] = useState("");

  const [newGoalName, setNewGoalName] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalDeadline, setNewGoalDeadline] = useState("");
  const [goalInputs, setGoalInputs] = useState({});

  const [editName, setEditName] = useState(data.profile.name);
  const [editBudget, setEditBudget] = useState(String(data.profile.weeklyBudget));
  const [editBirthDate, setEditBirthDate] = useState(data.profile.birthDate || "");
  const [editJob, setEditJob] = useState(data.profile.job || "Mahasiswa");
  const [editJobDetail, setEditJobDetail] = useState(data.profile.jobDetail || "");
  const [editCountry, setEditCountry] = useState(data.profile.country || "Indonesia");
  const [savedNotice, setSavedNotice] = useState(false);

  const lang = data.profile.language === "en" ? "en" : "id";
  const t = T[lang] || T.id;

  const isTravel = !!data.profile.travelMode;
  const currCode = data.profile.travelCurrency || "THB";
  const currObj = CURRENCIES[currCode] || CURRENCIES.THB;

  const fetchLiveRates = async () => {
    setIsFetchingRates(true);
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/IDR");
      const json = await res.json();
      if (json && json.rates) {
        const mapped = {};
        Object.keys(CURRENCIES).forEach((code) => {
          if (json.rates[code] && json.rates[code] > 0) {
            const val = 1 / json.rates[code];
            mapped[code] = val >= 100 ? Math.round(val) : Number(val.toFixed(2));
          }
        });
        setLiveRates(mapped);
        setRatesUpdatedAt(
          new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
        );
      }
    } catch (e) {} finally {
      setIsFetchingRates(false);
    }
  };

  useEffect(() => {
    fetchLiveRates();
  }, []);

  const activeRate =
    Number(data.profile.customRates?.[currCode]) ||
    liveRates[currCode] ||
    currObj.defaultRate;

  const formatMoney = (idrAmount) => {
    const n = Number(idrAmount) || 0;
    if (!isTravel) return formatIDR(n);
    const converted = n / activeRate;
    const decimals = currCode === "JPY" || currCode === "KRW" ? 0 : 2;
    const formatted = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    }).format(converted);
    return `${currObj.symbol}${formatted}`;
  };

  const formatMoneyWithRp = (idrAmount) => {
    if (!isTravel) return formatIDR(idrAmount);
    return `${formatMoney(idrAmount)} (≈ ${formatIDR(idrAmount)})`;
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      alert("Storage full. Try deleting some old transaction photos.");
    }
  }, [data]);

  useEffect(() => {
    if (data.accounts.length > 0 && !txAccount) setTxAccount(data.accounts[0].id);
    if (data.accounts.length > 1 && !txToAccount) setTxToAccount(data.accounts[1].id);
  }, [data.accounts, txAccount, txToAccount]);

  const finishOnboarding = () => {
    try {
      localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {}
    setShowOnboarding(false);
  };

  const handleQuickOnboardingSave = (name, budget) => {
    setEditName(name);
    setEditBudget(String(budget));
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name,
        weeklyBudget: Math.max(1000, budget),
      },
    }));
  };

  const zodiacInfo = useMemo(
    () => getZodiacAndAge(data.profile.birthDate),
    [data.profile.birthDate]
  );

  const countryFlag =
    COUNTRIES.find((c) => c.name === data.profile.country)?.flag || "🌍";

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

    data.transactions.forEach((tx) => {
      const d = new Date(tx.date);
      const isSameMonth =
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (isSameMonth) {
        if (tx.type === "income") monthIncome += tx.amount;
        if (tx.type === "expense") monthExpense += tx.amount;
      }
      if (d >= startOfWeek) {
        if (tx.type === "income") weekIncome += tx.amount;
        if (tx.type === "expense") weekExpense += tx.amount;
      }
      if (tx.type === "expense" && d >= startOfToday) {
        todayExpense += tx.amount;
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
    };
  }, [data]);

  const finLevel = useMemo(
    () => getFinancialLevel(stats.rawPercent, t),
    [stats.rawPercent, t]
  );

  const actionPlan = useMemo(() => {
    const tips = [];
    if (stats.rawPercent >= 100) {
      tips.push(t.tipOver);
    } else if (stats.isOverToday) {
      tips.push(t.tipTodayOver);
    } else if (stats.rawPercent >= 75) {
      tips.push(t.tipCareful.replace("{x}", formatMoneyWithRp(stats.todayRemaining)));
    } else {
      tips.push(t.tipSafe.replace("{x}", formatMoneyWithRp(stats.todayRemaining)));
      tips.push(t.tipSave);
    }
    return tips;
  }, [stats, isTravel, currCode, activeRate, t]);

  useEffect(() => {
    setTapStep(-1);
  }, [finLevel.level, lang]);

  const recapData = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const filtered = data.transactions.filter((tx) => {
      const d = new Date(tx.date);
      if (recapPeriod === "week") return d >= startOfWeek;
      if (recapPeriod === "month") {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      return d.getFullYear() === now.getFullYear();
    });

    let income = 0;
    let expense = 0;
    const byCat = {};

    filtered.forEach((tx) => {
      if (tx.type === "income") income += tx.amount;
      if (tx.type === "expense") {
        expense += tx.amount;
        byCat[tx.category] = (byCat[tx.category] || 0) + tx.amount;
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
    const photoCount = filtered.filter((tx) => !!tx.photo).length;
    const list = recapPhotoOnly ? filtered.filter((tx) => !!tx.photo) : filtered;

    let grade = "A";
    let gradeMsg = t.gradeA;
    if (stats.rawPercent >= 100 || (income > 0 && expense > income)) {
      grade = "D";
      gradeMsg = t.gradeD;
    } else if (stats.rawPercent >= 85) {
      grade = "C";
      gradeMsg = t.gradeC;
    } else if (stats.rawPercent >= 60) {
      grade = "B";
      gradeMsg = t.gradeB;
    } else if (expense === 0 && income === 0) {
      grade = "-";
      gradeMsg = t.gradeEmpty;
    } else if (stats.rawPercent < 40 && net >= 0) {
      grade = "S";
      gradeMsg = t.gradeS;
    }

    return { income, expense, net, categories, grade, gradeMsg, count: filtered.length, photoCount, list };
  }, [data.transactions, recapPeriod, recapPhotoOnly, stats.rawPercent, t]);

  const handleMascotTap = () => {
    const next = (tapStep + 1) % finLevel.tapReactions.length;
    setTapStep(next);
    setIsBouncing(true);
    playPopSound(finLevel.level);
    setTimeout(() => setIsBouncing(false), 260);
  };

  const handleSubMascotTap = () => {
    const faces = ["wink", "starry", "laugh", "blush", "surprised"];
    const next = faces[(faces.indexOf(subMascotFace) + 1) % faces.length];
    setSubMascotFace(next);
    playPopSound(1);
  };

  const activeFace = tapStep >= 0 ? finLevel.tapReactions[tapStep].face : finLevel.defaultFace;
  const activeQuote = tapStep >= 0 ? finLevel.tapReactions[tapStep].quote : finLevel.defaultQuote;

  const toggleTravelMode = () => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, travelMode: !prev.profile.travelMode },
    }));
  };

  const setTravelCurrency = (code) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, travelCurrency: code },
    }));
  };

  const setLanguage = (code) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, language: code },
    }));
  };

  const handleSelectCharacter = (charId) => {
    playPopSound(1);
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, avatar: "", avatarCharId: charId },
    }));
    setShowCharPicker(false);
  };

  const handleRemoveProfileImage = (field) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, [field]: "" },
    }));
  };

  const openModal = (type) => {
    setTxType(type);
    setTxCategory(type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
    setTxAmount("");
    setTxNote("");
    setTxPhoto("");
    if (data.accounts.length > 0) setTxAccount(data.accounts[0].id);
    if (data.accounts.length > 1) setTxToAccount(data.accounts[1].id);
    setShowTxModal(true);
  };

  const handleSmartDetect = () => {
    const parsed = parseSmartText(txNote);
    if (!parsed) return;
    if (parsed.amount) setTxAmount(String(parsed.amount));
    if (parsed.category && txType === "expense") setTxCategory(parsed.category);
    if (parsed.walletHint) {
      const matched = data.accounts.find((a) =>
        a.name.toLowerCase().includes(parsed.walletHint.toLowerCase())
      );
      if (matched) setTxAccount(matched.id);
    }
    playPopSound(1);
  };

  const handlePickTxPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 640, 0.72);
      setTxPhoto(compressed);
    } catch {
      alert("Gagal memuat foto.");
    }
    e.target.value = "";
  };

  const handleScanReceipt = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanning(true);
    try {
      const compressed = await compressImage(file, 800, 0.78);
      setTxPhoto(compressed);
      const rawText = await scanReceiptImage(compressed);
      const cleanLine = rawText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 3)
        .join(" • ");
      if (cleanLine) setTxNote((prev) => prev || cleanLine.slice(0, 90));
      const parsed = parseSmartText(rawText);
      if (parsed?.amount) setTxAmount(String(parsed.amount));
      if (parsed?.category && txType === "expense") setTxCategory(parsed.category);
      playPopSound(1);
    } catch {
      alert("Gagal scan nota. Coba foto ulang dengan pencahayaan lebih jelas.");
    } finally {
      setIsScanning(false);
      e.target.value = "";
    }
  };

  const handlePickProfileImageForAdjust = async (e, mode) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 900, 0.82);
      setAdjustTarget({ mode, src: compressed });
    } catch {
      alert("Gagal memuat gambar.");
    }
    e.target.value = "";
  };

  const handleConfirmAdjustedPhoto = (finalUrl) => {
    if (!adjustTarget) return;
    const field = adjustTarget.mode;
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, [field]: finalUrl },
    }));
    setAdjustTarget(null);
    playPopSound(1);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const rawNum = Number(txAmount);
    if (!rawNum || rawNum <= 0) return;

    const amountInIDR = isTravel ? Math.round(rawNum * activeRate) : rawNum;

    const newTx = {
      id: "tx-" + Date.now(),
      type: txType,
      amount: amountInIDR,
      category: txType === "transfer" ? "Transfer" : txCategory,
      accountId: txAccount,
      toAccountId: txType === "transfer" ? txToAccount : null,
      note: txNote.trim(),
      photo: txPhoto || "",
      date: new Date().toISOString(),
    };

    const updatedAccounts = data.accounts.map((acc) => {
      if (txType === "expense" && acc.id === txAccount) return { ...acc, balance: acc.balance - amountInIDR };
      if (txType === "income" && acc.id === txAccount) return { ...acc, balance: acc.balance + amountInIDR };
      if (txType === "transfer") {
        if (acc.id === txAccount) return { ...acc, balance: acc.balance - amountInIDR };
        if (acc.id === txToAccount) return { ...acc, balance: acc.balance + amountInIDR };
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
      transactions: prev.transactions.filter((x) => x.id !== tx.id),
    }));
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!newAccName.trim()) return;
    const colors = ["#FFE066", "#FF2E93", "#A855F7", "#FFFFFF", "#F472B6"];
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
    if (data.accounts.length <= 1) return;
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
        {
          id: "goal-" + Date.now(),
          name: newGoalName.trim(),
          target,
          deadline: newGoalDeadline || "",
          current: 0,
          history: [],
        },
      ],
    }));
    setNewGoalName("");
    setNewGoalTarget("");
    setNewGoalDeadline("");
  };

  const handleAddGoalCustom = (id) => {
    const rawNum = Number(goalInputs[id]);
    if (!rawNum || rawNum <= 0) return;
    const numInIDR = isTravel ? Math.round(rawNum * activeRate) : rawNum;

    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== id) return g;
        const nextTotal = g.current + numInIDR;
        const nextHistory = [
          ...(g.history || []),
          { date: new Date().toISOString(), amount: numInIDR, total: nextTotal },
        ];
        return { ...g, current: nextTotal, history: nextHistory };
      }),
    }));
    setGoalInputs((prev) => ({ ...prev, [id]: "" }));
    playPopSound(1);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: editName.trim() || "Teman Moody",
        weeklyBudget: Math.max(1000, Number(editBudget) || 250000),
        birthDate: editBirthDate,
        job: editJob,
        jobDetail: editJobDetail.trim(),
        country: editCountry,
      },
    }));
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      setIsEditingProfile(false);
    }, 900);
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
    if (window.confirm("Reset semua data ke awal?")) {
      setData(DEFAULT_DATA);
      setEditName(DEFAULT_DATA.profile.name);
      setEditBudget(String(DEFAULT_DATA.profile.weeklyBudget));
      setEditBirthDate("");
      setEditJob("Mahasiswa");
      setEditJobDetail("");
      setEditCountry("Indonesia");
      setMenuOpen(false);
    }
  };

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        background:
          "linear-gradient(180deg, #7C3AED 0%, #9333EA 40%, #6D28D9 70%, #141218 70%, #0D0B10 100%)",
      }}
    >
      {showOnboarding && (
        <OnboardingModal
          profile={data.profile}
          onFinish={finishOnboarding}
          onQuickSave={handleQuickOnboardingSave}
        />
      )}

      {adjustTarget && (
        <PhotoAdjustModal
          rawSrc={adjustTarget.src}
          mode={adjustTarget.mode}
          onCancel={() => setAdjustTarget(null)}
          onConfirm={handleConfirmAdjustedPhoto}
        />
      )}

      {/* Modal Konfigurasi Firebase Gmail */}
      {showFbSetup && (
        <div onClick={() => setShowFbSetup(false)} className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveFbConfig}
            className="w-full max-w-sm bg-white text-[#141218] border-4 border-[#141218] rounded-3xl p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-[#7C3AED] flex items-center gap-1.5">
                <Cloud className="w-4 h-4" /> Hubungkan Gmail Cloud
              </h3>
              <button type="button" onClick={() => setShowFbSetup(false)} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-[#52525B] font-medium">
              Masukkan config Firebase Web App kamu agar login Gmail & sinkron lintas HP/laptop aktif:
            </p>
            <input
              type="text"
              placeholder="apiKey (AIzaSy...)"
              value={fbConfig.apiKey}
              onChange={(e) => setFbConfig({ ...fbConfig, apiKey: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF5FF] border-2 border-[#141218] text-xs font-bold"
              required
            />
            <input
              type="text"
              placeholder="projectId (my-money-mood-...)"
              value={fbConfig.projectId}
              onChange={(e) => setFbConfig({ ...fbConfig, projectId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF5FF] border-2 border-[#141218] text-xs font-bold"
              required
            />
            <input
              type="text"
              placeholder="authDomain (opsional)"
              value={fbConfig.authDomain}
              onChange={(e) => setFbConfig({ ...fbConfig, authDomain: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF5FF] border-2 border-[#141218] text-xs font-bold"
            />
            <button type="submit" className="w-full py-2.5 rounded-2xl bg-[#FFE066] text-xs font-extrabold border-2 border-[#141218]">
              SIMPAN & AKTIFKAN GMAIL
            </button>
          </form>
        </div>
      )}

      {/* ==================== SIDEBAR MENU GARIS TIGA (☰) ==================== */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-80 max-w-[85vw] bg-[#141218] text-white h-full border-r-3 border-[#FFE066] p-5 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#FFE066] uppercase tracking-wider">
                  {t.menuTitle}
                </span>
                <button onClick={() => setMenuOpen(false)} className="p-1.5 bg-white/10 hover:bg-white/20 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-white/8 rounded-2xl p-4 border border-white/15 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#FFE066] flex items-center gap-1.5">
                    <Plane className="w-4 h-4" /> {t.travelOff}
                  </span>
                  <button
                    type="button"
                    onClick={toggleTravelMode}
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold border border-black ${
                      isTravel ? "bg-[#FF2E93] text-white" : "bg-white text-[#141218]"
                    }`}
                  >
                    {isTravel ? "ON" : "OFF"}
                  </button>
                </div>

                <select
                  value={currCode}
                  onChange={(e) => setTravelCurrency(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1F1B29] border border-white/20 text-xs font-bold text-white"
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} - {c.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center justify-between text-[11px] text-white/80 bg-black/30 px-3 py-2 rounded-xl">
                  <div>
                    <div className="font-bold text-white">
                      1 {currCode} ≈ {formatIDR(activeRate)}
                    </div>
                    <div className="text-[10px] text-[#FFE066]">
                      {ratesUpdatedAt ? `${t.liveRate} (${ratesUpdatedAt})` : t.defaultRate}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={fetchLiveRates}
                    disabled={isFetchingRates}
                    className="p-1.5 bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg text-white"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFetchingRates ? "animate-spin" : ""}`} />
                  </button>
                </div>
              </div>

              <div className="bg-white/8 rounded-2xl p-4 border border-white/15 space-y-2">
                <label className="text-xs font-extrabold text-[#FF85C0] flex items-center gap-1.5">
                  <Globe className="w-4 h-4" /> {t.appLang}
                </label>
                <select
                  value={lang}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1F1B29] border border-white/20 text-xs font-bold text-white"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setShowOnboarding(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FFE066] text-[#141218] text-xs font-extrabold"
                >
                  <BookOpen className="w-4 h-4" /> {t.seeGuide}
                </button>
                <button
                  onClick={handleExport}
                  className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold"
                >
                  <Download className="w-4 h-4 text-[#FFE066]" /> {t.exportData}
                </button>
                <button
                  onClick={handleReset}
                  className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FF2E93]/20 hover:bg-[#FF2E93]/30 text-[#FF85C0] text-xs font-bold"
                >
                  <RotateCcw className="w-4 h-4" /> {t.resetData}
                </button>
              </div>
            </div>

            <p className="text-[10px] text-white/40 text-center pt-4">
              MY MONEY MOOD • Nikoto Edition ✨
            </p>
          </aside>
        </div>
      )}

      {/* ==================== TOP BAR ==================== */}
      <header className="sticky top-0 z-20 px-4 pt-3 pb-2">
        <div className="max-w-xl mx-auto bg-[#FF2E93] text-white rounded-full px-3 py-2 border-2 border-[#141218] shadow-[0_5px_0_#141218] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Menu"
              className="p-1.5 bg-[#141218] text-[#FFE066] rounded-full hover:bg-black/80 transition active:scale-95 shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button onClick={() => setTab("profile")} className="flex items-center gap-1.5 min-w-0">
              {data.profile.avatar ? (
                <img
                  src={data.profile.avatar}
                  alt="Avatar"
                  className="w-7 h-7 rounded-full object-cover border-2 border-[#141218] shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#141218] border border-white/25 flex items-center justify-center shrink-0 overflow-hidden">
                  <NikotoAvatar charId={data.profile.avatarCharId || 1} size={24} />
                </div>
              )}
              <span className="text-xs font-extrabold truncate text-white">
                {countryFlag} {data.profile.name}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isTravel && (
              <button
                onClick={() => setMenuOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#141218] text-[#FFE066] border border-[#FFE066]"
              >
                <Plane className="w-3 h-3" /> {currCode}
              </button>
            )}
            <button
              onClick={() => openModal("expense")}
              className="flex items-center gap-1 bg-[#FFE066] hover:bg-[#FFD13B] text-[#141218] px-3.5 py-1 rounded-full text-xs font-extrabold border-2 border-[#141218] shadow-[0_3px_0_#141218] transition active:translate-y-0.5"
            >
              <Plus className="w-3.5 h-3.5" /> {t.record}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-2 space-y-5">
        <div className="text-center py-1">
          <h1 className="text-3xl sm:text-4xl tracking-tight leading-none">
            MY MONEY MOOD!
          </h1>
        </div>

        {isTravel && (
          <div className="bg-[#141218] text-white rounded-2xl px-3.5 py-2.5 border-2 border-[#FFE066] flex items-center justify-between gap-2">
            <div className="text-xs font-bold flex items-center gap-2">
              <Plane className="w-4 h-4 text-[#FFE066] shrink-0" />
              <span>
                1 {currCode} ≈ <b className="text-[#FFE066]">{formatIDR(activeRate)}</b>
              </span>
            </div>
            <button onClick={() => setMenuOpen(true)} className="text-[11px] font-extrabold bg-[#7C3AED] px-2.5 py-1 rounded-xl">
              {t.switchOff}
            </button>
          </div>
        )}

        {/* ==================== TAB HOME ==================== */}
        {tab === "home" && (
          <>
            <div className="bg-white text-[#141218] rounded-3xl p-5 border-3 border-[#141218] shadow-[0_8px_0_#141218] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider bg-[#FFE066] text-[#141218] px-3 py-1 rounded-full border-2 border-[#141218]">
                  {t.totalBalance}
                </span>
                <button onClick={() => setTab("accounts")} className="text-xs font-extrabold text-[#7C3AED] hover:underline">
                  {t.accountDetail}
                </button>
              </div>

              <div>
                <p className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#141218] break-words">
                  {formatMoney(stats.totalBalance)}
                </p>
                {isTravel && (
                  <p className="text-sm font-extrabold text-[#7C3AED] mt-1">
                    ≈ {formatIDR(stats.totalBalance)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="bg-[#FAF5FF] rounded-2xl p-3 border-2 border-[#141218]">
                  <p className="text-[10px] font-extrabold text-[#7C3AED] uppercase flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> {t.incomeMonth}
                  </p>
                  <div className="text-base sm:text-lg font-extrabold text-[#141218] mt-0.5">
                    <MoneyVal amount={stats.monthIncome} isTravel={isTravel} formatMoney={formatMoney} subClassName="text-[#7C3AED]" />
                  </div>
                </div>
                <div className="bg-[#FFF0F7] rounded-2xl p-3 border-2 border-[#141218]">
                  <p className="text-[10px] font-extrabold text-[#FF2E93] uppercase flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" /> {t.expenseMonth}
                  </p>
                  <div className="text-base sm:text-lg font-extrabold text-[#FF2E93] mt-0.5">
                    <MoneyVal amount={stats.monthExpense} isTravel={isTravel} formatMoney={formatMoney} subClassName="text-[#141218]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <button onClick={() => openModal("expense")} className="flex items-center justify-center gap-1.5 bg-[#FF2E93] hover:bg-[#E61E80] text-white py-3 rounded-2xl text-xs sm:text-sm font-extrabold border-2 border-[#141218] shadow-[0_5px_0_#141218] transition active:translate-y-0.5">
                <Minus className="w-4 h-4" /> {t.out}
              </button>
              <button onClick={() => openModal("income")} className="flex items-center justify-center gap-1.5 bg-[#FFE066] hover:bg-[#FACC15] text-[#141218] py-3 rounded-2xl text-xs sm:text-sm font-extrabold border-2 border-[#141218] shadow-[0_5px_0_#141218] transition active:translate-y-0.5">
                <Plus className="w-4 h-4" /> {t.in}
              </button>
              <button onClick={() => openModal("transfer")} className="flex items-center justify-center gap-1.5 bg-white hover:bg-[#F3E8FF] text-[#141218] py-3 rounded-2xl text-xs sm:text-sm font-extrabold border-2 border-[#141218] shadow-[0_5px_0_#141218] transition active:translate-y-0.5">
                <ArrowLeftRight className="w-4 h-4" /> {t.transfer}
              </button>
            </div>

            <div className="rounded-3xl p-5 text-white border-3 border-[#141218] shadow-[0_8px_0_#141218] transition-all duration-300 space-y-3" style={{ backgroundColor: finLevel.cardBg }}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1 rounded-full bg-white/15" style={{ color: finLevel.color }}>
                  {finLevel.level <= 2 ? <ShieldCheck className="w-3.5 h-3.5" /> : finLevel.level <= 4 ? <AlertTriangle className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
                  {finLevel.badge}
                </span>
                <span className="text-[11px] text-[#FFE066] font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {t.tapMe}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <NikotoMascot face={activeFace} isBouncing={isBouncing} onTap={handleMascotTap} palette="gold" />
                </div>
                <p className="text-sm sm:text-base font-bold text-white leading-snug">"{activeQuote}"</p>
              </div>
            </div>

            <div className="bg-[#FFE066] text-[#141218] rounded-3xl p-5 border-3 border-[#141218] shadow-[0_8px_0_#141218] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-[#141218]" />
                  <h2 className="text-base font-extrabold uppercase tracking-tight">{t.dailyGuide}</h2>
                </div>
                <span className="text-[11px] font-extrabold bg-[#141218] text-white px-2.5 py-0.5 rounded-full">
                  {t.daysLeft.replace("{n}", stats.daysLeft)}
                </span>
              </div>

              <div className="bg-white rounded-2xl p-4 border-2 border-[#141218] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#7C3AED]">{t.safeToday}</p>
                  <div className={`text-2xl sm:text-3xl font-extrabold mt-0.5 ${stats.isOverToday ? "text-[#FF2E93]" : "text-[#141218]"}`}>
                    <MoneyVal amount={stats.todayRemaining} isTravel={isTravel} formatMoney={formatMoney} subClassName="text-[#7C3AED] text-xs" />
                  </div>
                </div>
                <div className="text-right text-xs font-bold text-[#52525B] space-y-1">
                  <div>
                    {t.allowance}: {formatMoney(stats.dailyAllowance)}
                    {isTravel && <span className="block text-[10px] opacity-75">≈ {formatIDR(stats.dailyAllowance)}</span>}
                  </div>
                  <div className="text-[#FF2E93]">
                    {t.used}: {formatMoney(stats.todayExpense)}
                    {isTravel && <span className="block text-[10px] opacity-75">≈ {formatIDR(stats.todayExpense)}</span>}
                  </div>
                </div>
              </div>

              {stats.dailyAllowance > 0 && (
                <div className="bg-[#141218] text-white rounded-2xl p-3.5 space-y-1.5">
                  <p className="text-[11px] font-extrabold text-[#FFE066] uppercase">{t.dailySplit}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-white/65 block text-[10px]">{t.food}</span>
                      <MoneyVal amount={Math.floor(stats.dailyAllowance * 0.6)} isTravel={isTravel} formatMoney={formatMoney} className="font-bold" subClassName="text-[#FFE066]/80" />
                    </div>
                    <div>
                      <span className="text-white/65 block text-[10px]">{t.transport}</span>
                      <MoneyVal amount={Math.floor(stats.dailyAllowance * 0.25)} isTravel={isTravel} formatMoney={formatMoney} className="font-bold" subClassName="text-[#FFE066]/80" />
                    </div>
                    <div>
                      <span className="text-white/65 block text-[10px]">{t.snack}</span>
                      <MoneyVal amount={Math.floor(stats.dailyAllowance * 0.15)} isTravel={isTravel} formatMoney={formatMoney} className="font-bold" subClassName="text-[#FFE066]/80" />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-extrabold text-[#141218] uppercase">{t.whatToDo}</p>
                {actionPlan.map((tip, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs font-semibold text-[#141218] leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#141218] text-white rounded-3xl p-5 border-2 border-white/15 shadow-xl space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#FFE066] uppercase">
                      {t.weeklyLimit} ({stats.rawPercent}%)
                    </h2>
                    <p className="text-xs text-white/85 font-semibold">
                      {formatMoney(stats.weekExpense)} / {formatMoney(data.profile.weeklyBudget)}
                    </p>
                    {isTravel && (
                      <p className="text-[10px] text-[#FFE066]/80 font-bold">
                        ≈ {formatIDR(stats.weekExpense)} / {formatIDR(data.profile.weeklyBudget)}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setTab("profile");
                      setIsEditingProfile(true);
                    }}
                    className="text-xs font-extrabold bg-[#FF2E93] text-white px-3 py-1.5 rounded-xl"
                  >
                    {t.setLimit}
                  </button>
                </div>
                <div className="w-full h-3.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${stats.budgetPercent}%`,
                      background: stats.rawPercent >= 90 ? "#FF2E93" : "linear-gradient(90deg, #FFE066, #FF2E93)",
                    }}
                  />
                </div>
              </div>

              <hr className="border-white/10" />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-white uppercase">{t.recentTx}</h2>
                  <button onClick={() => setTab("recap")} className="text-xs font-bold text-[#FFE066] hover:underline">
                    {t.seeRecap}
                  </button>
                </div>
                {data.transactions.length === 0 ? (
                  <p className="text-xs text-white/60 text-center py-5">{t.noTx}</p>
                ) : (
                  <div className="space-y-2">
                    {data.transactions.slice(0, 6).map((tx) => {
                      const accName = data.accounts.find((a) => a.id === tx.accountId)?.name || "Wallet";
                      const signPrefix = tx.type === "income" ? "+" : tx.type === "expense" ? "-" : "";
                      return (
                        <div key={tx.id} className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-white/8 border border-white/10">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {tx.photo && (
                              <img src={tx.photo} alt="Photo" onClick={() => setPreviewPhoto(tx.photo)} className="w-10 h-10 rounded-xl object-cover border border-white/20 shrink-0 cursor-pointer" />
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate">{tx.category}</p>
                              <p className="text-[11px] text-white/60 truncate">
                                {formatShortDate(tx.date)} • {accName}
                                {tx.note ? ` • ${tx.note}` : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className={`text-sm font-extrabold text-right ${tx.type === "income" ? "text-[#FFE066]" : tx.type === "expense" ? "text-[#FF5EBA]" : "text-[#C084FC]"}`}>
                              <MoneyVal amount={tx.amount} prefix={signPrefix} isTravel={isTravel} formatMoney={formatMoney} className="items-end" subClassName="text-white/70" />
                            </div>
                            <button onClick={() => handleDeleteTx(tx)} className="text-white/40 hover:text-[#FF2E93] p-1">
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

        {/* ==================== TAB RECAP ==================== */}
        {tab === "recap" && (
          <div className="space-y-4">
            <div className="bg-[#141218] text-white rounded-3xl p-4 border-2 border-white/15 flex items-center gap-3">
              <NikotoMascot face={subMascotFace} onTap={handleSubMascotTap} size={76} palette="pink" />
              <div>
                <span className="text-[10px] font-extrabold uppercase text-[#FF5EBA]">Moody Recap ✨</span>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5">{t.recapQuote}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 bg-[#141218] p-1.5 rounded-2xl border-2 border-white/15 gap-1">
              {[
                { id: "week", label: t.weekly },
                { id: "month", label: t.monthly },
                { id: "year", label: t.yearly },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setRecapPeriod(p.id)}
                  className={`py-2 rounded-xl text-xs font-extrabold transition ${recapPeriod === p.id ? "bg-[#FFE066] text-[#141218]" : "text-white/75"}`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="bg-white text-[#141218] rounded-3xl p-5 border-3 border-[#141218] shadow-[0_8px_0_#141218] flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-extrabold shrink-0 bg-[#FF2E93] text-white border-2 border-[#141218]">
                {recapData.grade}
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#7C3AED] uppercase">{t.reportCard} ({recapData.count})</p>
                <p className="text-sm font-bold text-[#141218] mt-0.5 leading-snug">{recapData.gradeMsg}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#FFE066] text-[#141218] rounded-2xl p-3.5 border-2 border-[#141218] shadow-[0_5px_0_#141218]">
                <p className="text-[10px] font-extrabold uppercase">{t.income}</p>
                <div className="text-sm font-extrabold mt-1 break-words">
                  <MoneyVal amount={recapData.income} isTravel={isTravel} formatMoney={formatMoney} />
                </div>
              </div>
              <div className="bg-[#FF2E93] text-white rounded-2xl p-3.5 border-2 border-[#141218] shadow-[0_5px_0_#141218]">
                <p className="text-[10px] font-extrabold uppercase">{t.expense}</p>
                <div className="text-sm font-extrabold mt-1 break-words">
                  <MoneyVal amount={recapData.expense} isTravel={isTravel} formatMoney={formatMoney} />
                </div>
              </div>
              <div className="bg-[#141218] text-white rounded-2xl p-3.5 border-2 border-white/15">
                <p className="text-[10px] font-extrabold text-[#FFE066] uppercase">{t.net}</p>
                <div className={`text-sm font-extrabold mt-1 break-words ${recapData.net >= 0 ? "text-[#FFE066]" : "text-[#FF5EBA]"}`}>
                  <MoneyVal amount={recapData.net} prefix={recapData.net >= 0 ? "+" : ""} isTravel={isTravel} formatMoney={formatMoney} subClassName="text-white/75" />
                </div>
              </div>
            </div>

            <div className="bg-[#141218] text-white rounded-3xl p-5 border-2 border-white/15 space-y-3.5">
              <h2 className="text-sm font-extrabold text-[#FFE066] uppercase">{t.byCat}</h2>
              {recapData.categories.length === 0 ? (
                <p className="text-xs text-white/60 text-center py-4">-</p>
              ) : (
                <div className="space-y-3">
                  {recapData.categories.map((cat, idx) => (
                    <div key={cat.name} className="space-y-1.5">
                      <div className="flex justify-between items-start text-xs font-bold gap-2">
                        <span>{idx === 0 ? "🔥 " : ""}{cat.name}</span>
                        <div className="text-right text-[#FFE066]">
                          <div>{formatMoney(cat.amount)} ({cat.pct}%)</div>
                          {isTravel && <div className="text-[10px] text-white/70">≈ {formatIDR(cat.amount)}</div>}
                        </div>
                      </div>
                      <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${cat.pct}%`, backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#141218] text-white rounded-3xl p-5 border-2 border-white/15 space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-sm font-extrabold text-white uppercase">{t.txHistory}</h2>
                <div className="flex bg-white/10 p-1 rounded-xl gap-1">
                  <button onClick={() => setRecapPhotoOnly(false)} className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${!recapPhotoOnly ? "bg-[#FF2E93] text-white" : "text-white/70"}`}>
                    {t.all} ({recapData.count})
                  </button>
                  <button onClick={() => setRecapPhotoOnly(true)} className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 ${recapPhotoOnly ? "bg-[#FFE066] text-[#141218]" : "text-white/70"}`}>
                    <Camera className="w-3 h-3" /> {t.withPhoto} ({recapData.photoCount})
                  </button>
                </div>
              </div>

              {recapData.list.length === 0 ? (
                <p className="text-xs text-white/60 text-center py-6">-</p>
              ) : (
                <div className="space-y-2.5">
                  {recapData.list.map((tx) => {
                    const accName = data.accounts.find((a) => a.id === tx.accountId)?.name || "Wallet";
                    const signPrefix = tx.type === "income" ? "+" : tx.type === "expense" ? "-" : "";
                    return (
                      <div key={tx.id} className="p-3 rounded-2xl bg-white/8 border border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-white">{tx.category}</p>
                            <p className="text-[11px] text-white/60">
                              {formatShortDate(tx.date)} • {accName}
                              {tx.note ? ` • ${tx.note}` : ""}
                            </p>
                          </div>
                          <div className={`text-sm font-extrabold text-right ${tx.type === "income" ? "text-[#FFE066]" : tx.type === "expense" ? "text-[#FF5EBA]" : "text-[#C084FC]"}`}>
                            <MoneyVal amount={tx.amount} prefix={signPrefix} isTravel={isTravel} formatMoney={formatMoney} className="items-end" subClassName="text-white/70" />
                          </div>
                        </div>
                        {tx.photo && (
                          <img src={tx.photo} alt="Photo" onClick={() => setPreviewPhoto(tx.photo)} className="w-full max-h-48 object-cover rounded-xl border border-white/15 cursor-pointer" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB REKENING ==================== */}
        {tab === "accounts" && (
          <div className="space-y-4">
            <div className="bg-[#141218] text-white rounded-3xl p-4 border-2 border-white/15 flex items-center gap-3">
              <NikotoMascot face={subMascotFace} onTap={handleSubMascotTap} size={76} palette="purple" />
              <div>
                <span className="text-[10px] font-extrabold uppercase text-[#FFE066]">Moody Vault ✨</span>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5">
                  {t.vaultQuote.replace("{x}", formatMoneyWithRp(stats.totalBalance))}
                </p>
              </div>
            </div>

            <div className="bg-[#141218] text-white rounded-3xl p-5 border-2 border-white/15 space-y-3">
              <h2 className="text-base font-extrabold text-[#FFE066] uppercase">{t.navAccounts}</h2>
              <div className="space-y-2.5">
                {data.accounts.map((acc) => (
                  <div key={acc.id} className="p-4 rounded-2xl bg-white/8 border border-white/15 flex items-center justify-between gap-2" style={{ borderLeft: `6px solid ${acc.color || "#FFE066"}` }}>
                    {editingAccId === acc.id ? (
                      <div className="flex-1 flex flex-wrap gap-2">
                        <input type="text" value={editAccName} onChange={(e) => setEditAccName(e.target.value)} className="flex-1 min-w-[120px] px-3 py-1.5 rounded-xl bg-white text-sm text-[#141218] font-bold" />
                        <input type="number" value={editAccBalance} onChange={(e) => setEditAccBalance(e.target.value)} className="w-32 px-3 py-1.5 rounded-xl bg-white text-sm text-[#141218] font-bold" />
                        <button onClick={() => handleSaveEditAccount(acc.id)} className="p-2 bg-[#FFE066] text-[#141218] rounded-xl">
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm font-bold text-white">{acc.name}</p>
                          <div className="text-xl font-extrabold text-[#FFE066] mt-0.5">
                            <MoneyVal amount={acc.balance} isTravel={isTravel} formatMoney={formatMoney} subClassName="text-white/75 text-xs" />
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingAccId(acc.id);
                              setEditAccName(acc.name);
                              setEditAccBalance(String(acc.balance));
                            }}
                            className="p-2 text-[#FFE066] hover:bg-white/10 rounded-xl"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteAccount(acc.id)} className="p-2 text-[#FF5EBA] hover:bg-white/10 rounded-xl">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddAccount} className="bg-white text-[#141218] rounded-3xl p-5 border-3 border-[#141218] shadow-[0_8px_0_#141218] space-y-3">
              <h3 className="text-sm font-extrabold uppercase">{t.addAccount}</h3>
              <input type="text" placeholder={t.accNamePh} value={newAccName} onChange={(e) => setNewAccName(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-semibold" required />
              <input type="number" placeholder={t.initBalPh} value={newAccBalance} onChange={(e) => setNewAccBalance(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-semibold" />
              <button type="submit" className="w-full bg-[#FF2E93] text-white py-2.5 rounded-2xl text-sm font-extrabold border-2 border-[#141218] shadow-[0_4px_0_#141218]">
                {t.save}
              </button>
            </form>
          </div>
        )}

        {/* ==================== TAB TABUNGAN ==================== */}
        {tab === "goals" && (
          <div className="space-y-4">
            <div className="bg-[#141218] text-white rounded-3xl p-4 border-2 border-white/15 flex items-center gap-3">
              <NikotoMascot face={subMascotFace} onTap={handleSubMascotTap} size={76} palette="mint" />
              <div>
                <span className="text-[10px] font-extrabold uppercase text-[#FFE066]">Moody Goals ✨</span>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5">{t.goalQuote}</p>
              </div>
            </div>

            <form onSubmit={handleAddGoal} className="bg-white text-[#141218] rounded-3xl p-5 border-3 border-[#141218] shadow-[0_8px_0_#141218] space-y-3">
              <h2 className="text-base font-extrabold uppercase flex items-center gap-2">
                <Target className="w-5 h-5 text-[#FF2E93]" /> {t.createGoal}
              </h2>
              <input type="text" placeholder={t.goalNamePh} value={newGoalName} onChange={(e) => setNewGoalName(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-semibold" required />
              <input type="number" placeholder={t.goalTargetPh} value={newGoalTarget} onChange={(e) => setNewGoalTarget(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-semibold" required />
              <div>
                <label className="block text-xs font-extrabold text-[#7C3AED] mb-1">{t.targetDate}</label>
                <input type="date" value={newGoalDeadline} onChange={(e) => setNewGoalDeadline(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold" />
              </div>
              <button type="submit" className="w-full bg-[#FF2E93] text-white py-2.5 rounded-2xl text-sm font-extrabold border-2 border-[#141218] shadow-[0_4px_0_#141218]">
                {t.btnCreateGoal}
              </button>
            </form>

            {data.goals.map((g) => {
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              const remainPct = Math.max(0, 100 - pct);
              const remainRp = Math.max(0, g.target - g.current);

              let daysLeftText = t.noDeadline;
              let perDayRec = null;
              if (g.deadline) {
                const diffMs = new Date(g.deadline) - new Date();
                const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
                if (days > 0) {
                  daysLeftText = `${t.daysLeft.replace("{n}", days)} (${formatShortDate(g.deadline)})`;
                  if (remainRp > 0) perDayRec = Math.ceil(remainRp / days);
                } else if (remainRp > 0) {
                  daysLeftText = `${t.overdue} (${formatShortDate(g.deadline)})`;
                } else {
                  daysLeftText = t.achieved;
                }
              }

              return (
                <div key={g.id} className="bg-[#141218] text-white rounded-3xl p-5 border-2 border-white/15 space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-[#FFE066]">{g.name}</h3>
                      <p className="text-[11px] text-[#FF85C0] font-bold flex items-center gap-1 mt-0.5">
                        <Clock className="w-3.5 h-3.5" /> {daysLeftText}
                      </p>
                    </div>
                    <button onClick={() => setData((prev) => ({ ...prev, goals: prev.goals.filter((x) => x.id !== g.id) }))} className="text-white/40 hover:text-[#FF2E93]">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-white/8 rounded-2xl p-3 border border-white/10">
                      <p className="text-[10px] text-white/65 uppercase font-bold">{t.collected} ({pct}%)</p>
                      <div className="text-base font-extrabold text-[#FFE066] mt-0.5">
                        <MoneyVal amount={g.current} isTravel={isTravel} formatMoney={formatMoney} subClassName="text-white/75" />
                      </div>
                    </div>
                    <div className="bg-white/8 rounded-2xl p-3 border border-white/10">
                      <p className="text-[10px] text-white/65 uppercase font-bold">{t.remaining} ({remainPct}%)</p>
                      <div className="text-base font-extrabold text-[#FF5EBA] mt-0.5">
                        <MoneyVal amount={remainRp} isTravel={isTravel} formatMoney={formatMoney} subClassName="text-white/75" />
                      </div>
                    </div>
                  </div>

                  {perDayRec && (
                    <div className="bg-[#7C3AED]/30 border border-[#A855F7]/40 rounded-xl px-3 py-2 text-xs text-white/90">
                      💡 {t.savePerDay} <b className="text-[#FFE066]">{formatMoneyWithRp(perDayRec)}/{t.day}</b>.
                    </div>
                  )}

                  <GoalLineChart history={g.history} target={g.target} formatMoney={formatMoney} isTravel={isTravel} title={t.chartTitle} />

                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder={isTravel ? `(${currCode})` : t.freeAmountPh}
                        value={goalInputs[g.id] || ""}
                        onChange={(e) => setGoalInputs((prev) => ({ ...prev, [g.id]: e.target.value }))}
                        className="flex-1 px-3.5 py-2.5 rounded-2xl bg-white text-[#141218] text-sm font-bold"
                      />
                      <button type="button" onClick={() => handleAddGoalCustom(g.id)} className="bg-[#FFE066] hover:bg-[#FACC15] text-[#141218] px-4 py-2.5 rounded-2xl text-xs font-extrabold border-2 border-[#141218]">
                        {t.btnSaveGoal}
                      </button>
                    </div>
                    {isTravel && Number(goalInputs[g.id]) > 0 && (
                      <p className="text-[11px] font-bold text-[#FFE066]">
                        ≈ {formatIDR(Math.round(Number(goalInputs[g.id]) * activeRate))}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ==================== TAB PROFIL (+ LOGIN GMAIL + ADJUST FOTO + 15 KARAKTER) ==================== */}
        {tab === "profile" && (
          <div className="space-y-4">
            <div className="bg-white text-[#141218] rounded-3xl overflow-hidden border-3 border-[#141218] shadow-[0_8px_0_#141218]">
              <div
                className="relative h-40 w-full flex items-start justify-end p-3"
                style={{
                  background: data.profile.banner
                    ? `url(${data.profile.banner}) center/cover no-repeat`
                    : "linear-gradient(135deg, #FF2E93 0%, #7C3AED 55%, #FFE066 100%)",
                }}
              >
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => bannerCameraRef.current?.click()} className="bg-[#141218]/75 text-white p-2 rounded-xl backdrop-blur-xs">
                    <Camera className="w-4 h-4 text-[#FFE066]" />
                  </button>
                  <button type="button" onClick={() => bannerGalleryRef.current?.click()} className="bg-[#141218]/75 text-white px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 backdrop-blur-xs">
                    <ImageIcon className="w-3.5 h-3.5 text-[#FF5EBA]" /> {t.cover}
                  </button>
                  {data.profile.banner && (
                    <button
                      type="button"
                      onClick={() => handleRemoveProfileImage("banner")}
                      className="bg-[#FF2E93] text-white p-2 rounded-xl"
                      title={t.delPhoto}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <input ref={bannerCameraRef} type="file" accept="image/*" capture="environment" onChange={(e) => handlePickProfileImageForAdjust(e, "banner")} className="hidden" />
                <input ref={bannerGalleryRef} type="file" accept="image/*" onChange={(e) => handlePickProfileImageForAdjust(e, "banner")} className="hidden" />
              </div>

              <div className="px-5 pb-6 text-center">
                <div className="relative inline-block -mt-14 mb-3">
                  {data.profile.avatar ? (
                    <img
                      src={data.profile.avatar}
                      alt="Profile"
                      onClick={() => setAdjustTarget({ mode: "avatar", src: data.profile.avatar })}
                      className="w-28 h-28 rounded-3xl object-cover border-4 border-white shadow-lg bg-[#FAF5FF] cursor-pointer"
                    />
                  ) : (
                    <div
                      onClick={() => setShowCharPicker(true)}
                      className="w-28 h-28 rounded-3xl bg-[#141218] border-4 border-white shadow-lg flex items-center justify-center cursor-pointer"
                    >
                      <NikotoAvatar charId={data.profile.avatarCharId || 1} size={86} />
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 flex gap-1">
                    <button type="button" onClick={() => avatarCameraRef.current?.click()} className="p-1.5 bg-[#FFE066] text-[#141218] rounded-xl border-2 border-[#141218] shadow-xs" title={t.camera}>
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => avatarGalleryRef.current?.click()} className="p-1.5 bg-white text-[#7C3AED] rounded-xl border-2 border-[#141218] shadow-xs" title={t.gallery}>
                      <ImageIcon className="w-3.5 h-3.5" />
                    </button>
                    {data.profile.avatar && (
                      <button
                        type="button"
                        onClick={() => handleRemoveProfileImage("avatar")}
                        className="p-1.5 bg-[#FF2E93] text-white rounded-xl border-2 border-[#141218] shadow-xs"
                        title={t.delPhoto}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input ref={avatarCameraRef} type="file" accept="image/*" capture="user" onChange={(e) => handlePickProfileImageForAdjust(e, "avatar")} className="hidden" />
                  <input ref={avatarGalleryRef} type="file" accept="image/*" onChange={(e) => handlePickProfileImageForAdjust(e, "avatar")} className="hidden" />
                </div>

                <div className="mb-3">
                  <button
                    type="button"
                    onClick={() => setShowCharPicker(true)}
                    className="inline-flex items-center gap-1.5 bg-[#FAF5FF] hover:bg-[#F3E8FF] text-[#7C3AED] px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#141218]"
                  >
                    <Smile className="w-3.5 h-3.5" /> {t.pickChar}
                  </button>
                </div>

                <h2 className="text-2xl font-extrabold text-[#141218]">{data.profile.name}</h2>
                <p className="text-xs font-bold text-[#7C3AED] mt-0.5">
                  {data.profile.job}
                  {data.profile.jobDetail ? ` • ${data.profile.jobDetail}` : ""}
                </p>

                <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-[#141218] text-[#FFE066] px-3 py-1 rounded-full">
                    <MapPin className="w-3 h-3" /> {countryFlag} {data.profile.country}
                  </span>
                  {zodiacInfo && (
                    <>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-[#FFE066] text-[#141218] border-2 border-[#141218] px-3 py-1 rounded-full">
                        {zodiacInfo.emoji} {zodiacInfo.sign}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-[#FFF0F7] text-[#FF2E93] border-2 border-[#141218] px-3 py-1 rounded-full">
                        <Calendar className="w-3 h-3" /> {zodiacInfo.age} {t.yearsOld}
                      </span>
                    </>
                  )}
                </div>

                {/* Box Login / Log Out Gmail */}
                <div className="mt-4 p-3 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] flex items-center justify-between gap-2">
                  <div className="text-left min-w-0">
                    <p className="text-[10px] font-extrabold text-[#7C3AED] uppercase flex items-center gap-1">
                      <Cloud className="w-3 h-3" /> {gmailUser ? "Akun Gmail Tersambung" : "Sinkron Gmail"}
                    </p>
                    <p className="text-xs font-bold text-[#141218] truncate">
                      {gmailUser ? gmailUser.email : "Belum login (data tersimpan di perangkat ini)"}
                    </p>
                    {cloudStatus && (
                      <p className="text-[10px] font-extrabold text-[#FF2E93]">{cloudStatus}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowFbSetup(true)}
                      className="px-2.5 py-1.5 rounded-xl bg-white text-[#141218] text-[11px] font-extrabold border-2 border-[#141218]"
                      title="Setting Firebase"
                    >
                      Key
                    </button>
                    {gmailUser ? (
                      <button
                        type="button"
                        onClick={handleGmailLogout}
                        className="px-3 py-1.5 rounded-xl bg-[#141218] text-[#FFE066] text-[11px] font-extrabold flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Log Out
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleGmailLogin}
                        className="px-3 py-1.5 rounded-xl bg-[#FFE066] text-[#141218] text-[11px] font-extrabold border-2 border-[#141218] flex items-center gap-1"
                      >
                        <LogIn className="w-3.5 h-3.5" /> Gmail
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t-2 border-[#FAF5FF] flex items-center justify-between gap-2 text-left">
                  <div>
                    <p className="text-[10px] font-extrabold text-[#7C3AED] uppercase">{t.weeklyLimit}</p>
                    <p className="text-base font-extrabold text-[#141218]">
                      {formatMoneyWithRp(data.profile.weeklyBudget)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="flex items-center gap-1.5 bg-[#FF2E93] text-white px-4 py-2 rounded-2xl text-xs font-extrabold border-2 border-[#141218] shadow-[0_3px_0_#141218]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {isEditingProfile ? t.close : t.editProfile}
                  </button>
                </div>
              </div>
            </div>

            {isEditingProfile && (
              <form onSubmit={handleSaveProfile} className="bg-white text-[#141218] rounded-3xl p-5 border-3 border-[#141218] shadow-[0_8px_0_#141218] space-y-3.5">
                <h3 className="text-sm font-extrabold uppercase text-[#7C3AED]">{t.editInfoTitle}</h3>
                <div>
                  <label className="block text-xs font-extrabold mb-1">{t.nickname}</label>
                  <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold mb-1">{t.country}</label>
                    <select value={editCountry} onChange={(e) => setEditCountry(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold">
                      {COUNTRIES.map((c) => (
                        <option key={c.name} value={c.name}>{c.flag} {c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold mb-1">{t.birthDate}</label>
                    <input type="date" value={editBirthDate} onChange={(e) => setEditBirthDate(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold mb-1">{t.jobStatus}</label>
                    <select value={editJob} onChange={(e) => setEditJob(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold">
                      {JOB_OPTIONS.map((j) => (
                        <option key={j} value={j}>{j}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold mb-1">{t.jobDetail}</label>
                    <input type="text" value={editJobDetail} onChange={(e) => setEditJobDetail(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold mb-1">{t.weeklyBudgetRp}</label>
                  <input type="number" value={editBudget} onChange={(e) => setEditBudget(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold" />
                </div>

                <button type="submit" className="w-full bg-[#FFE066] text-[#141218] py-3 rounded-2xl text-sm font-extrabold border-2 border-[#141218] shadow-[0_4px_0_#141218]">
                  {savedNotice ? t.saved : t.saveProfile}
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      {/* ==================== MODAL PILIH 15 KARAKTER ==================== */}
      {showCharPicker && (
        <div onClick={() => setShowCharPicker(false)} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white text-[#141218] border-4 border-[#141218] rounded-3xl p-5 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold uppercase text-[#7C3AED]">✨ {t.pickChar}</h3>
              <button onClick={() => setShowCharPicker(false)} className="p-1.5 hover:bg-black/10 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {NIKOTO_CHARACTERS.map((ch) => {
                const selected = !data.profile.avatar && (data.profile.avatarCharId || 1) === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectCharacter(ch.id)}
                    className={`flex flex-col items-center p-2.5 rounded-2xl border-2 transition ${
                      selected ? "bg-[#FFE066] border-[#141218] shadow-[0_3px_0_#141218]" : "bg-[#FAF5FF] border-[#E9D5FF] hover:border-[#141218]"
                    }`}
                  >
                    <NikotoAvatar charId={ch.id} size={62} />
                    <span className="text-[11px] font-extrabold mt-1 truncate w-full text-center">{ch.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL CATAT TRANSAKSI + SCAN NOTA + DETEKSI ==================== */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 overflow-y-auto">
          <form onSubmit={handleAddTransaction} className="w-full max-w-md bg-white text-[#141218] border-4 border-[#141218] rounded-3xl p-5 space-y-3.5 shadow-2xl my-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold uppercase">
                {t.record} {txType === "expense" ? t.out : txType === "income" ? t.in : t.transfer}
              </h3>
              <button type="button" onClick={() => setShowTxModal(false)} className="p-1.5 text-[#141218] hover:bg-black/10 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "expense", label: t.out },
                { id: "income", label: t.in },
                { id: "transfer", label: t.transfer },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTxType(item.id);
                    if (item.id === "income") setTxCategory(INCOME_CATEGORIES[0]);
                    if (item.id === "expense") setTxCategory(EXPENSE_CATEGORIES[0]);
                  }}
                  className={`py-2 rounded-xl text-xs font-extrabold border-2 border-[#141218] transition ${
                    txType === item.id ? "bg-[#FF2E93] text-white shadow-[0_3px_0_#141218]" : "bg-[#FAF5FF] text-[#141218]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div>
              <input
                type="number"
                step="any"
                placeholder={isTravel ? `(${currCode} ${currObj.symbol})` : "Nominal (Rp)"}
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-lg font-extrabold text-[#141218]"
                required
                autoFocus
              />
              {isTravel && Number(txAmount) > 0 && (
                <p className="text-xs font-extrabold text-[#7C3AED] mt-1">
                  ✈️ {currObj.symbol}{txAmount} {currCode} ≈ {formatIDR(Math.round(Number(txAmount) * activeRate))}
                </p>
              )}
            </div>

            {txType !== "transfer" && (
              <select value={txCategory} onChange={(e) => setTxCategory(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold">
                {(txType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            )}

            <select value={txAccount} onChange={(e) => setTxAccount(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold">
              {data.accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({formatMoneyWithRp(a.balance)})
                </option>
              ))}
            </select>

            {txType === "transfer" && (
              <select value={txToAccount} onChange={(e) => setTxToAccount(e.target.value)} className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-bold">
                {data.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {t.toAcc}: {a.name} ({formatMoneyWithRp(a.balance)})
                  </option>
                ))}
              </select>
            )}

            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder={t.notePh}
                value={txNote}
                onChange={(e) => setTxNote(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[#FAF5FF] border-2 border-[#141218] text-sm font-semibold"
              />
              <button
                type="button"
                onClick={handleSmartDetect}
                className="px-3 py-2 rounded-2xl bg-[#7C3AED] text-white text-xs font-extrabold border-2 border-[#141218] flex items-center gap-1 shrink-0"
                title="Deteksi nominal & dompet dari teks"
              >
                <Wand2 className="w-3.5 h-3.5" /> Baca
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-1 flex-wrap">
                <span className="text-xs font-extrabold text-[#7C3AED]">{t.photoOpt}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => scanInputRef.current?.click()}
                    disabled={isScanning}
                    className="flex items-center gap-1 bg-[#7C3AED] text-white px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 border-[#141218]"
                  >
                    <ScanLine className="w-3.5 h-3.5 text-[#FFE066]" />
                    {isScanning ? t.scanning : t.scanReceipt}
                  </button>
                  <button type="button" onClick={() => txCameraRef.current?.click()} className="flex items-center gap-1 bg-[#FFE066] text-[#141218] px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 border-[#141218]">
                    <Camera className="w-3.5 h-3.5" /> {t.camera}
                  </button>
                  <button type="button" onClick={() => txGalleryRef.current?.click()} className="flex items-center gap-1 bg-[#FAF5FF] text-[#141218] px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 border-[#141218]">
                    <ImageIcon className="w-3.5 h-3.5 text-[#FF2E93]" /> {t.gallery}
                  </button>
                </div>
              </div>
              <input ref={scanInputRef} type="file" accept="image/*" onChange={handleScanReceipt} className="hidden" />
              <input ref={txCameraRef} type="file" accept="image/*" capture="environment" onChange={handlePickTxPhoto} className="hidden" />
              <input ref={txGalleryRef} type="file" accept="image/*" onChange={handlePickTxPhoto} className="hidden" />
              {txPhoto && (
                <div className="relative">
                  <img src={txPhoto} alt="Preview" className="w-full h-32 object-cover rounded-2xl border-2 border-[#141218]" />
                  <button type="button" onClick={() => setTxPhoto("")} className="absolute top-2 right-2 bg-[#141218] text-white p-1 rounded-full">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <button type="submit" className="w-full bg-[#FFE066] text-[#141218] py-3 rounded-2xl text-sm font-extrabold border-2 border-[#141218] shadow-[0_4px_0_#141218]">
              {t.saveTx}
            </button>
          </form>
        </div>
      )}

      {previewPhoto && (
        <div onClick={() => setPreviewPhoto(null)} className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="relative max-w-lg w-full">
            <img src={previewPhoto} alt="Preview Full" className="w-full max-h-[80vh] object-contain rounded-2xl border-2 border-white/20" />
            <button onClick={() => setPreviewPhoto(null)} className="absolute -top-3 -right-3 bg-[#FF2E93] text-white p-2 rounded-full border-2 border-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 inset-x-0 bg-[#141218] border-t-2 border-white/15 px-2 py-2 z-30">
        <div className="max-w-xl mx-auto grid grid-cols-5 gap-1">
          {[
            { id: "home", label: t.navHome, icon: Home },
            { id: "recap", label: t.navRecap, icon: BarChart3 },
            { id: "accounts", label: t.navAccounts, icon: Wallet },
            { id: "goals", label: t.navGoals, icon: PiggyBank },
            { id: "profile", label: t.navProfile, icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center py-1.5 rounded-2xl transition ${
                  active ? "bg-[#FF2E93] text-white font-extrabold" : "text-white/60"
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
