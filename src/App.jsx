import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  writeBatch,
  getDocs,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  PieChart as PieChartIcon,
  HandHeart,
  GraduationCap,
  Wallet,
  PiggyBank,
  BarChart3,
  Settings,
  Plus,
  Edit3,
  Trash2,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  Upload,
  Search,
  Filter,
  X,
  AlertCircle,
  Calendar,
  CreditCard,
  Banknote,
  Smartphone,
  ChevronRight,
  RefreshCw,
  Check,
  ShieldAlert,
  Menu,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
} from 'recharts';

// ============================================================================
// 1. FIREBASE INITIALIZATION (OUTSIDE COMPONENT)
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: 'demo-key',
        authDomain: 'demo.firebaseapp.com',
        projectId: 'demo-project',
      };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'my-money-mood-app';

// ============================================================================
// 2. CONSTANTS & FORMATTING HELPERS
// ============================================================================
const INCOME_SOURCES = [
  { label: 'Uang saku dari orang tua', preset: 180000, note: 'Mingguan' },
  { label: 'Dana kartu dari orang tua', preset: 100000, note: 'Bulanan' },
  { label: 'Gaji magang', preset: 1900000, note: 'Bulanan' },
  { label: 'Pemasukan tambahan', preset: 0, note: 'Freelance / Bonus' },
  {
    label: 'Penggantian uang talangan dari orang tua',
    preset: 0,
    note: 'Reimburse',
  },
];

const EXPENSE_CATEGORIES = [
  'Makan dan minum',
  'Transportasi',
  'Jajan',
  'Kebutuhan pribadi',
  'Keperluan kuliah',
  'Seminar',
  'Laporan',
  'Tugas',
  'Hiburan',
  'Tabungan',
  'Lainnya',
];

const FUNDING_SOURCES = [
  'Uang Saku Mingguan',
  'Gaji Magang',
  'Dana Kartu',
  'Uang Pribadi / Talangan',
  'Pemasukan Tambahan',
  'Lainnya',
];

const ACADEMIC_CATEGORIES = [
  'Seminar',
  'Laporan',
  'Tugas',
  'Buku / Modul',
  'Praktikum',
  'Kebutuhan Akademik Lainnya',
];

const DEFAULT_ACCOUNTS = [
  {
    id: 'acc_bni',
    name: 'BNI',
    type: 'bank',
    initialBalance: 577000,
    color: '#F4A261',
  },
  {
    id: 'acc_blu',
    name: 'blu BCA',
    type: 'bank',
    initialBalance: 0,
    color: '#8ECAE6',
  },
  {
    id: 'acc_ovo',
    name: 'OVO',
    type: 'ewallet',
    initialBalance: 0,
    color: '#C8B6FF',
  },
  {
    id: 'acc_tunai',
    name: 'Tunai',
    type: 'cash',
    initialBalance: 0,
    color: '#95B891',
  },
];

const CHART_COLORS = [
  '#C8B6FF',
  '#F4B8C1',
  '#95B891',
  '#F4A261',
  '#8ECAE6',
  '#E9C46A',
  '#B5838D',
  '#A3B18A',
  '#F28482',
  '#84A59D',
  '#CDB4DB',
];

const formatIDR = (amount) => {
  const num = Number(amount) || 0;
  const isNegative = num < 0;
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.abs(num));
  return `${isNegative ? '-' : ''}Rp${formatted}`;
};

const formatDateID = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
};

const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getCurrentMonthStr = () => getTodayStr().slice(0, 7);

const getWeekRange = (refDate = new Date()) => {
  const d = new Date(refDate);
  const day = d.getDay(); // 0 = Sun, 1 = Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMon);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { monday, sunday };
};

const isDateInCurrentWeek = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(dateStr + 'T12:00:00');
  const { monday, sunday } = getWeekRange();
  return d >= monday && d <= sunday;
};

const getGreeting = (name = 'Nia') => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return `Good morning, ${name}!`;
  if (hour >= 12 && hour < 18) return `Good afternoon, ${name}!`;
  return `Good evening, ${name}!`;
};

// ============================================================================
// 3. CUSTOM ILLUSTRATED SVG MASCOT ("MOODY") - 8 EXPRESSIONS
// ============================================================================
const MoodyMascot = ({ mood = 'happy', size = 110, className = '' }) => {
  const bodyColors = {
    happy: {
      fill: '#FFF3E4',
      stroke: '#E8A87C',
      cheek: '#F4B8C1',
      badge: '#95B891',
    },
    smiling: {
      fill: '#F3FAF2',
      stroke: '#95B891',
      cheek: '#F4B8C1',
      badge: '#C8B6FF',
    },
    thinking: {
      fill: '#F4F0FF',
      stroke: '#B197FC',
      cheek: '#F4B8C1',
      badge: '#F4A261',
    },
    sad: {
      fill: '#FFF0F3',
      stroke: '#E5989B',
      cheek: '#F4B8C1',
      badge: '#8ECAE6',
    },
    crying: {
      fill: '#FFE5EC',
      stroke: '#E07A5F',
      cheek: '#F28482',
      badge: '#8ECAE6',
    },
    shocked: {
      fill: '#FFF4E6',
      stroke: '#F4A261',
      cheek: '#F4B8C1',
      badge: '#F28482',
    },
    sleeping: {
      fill: '#F5F3FF',
      stroke: '#C8B6FF',
      cheek: '#F4B8C1',
      badge: '#C8B6FF',
    },
    celebrating: {
      fill: '#FFF9DB',
      stroke: '#F4A261',
      cheek: '#F4B8C1',
      badge: '#95B891',
    },
  };

  const c = bodyColors[mood] || bodyColors.happy;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none transition-transform duration-300 ${className}`}
    >
      {/* Celebrating Confetti & Sparkles */}
      {mood === 'celebrating' && (
        <g>
          <circle cx="20" cy="28" r="4" fill="#F4B8C1" />
          <circle cx="122" cy="30" r="4.5" fill="#C8B6FF" />
          <circle cx="115" cy="18" r="3" fill="#95B891" />
          <rect
            x="24"
            y="14"
            width="6"
            height="6"
            rx="1.5"
            fill="#F4A261"
            transform="rotate(20 24 14)"
          />
          <path
            d="M124 52L127 58L133 61L127 64L124 70L121 64L115 61L121 58L124 52Z"
            fill="#F4A261"
          />
          <path
            d="M16 58L18 62L22 64L18 66L16 70L14 66L10 64L14 62L16 58Z"
            fill="#95B891"
          />
        </g>
      )}

      {/* Soft Shadow */}
      <ellipse cx="70" cy="126" rx="38" ry="7" fill="#E6DDD3" opacity="0.65" />

      {/* Little Coin/Leaf Sprout on Top */}
      <path
        d="M70 28 C70 16, 82 12, 86 18 C82 24, 74 24, 70 28 Z"
        fill="#95B891"
        stroke="#6B8E67"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M70 28 C70 18, 59 15, 56 20 C60 25, 66 25, 70 28 Z"
        fill="#B7D3B4"
        stroke="#6B8E67"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Main Mochi-Coin Body */}
      <path
        d="M28 78 C28 45, 44 28, 70 28 C96 28, 112 45, 112 78 C112 106, 98 118, 70 118 C42 118, 28 106, 28 78 Z"
        fill={c.fill}
        stroke={c.stroke}
        strokeWidth="3.5"
      />

      {/* Cute Little Arms */}
      {mood === 'celebrating' || mood === 'happy' ? (
        <>
          <path
            d="M32 76 C20 66, 18 56, 26 54"
            stroke={c.stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M108 76 C120 66, 122 56, 114 54"
            stroke={c.stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : mood === 'thinking' ? (
        <>
          <path
            d="M32 82 C22 86, 22 94, 30 94"
            stroke={c.stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M106 84 C98 92, 88 94, 82 90"
            stroke={c.stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : (
        <>
          <path
            d="M31 82 C22 86, 22 95, 30 96"
            stroke={c.stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M109 82 C118 86, 118 95, 110 96"
            stroke={c.stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="47" cy="80" rx="7" ry="4.5" fill={c.cheek} opacity="0.65" />
      <ellipse cx="93" cy="80" rx="7" ry="4.5" fill={c.cheek} opacity="0.65" />

      {/* EYES & MOUTH BY MOOD */}
      {mood === 'happy' && (
        <g>
          <path
            d="M47 68 Q53 60 59 68"
            stroke="#4A3F35"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M81 68 Q87 60 93 68"
            stroke="#4A3F35"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M61 80 Q70 91 79 80"
            stroke="#4A3F35"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="#F4B8C1"
          />
        </g>
      )}

      {mood === 'smiling' && (
        <g>
          <circle cx="53" cy="68" r="4.2" fill="#4A3F35" />
          <circle cx="51.5" cy="66.5" r="1.4" fill="#FFFFFF" />
          <circle cx="87" cy="68" r="4.2" fill="#4A3F35" />
          <circle cx="85.5" cy="66.5" r="1.4" fill="#FFFFFF" />
          <path
            d="M62 81 Q70 88 78 81"
            stroke="#4A3F35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Little floating heart */}
          <path
            d="M108 42 C108 38, 114 38, 114 42 C114 46, 108 49, 108 49 C108 49, 102 46, 102 42 C102 38, 108 38, 108 42 Z"
            fill="#F4B8C1"
          />
        </g>
      )}

      {mood === 'thinking' && (
        <g>
          <circle cx="53" cy="68" r="4" fill="#4A3F35" />
          <circle cx="87" cy="66" r="4" fill="#4A3F35" />
          <path
            d="M47 59 L58 61"
            stroke="#4A3F35"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M82 58 Q88 55 94 58"
            stroke="#4A3F35"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M64 83 Q70 80 76 83"
            stroke="#4A3F35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Thought bubbles */}
          <circle cx="110" cy="46" r="3" fill="#C8B6FF" />
          <circle
            cx="118"
            cy="36"
            r="5"
            fill="#EDE7FF"
            stroke="#C8B6FF"
            strokeWidth="1.5"
          />
        </g>
      )}

      {mood === 'sad' && (
        <g>
          <circle cx="53" cy="70" r="4" fill="#4A3F35" />
          <circle cx="52" cy="68.5" r="1.3" fill="#FFFFFF" />
          <circle cx="87" cy="70" r="4" fill="#4A3F35" />
          <circle cx="86" cy="68.5" r="1.3" fill="#FFFFFF" />
          <path
            d="M47 62 L57 59"
            stroke="#4A3F35"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M93 62 L83 59"
            stroke="#4A3F35"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M62 87 Q70 80 78 87"
            stroke="#4A3F35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === 'crying' && (
        <g>
          {/* Tears */}
          <path
            d="M51 74 C49 82, 47 92, 51 94 C55 92, 53 82, 51 74 Z"
            fill="#8ECAE6"
          />
          <path
            d="M89 74 C87 82, 85 92, 89 94 C93 92, 91 82, 89 74 Z"
            fill="#8ECAE6"
          />
          <path
            d="M47 68 Q53 73 59 68"
            stroke="#4A3F35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M81 68 Q87 73 93 68"
            stroke="#4A3F35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="70"
            cy="86"
            rx="6.5"
            ry="5"
            fill="#F28482"
            stroke="#4A3F35"
            strokeWidth="2.5"
          />
        </g>
      )}

      {mood === 'shocked' && (
        <g>
          <circle
            cx="53"
            cy="67"
            r="6"
            fill="#FFFFFF"
            stroke="#4A3F35"
            strokeWidth="2.5"
          />
          <circle cx="53" cy="67" r="2.3" fill="#4A3F35" />
          <circle
            cx="87"
            cy="67"
            r="6"
            fill="#FFFFFF"
            stroke="#4A3F35"
            strokeWidth="2.5"
          />
          <circle cx="87" cy="67" r="2.3" fill="#4A3F35" />
          <ellipse
            cx="70"
            cy="85"
            rx="5.5"
            ry="7"
            fill="#F4B8C1"
            stroke="#4A3F35"
            strokeWidth="2.5"
          />
          {/* Sweat drop */}
          <path
            d="M104 48 C104 48, 110 56, 104 60 C98 56, 104 48, 104 48 Z"
            fill="#8ECAE6"
          />
        </g>
      )}

      {mood === 'sleeping' && (
        <g>
          <path
            d="M47 70 Q53 75 59 70"
            stroke="#4A3F35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M81 70 Q87 75 93 70"
            stroke="#4A3F35"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="70" cy="84" r="3" fill="#4A3F35" />
          {/* Zzz */}
          <text
            x="102"
            y="45"
            fill="#9B87F5"
            fontSize="14"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            Z
          </text>
          <text
            x="112"
            y="34"
            fill="#C8B6FF"
            fontSize="11"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            z
          </text>
        </g>
      )}

      {mood === 'celebrating' && (
        <g>
          {/* Star eyes */}
          <path
            d="M53 61 L55 66 L60 67 L56 70 L57 75 L53 72 L49 75 L50 70 L46 67 L51 66 Z"
            fill="#F4A261"
          />
          <path
            d="M87 61 L89 66 L94 67 L90 70 L91 75 L87 72 L83 75 L84 70 L80 67 L85 66 Z"
            fill="#F4A261"
          />
          <path
            d="M59 80 Q70 93 81 80 Z"
            fill="#F4B8C1"
            stroke="#4A3F35"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};

// ============================================================================
// 4. REUSABLE UI COMPONENTS (MODAL, TOAST, CONFIRM DIALOG)
// ============================================================================
const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D342E]/40 backdrop-blur-sm animate-fadeIn">
      <div
        className={`w-full ${maxWidth} bg-[#FFFFFF] rounded-3xl shadow-2xl border border-[#EFE7DC] overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F3ECE2] bg-[#FDFBF7]">
          <h3 className="text-lg font-bold text-[#3D342E]">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl text-[#8C7E72] hover:bg-[#F3ECE2] hover:text-[#3D342E] transition"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Ya, Lanjutkan',
  danger = true,
}) => {
  if (!isOpen) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
      <p className="text-sm text-[#6E6259] mb-6 leading-relaxed">{message}</p>
      <div className="flex items-center justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2.5 rounded-2xl text-sm font-semibold text-[#6E6259] bg-[#F5EFE6] hover:bg-[#EBE2D5] transition"
        >
          Batal
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2.5 rounded-2xl text-sm font-semibold text-white transition shadow-sm ${
            danger
              ? 'bg-[#E07A5F] hover:bg-[#D1664B]'
              : 'bg-[#95B891] hover:bg-[#7FA67B]'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth & Loading
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Data States (ZERO DUMMY DATA)
  const [profile, setProfile] = useState({
    displayName: 'Nia',
    weeklyBudget: 180000,
  });
  const [accounts, setAccounts] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [talanganList, setTalanganList] = useState([]);
  const [collegeExpenses, setCollegeExpenses] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [savingsGoals, setSavingsGoals] = useState([]);

  // Global Confirm Dialog
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Quick Action Modals
  const [incomeModal, setIncomeModal] = useState({
    open: false,
    editing: null,
  });
  const [expenseModal, setExpenseModal] = useState({
    open: false,
    editing: null,
  });
  const [transferModal, setTransferModal] = useState({ open: false });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // --------------------------------------------------------------------------
  // FIREBASE AUTH INITIALIZATION (RULE 3)
  // --------------------------------------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // FIRESTORE REAL-TIME SUBSCRIPTIONS & DEFAULT ACCOUNTS SEEDING
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!user) return;

    const userPath = (col) =>
      collection(db, 'artifacts', appId, 'users', user.uid, col);
    const profileRef = doc(
      db,
      'artifacts',
      appId,
      'users',
      user.uid,
      'settings',
      'profile'
    );

    // Initialize default 4 accounts ONCE if user has never been initialized
    const ensureInitialized = async () => {
      try {
        const accSnap = await getDocs(userPath('accounts'));
        if (accSnap.empty) {
          const batch = writeBatch(db);
          DEFAULT_ACCOUNTS.forEach((acc) => {
            const ref = doc(
              db,
              'artifacts',
              appId,
              'users',
              user.uid,
              'accounts',
              acc.id
            );
            batch.set(ref, acc);
          });
          batch.set(
            profileRef,
            { displayName: 'Nia', weeklyBudget: 180000, initialized: true },
            { merge: true }
          );
          await batch.commit();
        }
      } catch (e) {
        console.error('Init default accounts error:', e);
      }
    };
    ensureInitialized();

    const unsubs = [];

    unsubs.push(
      onSnapshot(
        profileRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setProfile({
              displayName: data.displayName || 'Nia',
              weeklyBudget: Number(data.weeklyBudget) || 180000,
            });
          }
        },
        (err) => console.error('Profile listener error:', err)
      )
    );

    const bindCol = (colName, setter) => {
      const unsub = onSnapshot(
        userPath(colName),
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setter(items);
          setLoading(false);
        },
        (err) => {
          console.error(`${colName} listener error:`, err);
          setLoading(false);
        }
      );
      unsubs.push(unsub);
    };

    bindCol('accounts', setAccounts);
    bindCol('incomes', setIncomes);
    bindCol('expenses', setExpenses);
    bindCol('talangan', setTalanganList);
    bindCol('collegeExpenses', setCollegeExpenses);
    bindCol('transfers', setTransfers);
    bindCol('savingsGoals', setSavingsGoals);

    return () => unsubs.forEach((u) => u());
  }, [user]);

  // --------------------------------------------------------------------------
  // FIRESTORE CRUD HELPERS
  // --------------------------------------------------------------------------
  const saveDoc = async (colName, data, id = null) => {
    if (!user) return;
    try {
      if (id) {
        await setDoc(
          doc(db, 'artifacts', appId, 'users', user.uid, colName, id),
          data,
          { merge: true }
        );
      } else {
        await addDoc(
          collection(db, 'artifacts', appId, 'users', user.uid, colName),
          {
            ...data,
            createdAt: Date.now(),
          }
        );
      }
    } catch (err) {
      console.error(`Error saving ${colName}:`, err);
      showToast('Gagal menyimpan data. Coba lagi ya!', 'error');
    }
  };

  const removeDoc = async (colName, id) => {
    if (!user) return;
    try {
      await deleteDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, colName, id)
      );
      showToast('Data berhasil dihapus');
    } catch (err) {
      console.error(`Error deleting ${colName}:`, err);
      showToast('Gagal menghapus data', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // ACCURATE FINANCIAL CALCULATIONS (MEMOIZED)
  // --------------------------------------------------------------------------
  const accountBalances = useMemo(() => {
    const map = {};
    accounts.forEach((acc) => {
      map[acc.id] = Number(acc.initialBalance) || 0;
    });

    // + Received Incomes
    incomes.forEach((inc) => {
      if (
        inc.status === 'received' &&
        inc.accountId &&
        map[inc.accountId] !== undefined
      ) {
        map[inc.accountId] += Number(inc.amount) || 0;
      }
    });

    // - Expenses
    expenses.forEach((exp) => {
      if (exp.accountId && map[exp.accountId] !== undefined) {
        map[exp.accountId] -= Number(exp.amount) || 0;
      }
    });

    // - College Expenses paid by user
    collegeExpenses.forEach((ce) => {
      if (
        ce.accountId &&
        Number(ce.userPaid) > 0 &&
        map[ce.accountId] !== undefined
      ) {
        map[ce.accountId] -= Number(ce.userPaid) || 0;
      }
    });

    // +/- Transfers
    transfers.forEach((tr) => {
      const amt = Number(tr.amount) || 0;
      if (tr.fromAccountId && map[tr.fromAccountId] !== undefined)
        map[tr.fromAccountId] -= amt;
      if (tr.toAccountId && map[tr.toAccountId] !== undefined)
        map[tr.toAccountId] += amt;
    });

    // -/+ Savings Deposits & Withdrawals
    savingsGoals.forEach((goal) => {
      (goal.history || []).forEach((h) => {
        const amt = Number(h.amount) || 0;
        if (h.accountId && map[h.accountId] !== undefined) {
          if (h.type === 'deposit') map[h.accountId] -= amt;
          if (h.type === 'withdraw') map[h.accountId] += amt;
        }
      });
    });

    return map;
  }, [accounts, incomes, expenses, collegeExpenses, transfers, savingsGoals]);

  const metrics = useMemo(() => {
    const currentMonth = getCurrentMonthStr();

    const totalSaldo = Object.values(accountBalances).reduce(
      (a, b) => a + b,
      0
    );

    const monthlyIncome = incomes
      .filter(
        (i) =>
          i.status === 'received' && (i.date || '').startsWith(currentMonth)
      )
      .reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

    const monthlyExpense = expenses
      .filter((e) => (e.date || '').startsWith(currentMonth))
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const monthlyCollegeUserPaid = collegeExpenses
      .filter((c) => (c.date || '').startsWith(currentMonth))
      .reduce((sum, c) => sum + (Number(c.userPaid) || 0), 0);

    const totalCollegeMonth = collegeExpenses
      .filter((c) => (c.date || '').startsWith(currentMonth))
      .reduce((sum, c) => sum + (Number(c.totalAmount) || 0), 0);

    const totalTabungan = savingsGoals.reduce(
      (sum, g) => sum + (Number(g.currentAmount) || 0),
      0
    );

    const uangTersedia = Math.max(0, totalSaldo - totalTabungan);

    const totalTalanganBelumDiganti = talanganList
      .filter((t) => t.type === 'talangan' && t.status !== 'reimbursed')
      .reduce(
        (sum, t) =>
          sum +
          Math.max(
            0,
            (Number(t.shortfallAmount) || 0) - (Number(t.reimbursedAmount) || 0)
          ),
        0
      );

    const totalUangSakuBelumDiterima = talanganList
      .filter(
        (t) => t.type === 'pending_allowance' && t.status !== 'reimbursed'
      )
      .reduce(
        (sum, t) =>
          sum +
          Math.max(
            0,
            (Number(t.shortfallAmount) || 0) - (Number(t.reimbursedAmount) || 0)
          ),
        0
      );

    // Weekly Budget (Mon-Sun, strictly excluding College Expenses, Transfers, and Savings)
    const weeklySpent = expenses
      .filter((e) => isDateInCurrentWeek(e.date) && e.category !== 'Tabungan')
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const weeklyBudget = Number(profile.weeklyBudget) || 180000;
    const weeklyPercent =
      weeklyBudget > 0 ? Math.round((weeklySpent / weeklyBudget) * 100) : 0;
    const weeklyRemaining = weeklyBudget - weeklySpent;

    return {
      totalSaldo,
      monthlyIncome,
      monthlyExpense: monthlyExpense + monthlyCollegeUserPaid,
      uangTersedia,
      totalTabungan,
      totalTalanganBelumDiganti,
      totalUangSakuBelumDiterima,
      totalCollegeMonth,
      weeklySpent,
      weeklyBudget,
      weeklyPercent,
      weeklyRemaining,
    };
  }, [
    accountBalances,
    incomes,
    expenses,
    collegeExpenses,
    savingsGoals,
    talanganList,
    profile.weeklyBudget,
  ]);

  // --------------------------------------------------------------------------
  // DYNAMIC MONEY MOOD ENGINE (REAL DATA DRIVEN)
  // --------------------------------------------------------------------------
  const moneyMood = useMemo(() => {
    const hasAnyData =
      incomes.length > 0 ||
      expenses.length > 0 ||
      collegeExpenses.length > 0 ||
      savingsGoals.some((g) => Number(g.currentAmount) > 0);

    if (!hasAnyData) {
      return {
        mood: 'sleeping',
        badge: 'Mode Tenang',
        badgeBg: 'bg-[#EDE7FF] text-[#6B4EFF]',
        message:
          'Zzz... Belum ada transaksi nih. Yuk catat pemasukan atau pengeluaran pertamamu!',
        subMessage: 'Moody siap nemenin kamu atur keuangan harian.',
      };
    }

    // Check if any savings goal reached 100%
    const reachedGoal = savingsGoals.find(
      (g) =>
        Number(g.targetAmount) > 0 &&
        Number(g.currentAmount) >= Number(g.targetAmount)
    );
    if (reachedGoal) {
      return {
        mood: 'celebrating',
        badge: 'Target Tercapai!',
        badgeBg: 'bg-[#FFF1E6] text-[#D97706]',
        message: `Yeay! Target tabungan "${reachedGoal.name}" tercapai! Proud of you banget!`,
        subMessage:
          'Konsistensimu keren banget, lanjutkan kebiasaan baik ini ya!',
      };
    }

    // Over weekly budget (> 100%)
    if (metrics.weeklyPercent > 100) {
      return {
        mood: 'crying',
        badge: 'Over Budget',
        badgeBg: 'bg-[#FDECEF] text-[#D64550]',
        message:
          'Oops! Kamu terlalu banyak jajan minggu ini. Uangmu sedang butuh pelukan.',
        subMessage: `Budget mingguan sudah lewat ${formatIDR(
          Math.abs(metrics.weeklyRemaining)
        )}. Yuk rem dulu sebentar!`,
      };
    }

    // Recent large sudden expense (> Rp150.000 in last 3 days)
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const bigExpense = expenses.find(
      (e) =>
        e.category !== 'Tabungan' &&
        Number(e.amount) > 150000 &&
        new Date(e.date + 'T00:00:00') >= threeDaysAgo
    );
    if (bigExpense) {
      return {
        mood: 'shocked',
        badge: 'Pengeluaran Besar',
        badgeBg: 'bg-[#FFF1E6] text-[#D97706]',
        message:
          'Waduh! Ada pengeluaran lumayan besar barusan. Pelan-pelan ya, jangan checkout dulu.',
        subMessage: `${bigExpense.category} sebesar ${formatIDR(
          bigExpense.amount
        )} tercatat baru-baru ini.`,
      };
    }

    // Weekly budget 76-100% or very low balance
    if (metrics.weeklyPercent >= 76 || metrics.totalSaldo < 100000) {
      return {
        mood: 'sad',
        badge: metrics.weeklyPercent >= 91 ? 'Critical' : 'Warning',
        badgeBg: 'bg-[#FDECEF] text-[#C94A5A]',
        message:
          'Hmm, uang jajanmu mulai menipis nih. Pelan-pelan ya, jangan checkout dulu.',
        subMessage: `Sisa budget minggu ini tinggal ${formatIDR(
          Math.max(0, metrics.weeklyRemaining)
        )}.`,
      };
    }

    // Weekly budget 51-75%
    if (metrics.weeklyPercent >= 51) {
      return {
        mood: 'thinking',
        badge: 'Mulai Hati-hati',
        badgeBg: 'bg-[#EDE7FF] text-[#6B4EFF]',
        message:
          'Pengeluaran minggu ini mulai naik nih. Cek lagi yuk mana yang perlu dan mana yang pengen!',
        subMessage: `Sudah terpakai ${metrics.weeklyPercent}% dari budget mingguanmu.`,
      };
    }

    // Recent internship salary received
    const recentGaji = incomes.find(
      (i) =>
        i.status === 'received' &&
        i.source === 'Gaji magang' &&
        new Date(i.date + 'T00:00:00') >= threeDaysAgo
    );
    if (recentGaji) {
      return {
        mood: 'happy',
        badge: 'Payday Vibes',
        badgeBg: 'bg-[#E5F0E3] text-[#4E7A49]',
        message:
          'Gajian masuk! Time to be responsible. Jangan lupa sisihkan buat tabungan ya!',
        subMessage: 'Saldo aman, hati nyaman.',
      };
    }

    // Has savings & controlled spending
    if (metrics.totalTabungan > 0 && metrics.weeklyPercent <= 50) {
      return {
        mood: 'smiling',
        badge: 'Hemat & Konsisten',
        badgeBg: 'bg-[#E5F0E3] text-[#4E7A49]',
        message:
          'Proud of you! Kamu berhasil menyisihkan uang! Wah, ternyata kamu bisa hemat juga!',
        subMessage: `Total tabunganmu sudah ${formatIDR(
          metrics.totalTabungan
        )}.`,
      };
    }

    return {
      mood: 'happy',
      badge: 'Keuangan Aman',
      badgeBg: 'bg-[#E5F0E3] text-[#4E7A49]',
      message:
        'Bestie, kita masih aman! Yeay! Bulan ini pengeluaranmu cukup terkendali!',
      subMessage: 'Saldo aman, hati nyaman.',
    };
  }, [incomes, expenses, collegeExpenses, savingsGoals, metrics]);

  // --------------------------------------------------------------------------
  // NAVIGATION ITEMS
  // --------------------------------------------------------------------------
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'income', label: 'Pemasukan', icon: TrendingUp },
    { id: 'expense', label: 'Pengeluaran', icon: TrendingDown },
    { id: 'budget', label: 'Budget Mingguan', icon: PieChartIcon },
    { id: 'talangan', label: 'Talangan Ortu', icon: HandHeart },
    { id: 'college', label: 'Biaya Kuliah', icon: GraduationCap },
    { id: 'accounts', label: 'Rekening & Transfer', icon: Wallet },
    { id: 'savings', label: 'Tabungan', icon: PiggyBank },
    { id: 'reports', label: 'Laporan & Analitik', icon: BarChart3 },
    { id: 'settings', label: 'Pengaturan & Export', icon: Settings },
  ];

  const getAccountName = (id) => accounts.find((a) => a.id === id)?.name || '-';

  // --------------------------------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center p-6 text-center">
        <MoodyMascot mood="happy" size={120} className="animate-bounce" />
        <h1 className="mt-4 text-2xl font-extrabold text-[#3D342E] tracking-tight">
          MY MONEY MOOD
        </h1>
        <p className="text-sm text-[#8C7E72] mt-1">
          Menyiapkan ruang keuanganmu...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3D342E] flex font-sans selection:bg-[#EDE7FF] selection:text-[#3D342E]">
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #FAF6F0; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.25s ease-out forwards; }
      `}</style>

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-68 bg-[#FFFFFF] border-r border-[#EFE7DC] p-5 sticky top-0 h-screen shrink-0">
        <div className="flex items-center gap-3 px-2 mb-7">
          <div className="w-11 h-11 rounded-2xl bg-[#FAF6F0] border border-[#EFE7DC] flex items-center justify-center shrink-0">
            <MoodyMascot mood={moneyMood.mood} size={40} />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-[#3D342E] leading-tight">
              MY MONEY MOOD
            </h1>
            <p className="text-[11px] font-medium text-[#8C7E72]">
              Student Finance Buddy
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[#EDE7FF] text-[#4C35B3] shadow-xs'
                    : 'text-[#6E6259] hover:bg-[#FAF6F0] hover:text-[#3D342E]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? 'text-[#6B4EFF]' : 'text-[#9C8E82]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-4 p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#EFE7DC]">
          <p className="text-[11px] font-semibold text-[#8C7E72] uppercase tracking-wider">
            Total Saldo
          </p>
          <p className="text-lg font-extrabold text-[#3D342E] mt-0.5">
            {formatIDR(metrics.totalSaldo)}
          </p>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#3D342E]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-[#FFFFFF] h-full p-5 flex flex-col shadow-2xl z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <MoodyMascot mood={moneyMood.mood} size={36} />
                <span className="font-extrabold text-sm">MY MONEY MOOD</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl hover:bg-[#FAF6F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition ${
                      active
                        ? 'bg-[#EDE7FF] text-[#4C35B3]'
                        : 'text-[#6E6259] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        {/* Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#FAF6F0]/90 backdrop-blur-md border-b border-[#EFE7DC] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-2xl bg-[#FFFFFF] border border-[#EFE7DC] text-[#3D342E]"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight">
                MY MONEY MOOD
              </h1>
              <p className="text-[11px] text-[#8C7E72]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </p>
            </div>
          </div>
          <button
            onClick={() => setExpenseModal({ open: true, editing: null })}
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#C8B6FF] text-[#3B2696] text-xs font-bold shadow-xs"
          >
            <Plus className="w-4 h-4" /> Catat
          </button>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              metrics={metrics}
              moneyMood={moneyMood}
              expenses={expenses}
              incomes={incomes}
              getAccountName={getAccountName}
              onOpenIncome={() => setIncomeModal({ open: true, editing: null })}
              onOpenExpense={() =>
                setExpenseModal({ open: true, editing: null })
              }
              onOpenTransfer={() => setTransferModal({ open: true })}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'income' && (
            <IncomeView
              incomes={incomes}
              accounts={accounts}
              getAccountName={getAccountName}
              onAdd={() => setIncomeModal({ open: true, editing: null })}
              onEdit={(item) => setIncomeModal({ open: true, editing: item })}
              onDelete={(item) =>
                setConfirmState({
                  open: true,
                  title: 'Hapus Pemasukan?',
                  message: `Yakin ingin menghapus "${
                    item.source
                  }" sebesar ${formatIDR(item.amount)}?`,
                  onConfirm: () => removeDoc('incomes', item.id),
                })
              }
              onMarkReceived={async (item, accountId) => {
                await saveDoc(
                  'incomes',
                  { ...item, status: 'received', accountId },
                  item.id
                );
                showToast(
                  'Pemasukan ditandai sudah diterima & saldo diperbarui!'
                );
              }}
            />
          )}

          {activeTab === 'expense' && (
            <ExpenseView
              expenses={expenses}
              accounts={accounts}
              getAccountName={getAccountName}
              onAdd={() => setExpenseModal({ open: true, editing: null })}
              onEdit={(item) => setExpenseModal({ open: true, editing: item })}
              onDelete={(item) =>
                setConfirmState({
                  open: true,
                  title: 'Hapus Pengeluaran?',
                  message: `Yakin ingin menghapus pengeluaran "${
                    item.category
                  }" sebesar ${formatIDR(item.amount)}?`,
                  onConfirm: () => removeDoc('expenses', item.id),
                })
              }
            />
          )}

          {activeTab === 'budget' && (
            <WeeklyBudgetView
              metrics={metrics}
              expenses={expenses}
              getAccountName={getAccountName}
              onUpdateBudget={async (newBudget) => {
                await setDoc(
                  doc(
                    db,
                    'artifacts',
                    appId,
                    'users',
                    user.uid,
                    'settings',
                    'profile'
                  ),
                  { weeklyBudget: Number(newBudget) },
                  { merge: true }
                );
                showToast('Batas budget mingguan diperbarui!');
              }}
              onAddExpense={() =>
                setExpenseModal({ open: true, editing: null })
              }
            />
          )}

          {activeTab === 'talangan' && (
            <TalanganView
              talanganList={talanganList}
              accounts={accounts}
              getAccountName={getAccountName}
              onSave={(data, id) => {
                saveDoc('talangan', data, id);
                showToast(
                  id
                    ? 'Catatan talangan diperbarui!'
                    : 'Catatan talangan berhasil ditambahkan!'
                );
              }}
              onDelete={(item) =>
                setConfirmState({
                  open: true,
                  title: 'Hapus Catatan Talangan?',
                  message: `Hapus catatan kekurangan sebesar ${formatIDR(
                    item.shortfallAmount
                  )}?`,
                  onConfirm: () => removeDoc('talangan', item.id),
                })
              }
              onReimburse={async (item, amount, accountId, date, note) => {
                const newReimbursed =
                  (Number(item.reimbursedAmount) || 0) + Number(amount);
                const newStatus =
                  newReimbursed >= Number(item.shortfallAmount)
                    ? 'reimbursed'
                    : 'partial';
                const updatedHistory = [
                  ...(item.reimbursements || []),
                  { date, amount: Number(amount), accountId, note },
                ];
                await saveDoc(
                  'talangan',
                  {
                    ...item,
                    reimbursedAmount: newReimbursed,
                    status: newStatus,
                    reimbursements: updatedHistory,
                  },
                  item.id
                );
                // Automatically log received income into chosen account
                await saveDoc('incomes', {
                  date,
                  amount: Number(amount),
                  source: 'Penggantian uang talangan dari orang tua',
                  status: 'received',
                  accountId,
                  notes:
                    note ||
                    `Penggantian talangan (${
                      item.notes || formatDateID(item.date)
                    })`,
                  talanganId: item.id,
                });
                showToast(
                  'Penggantian dicatat! Saldo talangan berkurang & rekening bertambah.'
                );
              }}
            />
          )}

          {activeTab === 'college' && (
            <CollegeExpensesView
              collegeExpenses={collegeExpenses}
              accounts={accounts}
              getAccountName={getAccountName}
              onSave={(data, id) => {
                saveDoc('collegeExpenses', data, id);
                showToast(
                  id
                    ? 'Biaya kuliah diperbarui!'
                    : 'Biaya kuliah berhasil dicatat!'
                );
              }}
              onDelete={(item) =>
                setConfirmState({
                  open: true,
                  title: 'Hapus Biaya Kuliah?',
                  message: `Yakin ingin menghapus "${
                    item.name
                  }" sebesar ${formatIDR(item.totalAmount)}?`,
                  onConfirm: () => removeDoc('collegeExpenses', item.id),
                })
              }
            />
          )}

          {activeTab === 'accounts' && (
            <AccountsView
              accounts={accounts}
              accountBalances={accountBalances}
              transfers={transfers}
              getAccountName={getAccountName}
              onSaveAccount={(data, id) => {
                saveDoc('accounts', data, id);
                showToast(
                  id ? 'Rekening diperbarui!' : 'Rekening baru ditambahkan!'
                );
              }}
              onDeleteAccount={(acc) =>
                setConfirmState({
                  open: true,
                  title: 'Hapus Rekening?',
                  message: `Hapus rekening "${acc.name}"? Transaksi lama tidak akan terhapus.`,
                  onConfirm: () => removeDoc('accounts', acc.id),
                })
              }
              onOpenTransfer={() => setTransferModal({ open: true })}
              onDeleteTransfer={(tr) =>
                setConfirmState({
                  open: true,
                  title: 'Hapus Transfer?',
                  message: `Batalkan transfer ${formatIDR(
                    tr.amount
                  )} dari ${getAccountName(
                    tr.fromAccountId
                  )} ke ${getAccountName(tr.toAccountId)}?`,
                  onConfirm: () => removeDoc('transfers', tr.id),
                })
              }
            />
          )}

          {activeTab === 'savings' && (
            <SavingsView
              savingsGoals={savingsGoals}
              accounts={accounts}
              accountBalances={accountBalances}
              getAccountName={getAccountName}
              onSaveGoal={(data, id) => {
                saveDoc('savingsGoals', data, id);
                showToast(
                  id
                    ? 'Target tabungan diperbarui!'
                    : 'Target tabungan baru dibuat!'
                );
              }}
              onDeleteGoal={(goal) =>
                setConfirmState({
                  open: true,
                  title: 'Hapus Target Tabungan?',
                  message: `Yakin ingin menghapus target "${goal.name}"?`,
                  onConfirm: () => removeDoc('savingsGoals', goal.id),
                })
              }
              onSavingsAction={async (
                goal,
                type,
                amount,
                accountId,
                date,
                note
              ) => {
                const amt = Number(amount);
                const newCurrent =
                  type === 'deposit'
                    ? (Number(goal.currentAmount) || 0) + amt
                    : Math.max(0, (Number(goal.currentAmount) || 0) - amt);
                const newHistory = [
                  ...(goal.history || []),
                  {
                    id: crypto.randomUUID(),
                    date,
                    type,
                    amount: amt,
                    accountId,
                    note,
                  },
                ];
                await saveDoc(
                  'savingsGoals',
                  { ...goal, currentAmount: newCurrent, history: newHistory },
                  goal.id
                );
                showToast(
                  type === 'deposit'
                    ? 'Yeay! Tabungan bertambah & saldo rekening disesuaikan!'
                    : 'Penarikan tabungan dicatat & masuk ke rekening!'
                );
              }}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              incomes={incomes}
              expenses={expenses}
              collegeExpenses={collegeExpenses}
              metrics={metrics}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsExportView
              profile={profile}
              accounts={accounts}
              incomes={incomes}
              expenses={expenses}
              talanganList={talanganList}
              collegeExpenses={collegeExpenses}
              transfers={transfers}
              savingsGoals={savingsGoals}
              onUpdateProfile={async (newProfile) => {
                await setDoc(
                  doc(
                    db,
                    'artifacts',
                    appId,
                    'users',
                    user.uid,
                    'settings',
                    'profile'
                  ),
                  newProfile,
                  { merge: true }
                );
                showToast('Profil berhasil disimpan!');
              }}
              onImportJSON={async (parsed) => {
                try {
                  const batch = writeBatch(db);
                  const cols = [
                    'accounts',
                    'incomes',
                    'expenses',
                    'talangan',
                    'collegeExpenses',
                    'transfers',
                    'savingsGoals',
                  ];
                  for (const c of cols) {
                    if (Array.isArray(parsed[c])) {
                      parsed[c].forEach((item) => {
                        const docId = item.id || crypto.randomUUID();
                        const ref = doc(
                          db,
                          'artifacts',
                          appId,
                          'users',
                          user.uid,
                          c,
                          docId
                        );
                        batch.set(ref, item);
                      });
                    }
                  }
                  if (parsed.profile) {
                    batch.set(
                      doc(
                        db,
                        'artifacts',
                        appId,
                        'users',
                        user.uid,
                        'settings',
                        'profile'
                      ),
                      parsed.profile,
                      { merge: true }
                    );
                  }
                  await batch.commit();
                  showToast('Data backup JSON berhasil dipulihkan!');
                } catch (e) {
                  console.error(e);
                  showToast('Format file backup tidak valid!', 'error');
                }
              }}
              onResetAll={() =>
                setConfirmState({
                  open: true,
                  title: 'Reset Semua Data?',
                  message:
                    'Semua pemasukan, pengeluaran, talangan, biaya kuliah, transfer, dan tabungan akan dihapus permanen. Rekening akan kembali ke saldo awal default.',
                  confirmText: 'Ya, Reset Semua',
                  onConfirm: async () => {
                    const cols = [
                      'incomes',
                      'expenses',
                      'talangan',
                      'collegeExpenses',
                      'transfers',
                      'savingsGoals',
                      'accounts',
                    ];
                    for (const c of cols) {
                      const snap = await getDocs(
                        collection(db, 'artifacts', appId, 'users', user.uid, c)
                      );
                      const batch = writeBatch(db);
                      snap.docs.forEach((d) => batch.delete(d.ref));
                      await batch.commit();
                    }
                    const batch = writeBatch(db);
                    DEFAULT_ACCOUNTS.forEach((acc) => {
                      batch.set(
                        doc(
                          db,
                          'artifacts',
                          appId,
                          'users',
                          user.uid,
                          'accounts',
                          acc.id
                        ),
                        acc
                      );
                    });
                    await batch.commit();
                    showToast('Semua data berhasil direset ke kondisi awal!');
                  },
                })
              }
            />
          )}
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#EFE7DC] px-2 py-2 flex items-center justify-around">
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'expense', label: 'Keluar', icon: TrendingDown },
          { id: 'income', label: 'Masuk', icon: TrendingUp },
          { id: 'budget', label: 'Budget', icon: PieChartIcon },
          { id: 'reports', label: 'Laporan', icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl transition ${
                active ? 'text-[#5B3FE0] bg-[#EDE7FF]/70' : 'text-[#8C7E72]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* GLOBAL MODALS */}
      <IncomeFormModal
        isOpen={incomeModal.open}
        editing={incomeModal.editing}
        accounts={accounts}
        onClose={() => setIncomeModal({ open: false, editing: null })}
        onSave={(data, id) => {
          saveDoc('incomes', data, id);
          showToast(
            id ? 'Pemasukan diperbarui!' : 'Pemasukan berhasil dicatat!'
          );
          setIncomeModal({ open: false, editing: null });
        }}
      />

      <ExpenseFormModal
        isOpen={expenseModal.open}
        editing={expenseModal.editing}
        accounts={accounts}
        onClose={() => setExpenseModal({ open: false, editing: null })}
        onSave={(data, id) => {
          saveDoc('expenses', data, id);
          showToast(
            id ? 'Pengeluaran diperbarui!' : 'Pengeluaran berhasil dicatat!'
          );
          setExpenseModal({ open: false, editing: null });
        }}
      />

      <TransferFormModal
        isOpen={transferModal.open}
        accounts={accounts}
        accountBalances={accountBalances}
        onClose={() => setTransferModal({ open: false })}
        onSave={(data) => {
          saveDoc('transfers', data);
          showToast('Transfer antarrekening berhasil dicatat!');
          setTransferModal({ open: false });
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
        onConfirm={confirmState.onConfirm}
      />

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 animate-fadeIn">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg text-sm font-semibold text-white ${
              toast.type === 'error' ? 'bg-[#E07A5F]' : 'bg-[#4E7A49]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. DASHBOARD VIEW
// ============================================================================
function DashboardView({
  profile,
  metrics,
  moneyMood,
  expenses,
  incomes,
  getAccountName,
  onOpenIncome,
  onOpenExpense,
  onOpenTransfer,
  onNavigate,
}) {
  const recentTx = useMemo(() => {
    const combined = [
      ...expenses.map((e) => ({
        ...e,
        txType: 'expense',
        title: e.category,
        subtitle: e.notes || e.fundingSource,
      })),
      ...incomes
        .filter((i) => i.status === 'received')
        .map((i) => ({
          ...i,
          txType: 'income',
          title: i.source,
          subtitle: i.notes || 'Pemasukan diterima',
        })),
    ];
    return combined
      .sort(
        (a, b) =>
          (b.date || '').localeCompare(a.date || '') ||
          (b.createdAt || 0) - (a.createdAt || 0)
      )
      .slice(0, 6);
  }, [expenses, incomes]);

  const budgetBarColor =
    metrics.weeklyPercent > 100
      ? 'bg-[#E07A5F]'
      : metrics.weeklyPercent >= 91
      ? 'bg-[#F28482]'
      : metrics.weeklyPercent >= 76
      ? 'bg-[#F4A261]'
      : metrics.weeklyPercent >= 51
      ? 'bg-[#C8B6FF]'
      : 'bg-[#95B891]';

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3D342E] tracking-tight">
            {getGreeting(profile.displayName)}
          </h2>
          <p className="text-sm text-[#8C7E72] mt-0.5">
            {new Intl.DateTimeFormat('id-ID', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(new Date())}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onOpenExpense}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FDECEF] hover:bg-[#FADCE2] text-[#A8384A] text-sm font-bold transition shadow-xs"
          >
            <Plus className="w-4 h-4" /> Pengeluaran
          </button>
          <button
            onClick={onOpenIncome}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E5F0E3] hover:bg-[#D5E7D2] text-[#3F6B3A] text-sm font-bold transition shadow-xs"
          >
            <Plus className="w-4 h-4" /> Pemasukan
          </button>
          <button
            onClick={onOpenTransfer}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#EDE7FF] hover:bg-[#DFD5FF] text-[#4C35B3] text-sm font-bold transition shadow-xs"
          >
            <ArrowLeftRight className="w-4 h-4" /> Transfer
          </button>
        </div>
      </div>

      {/* MONEY MOOD HERO CARD */}
      <div className="bg-[#FFFFFF] rounded-3xl p-5 sm:p-6 border border-[#EFE7DC] shadow-sm flex flex-col sm:flex-row items-center gap-5">
        <div className="w-28 h-28 rounded-3xl bg-[#FDFBF7] border border-[#F3ECE2] flex items-center justify-center shrink-0">
          <MoodyMascot mood={moneyMood.mood} size={104} />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2 bg-[#FAF6F0]">
            <Sparkles className="w-3.5 h-3.5 text-[#F4A261]" />
            <span className={`px-2 py-0.5 rounded-full ${moneyMood.badgeBg}`}>
              {moneyMood.badge}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#3D342E] leading-snug">
            "{moneyMood.message}"
          </h3>
          <p className="text-sm text-[#7D7066] mt-1">{moneyMood.subMessage}</p>
        </div>
      </div>

      {/* SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Saldo"
          value={formatIDR(metrics.totalSaldo)}
          sub="Seluruh rekening & e-wallet"
          bg="bg-[#EDE7FF]/60"
          accent="text-[#4C35B3]"
          icon={Wallet}
          onClick={() => onNavigate('accounts')}
        />
        <MetricCard
          label="Pemasukan Bulan Ini"
          value={formatIDR(metrics.monthlyIncome)}
          sub="Hanya yang sudah diterima"
          bg="bg-[#E5F0E3]/70"
          accent="text-[#3F6B3A]"
          icon={TrendingUp}
          onClick={() => onNavigate('income')}
        />
        <MetricCard
          label="Pengeluaran Bulan Ini"
          value={formatIDR(metrics.monthlyExpense)}
          sub="Termasuk biaya kuliah dibayar sendiri"
          bg="bg-[#FDECEF]/80"
          accent="text-[#A8384A]"
          icon={TrendingDown}
          onClick={() => onNavigate('expense')}
        />
        <MetricCard
          label="Uang Masih Tersedia"
          value={formatIDR(metrics.uangTersedia)}
          sub="Total saldo dikurangi tabungan"
          bg="bg-[#FFF1E6]/80"
          accent="text-[#B85D19]"
          icon={Banknote}
          onClick={() => onNavigate('accounts')}
        />
      </div>

      {/* SECONDARY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigate('savings')}
          className="cursor-pointer bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] hover:border-[#95B891] transition shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-[#8C7E72] uppercase tracking-wider">
              Total Tabungan
            </p>
            <p className="text-xl font-extrabold text-[#3D342E] mt-1">
              {formatIDR(metrics.totalTabungan)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#E5F0E3] flex items-center justify-center text-[#3F6B3A]">
            <PiggyBank className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('talangan')}
          className="cursor-pointer bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] hover:border-[#C8B6FF] transition shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-[#8C7E72] uppercase tracking-wider">
              Talangan Belum Diganti
            </p>
            <p className="text-xl font-extrabold text-[#3D342E] mt-1">
              {formatIDR(metrics.totalTalanganBelumDiganti)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#EDE7FF] flex items-center justify-center text-[#4C35B3]">
            <HandHeart className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('college')}
          className="cursor-pointer bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] hover:border-[#F4A261] transition shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-[#8C7E72] uppercase tracking-wider">
              Biaya Kuliah Bulan Ini
            </p>
            <p className="text-xl font-extrabold text-[#3D342E] mt-1">
              {formatIDR(metrics.totalCollegeMonth)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FFF1E6] flex items-center justify-center text-[#B85D19]">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* MINI WEEKLY BUDGET + RECENT TRANSACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Mini Weekly Budget */}
        <div className="lg:col-span-2 bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-[#3D342E]">Budget Mingguan</h3>
              <button
                onClick={() => onNavigate('budget')}
                className="text-xs font-bold text-[#6B4EFF] hover:underline flex items-center gap-0.5"
              >
                Detail <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-end justify-between mb-2">
              <div>
                <p className="text-xs text-[#8C7E72]">Terpakai minggu ini</p>
                <p className="text-2xl font-extrabold text-[#3D342E]">
                  {formatIDR(metrics.weeklySpent)}
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#6E6259]">
                {metrics.weeklyPercent}%
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full bg-[#F3ECE2] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${budgetBarColor}`}
                style={{ width: `${Math.min(100, metrics.weeklyPercent)}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-3 text-xs font-semibold text-[#7D7066]">
              <span>Batas: {formatIDR(metrics.weeklyBudget)}</span>
              <span
                className={
                  metrics.weeklyRemaining < 0
                    ? 'text-[#D64550] font-bold'
                    : 'text-[#3F6B3A]'
                }
              >
                {metrics.weeklyRemaining < 0
                  ? `Lewat ${formatIDR(Math.abs(metrics.weeklyRemaining))}`
                  : `Sisa ${formatIDR(metrics.weeklyRemaining)}`}
              </span>
            </div>
          </div>
          <p className="mt-5 text-[11px] text-[#8C7E72] bg-[#FDFBF7] p-3 rounded-2xl border border-[#F3ECE2]">
            Biaya kuliah tambahan, transfer, dan tabungan tidak dihitung ke
            dalam batas budget mingguan ini.
          </p>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-3 bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-[#3D342E]">Transaksi Terbaru</h3>
            <button
              onClick={() => onNavigate('expense')}
              className="text-xs font-bold text-[#6B4EFF] hover:underline flex items-center gap-0.5"
            >
              Lihat semua <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {recentTx.length === 0 ? (
            <div className="py-8 flex flex-col items-center text-center">
              <MoodyMascot mood="sleeping" size={76} />
              <p className="text-sm font-bold text-[#6E6259] mt-2">
                Belum ada transaksi tercatat
              </p>
              <p className="text-xs text-[#8C7E72] mt-0.5">
                Mulai catat pengeluaran atau pemasukanmu di atas ya!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentTx.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2] hover:bg-[#FAF6F0] transition"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-bold text-[#3D342E] truncate">
                      {tx.title}
                    </p>
                    <p className="text-xs text-[#8C7E72] truncate">
                      {formatDateID(tx.date)} • {getAccountName(tx.accountId)}
                      {tx.subtitle ? ` • ${tx.subtitle}` : ''}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-extrabold shrink-0 ${
                      tx.txType === 'income'
                        ? 'text-[#3F6B3A]'
                        : 'text-[#C94A5A]'
                    }`}
                  >
                    {tx.txType === 'income' ? '+' : '-'}
                    {formatIDR(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, sub, bg, accent, icon: Icon, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-3xl p-5 border border-[#EFE7DC] ${bg} hover:scale-[1.01] transition-all shadow-xs`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-[#6E6259]">{label}</span>
        <div
          className={`w-9 h-9 rounded-2xl bg-white/80 flex items-center justify-center ${accent}`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-xl sm:text-2xl font-extrabold text-[#3D342E] tracking-tight">
        {value}
      </p>
      <p className="text-[11px] text-[#7D7066] mt-1">{sub}</p>
    </div>
  );
}

// ============================================================================
// 7. INCOME / PEMASUKAN VIEW & MODAL
// ============================================================================
function IncomeView({
  incomes,
  accounts,
  getAccountName,
  onAdd,
  onEdit,
  onDelete,
  onMarkReceived,
}) {
  const [filterMonth, setFilterMonth] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [receiveTarget, setReceiveTarget] = useState(null);
  const [chosenAcc, setChosenAcc] = useState(accounts[0]?.id || '');

  const filtered = useMemo(() => {
    return incomes
      .filter((i) => !filterMonth || (i.date || '').startsWith(filterMonth))
      .filter((i) => filterStatus === 'all' || i.status === filterStatus)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [incomes, filterMonth, filterStatus]);

  const totalReceived = filtered
    .filter((i) => i.status === 'received')
    .reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const totalPending = filtered
    .filter((i) => i.status === 'pending')
    .reduce((s, i) => s + (Number(i.amount) || 0), 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">Pemasukan</h2>
          <p className="text-sm text-[#8C7E72]">
            Pisahkan pemasukan yang sudah diterima dan yang masih menunggu.
          </p>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#95B891] hover:bg-[#82A87E] text-white font-bold text-sm shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Catat Pemasukan
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#E5F0E3]/70 rounded-3xl p-5 border border-[#D4E6D1]">
          <p className="text-xs font-bold text-[#3F6B3A] uppercase">
            Sudah Diterima
          </p>
          <p className="text-2xl font-extrabold text-[#3D342E] mt-1">
            {formatIDR(totalReceived)}
          </p>
        </div>
        <div className="bg-[#FFF1E6]/80 rounded-3xl p-5 border border-[#F5DFC9]">
          <p className="text-xs font-bold text-[#B85D19] uppercase">
            Belum Diterima (Pending)
          </p>
          <p className="text-2xl font-extrabold text-[#3D342E] mt-1">
            {formatIDR(totalPending)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#FFFFFF] rounded-3xl p-4 border border-[#EFE7DC] flex flex-wrap items-center gap-3">
        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="px-3.5 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-medium"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3.5 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-medium"
        >
          <option value="all">Semua Status</option>
          <option value="received">Sudah Diterima</option>
          <option value="pending">Belum Diterima</option>
        </select>
        {(filterMonth || filterStatus !== 'all') && (
          <button
            onClick={() => {
              setFilterMonth('');
              setFilterStatus('all');
            }}
            className="text-xs font-bold text-[#6B4EFF] hover:underline"
          >
            Reset Filter
          </button>
        )}
      </div>

      {/* List */}
      <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-10 flex flex-col items-center text-center">
            <MoodyMascot mood="sleeping" size={88} />
            <p className="font-bold text-[#6E6259] mt-3">
              Belum ada data pemasukan
            </p>
            <p className="text-xs text-[#8C7E72] mt-1">
              Klik "Catat Pemasukan" untuk menambahkan uang saku, gaji magang,
              dll.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2]"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#3D342E]">
                      {item.source}
                    </span>
                    {item.status === 'received' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E5F0E3] text-[#3F6B3A]">
                        <CheckCircle2 className="w-3 h-3" /> Sudah Diterima
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF1E6] text-[#B85D19]">
                        <Clock className="w-3 h-3" /> Belum Diterima
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8C7E72]">
                    {formatDateID(item.date)}
                    {item.status === 'received' &&
                      ` • Masuk ke ${getAccountName(item.accountId)}`}
                    {item.notes && ` • ${item.notes}`}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-base font-extrabold text-[#3F6B3A]">
                    +{formatIDR(item.amount)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.status === 'pending' && (
                      <button
                        onClick={() => {
                          setReceiveTarget(item);
                          setChosenAcc(item.accountId || accounts[0]?.id || '');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#95B891] text-white text-xs font-bold hover:bg-[#7FA67B] transition"
                      >
                        Tandai Diterima
                      </button>
                    )}
                    <button
                      onClick={() => onEdit(item)}
                      className="p-2 rounded-xl hover:bg-[#EDE7FF] text-[#6E6259]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item)}
                      className="p-2 rounded-xl hover:bg-[#FDECEF] text-[#C94A5A]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mark Received Modal */}
      <Modal
        isOpen={!!receiveTarget}
        onClose={() => setReceiveTarget(null)}
        title="Konfirmasi Penerimaan Dana"
        maxWidth="max-w-sm"
      >
        {receiveTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[#6E6259]">
              Dana <strong>{receiveTarget.source}</strong> sebesar{' '}
              <strong>{formatIDR(receiveTarget.amount)}</strong> masuk ke
              rekening mana?
            </p>
            <select
              value={chosenAcc}
              onChange={(e) => setChosenAcc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                onMarkReceived(receiveTarget, chosenAcc);
                setReceiveTarget(null);
              }}
              className="w-full py-3 rounded-2xl bg-[#95B891] hover:bg-[#7FA67B] text-white font-bold text-sm transition"
            >
              Konfirmasi & Tambah Saldo
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function IncomeFormModal({ isOpen, editing, accounts, onClose, onSave }) {
  const [date, setDate] = useState(getTodayStr());
  const [source, setSource] = useState(INCOME_SOURCES[0].label);
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('received');
  const [accountId, setAccountId] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editing) {
      setDate(editing.date || getTodayStr());
      setSource(editing.source || INCOME_SOURCES[0].label);
      setAmount(String(editing.amount || ''));
      setStatus(editing.status || 'received');
      setAccountId(editing.accountId || accounts[0]?.id || '');
      setNotes(editing.notes || '');
    } else {
      setDate(getTodayStr());
      setSource(INCOME_SOURCES[0].label);
      setAmount('');
      setStatus('received');
      setAccountId(accounts[0]?.id || '');
      setNotes('');
    }
  }, [editing, isOpen, accounts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    onSave(
      {
        date,
        source,
        amount: Number(amount),
        status,
        accountId: status === 'received' ? accountId : '',
        notes,
      },
      editing?.id
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editing ? 'Edit Pemasukan' : 'Catat Pemasukan Baru'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Sumber Pemasukan
          </label>
          <select
            value={source}
            onChange={(e) => {
              const val = e.target.value;
              setSource(val);
              const found = INCOME_SOURCES.find((s) => s.label === val);
              if (found && found.preset > 0 && !editing)
                setAmount(String(found.preset));
            }}
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
          >
            {INCOME_SOURCES.map((s) => (
              <option key={s.label} value={s.label}>
                {s.label} {s.preset > 0 ? `(${formatIDR(s.preset)})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nominal (Rp)
            </label>
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Contoh: 180000"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Tanggal
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Status Penerimaan
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setStatus('received')}
              className={`py-2.5 rounded-2xl text-xs font-bold border transition ${
                status === 'received'
                  ? 'bg-[#E5F0E3] border-[#95B891] text-[#3F6B3A]'
                  : 'bg-[#FDFBF7] border-[#E6DDD3] text-[#8C7E72]'
              }`}
            >
              Sudah Diterima
            </button>
            <button
              type="button"
              onClick={() => setStatus('pending')}
              className={`py-2.5 rounded-2xl text-xs font-bold border transition ${
                status === 'pending'
                  ? 'bg-[#FFF1E6] border-[#F4A261] text-[#B85D19]'
                  : 'bg-[#FDFBF7] border-[#E6DDD3] text-[#8C7E72]'
              }`}
            >
              Belum Diterima
            </button>
          </div>
        </div>

        {status === 'received' && (
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Masuk ke Rekening
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Keterangan (Opsional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Misal: Uang saku minggu ke-1"
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-2xl bg-[#95B891] hover:bg-[#7FA67B] text-white font-bold text-sm shadow-sm transition"
        >
          {editing ? 'Simpan Perubahan' : 'Simpan Pemasukan'}
        </button>
      </form>
    </Modal>
  );
}

// ============================================================================
// 8. EXPENSE / PENGELUARAN VIEW & MODAL
// ============================================================================
function ExpenseView({
  expenses,
  accounts,
  getAccountName,
  onAdd,
  onEdit,
  onDelete,
}) {
  const [search, setSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterAcc, setFilterAcc] = useState('');

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => !filterMonth || (e.date || '').startsWith(filterMonth))
      .filter((e) => !filterCat || e.category === filterCat)
      .filter((e) => !filterAcc || e.accountId === filterAcc)
      .filter(
        (e) =>
          !search ||
          (e.notes || '').toLowerCase().includes(search.toLowerCase()) ||
          (e.category || '').toLowerCase().includes(search.toLowerCase())
      )
      .sort(
        (a, b) =>
          (b.date || '').localeCompare(a.date || '') ||
          (b.createdAt || 0) - (a.createdAt || 0)
      );
  }, [expenses, filterMonth, filterCat, filterAcc, search]);

  const totalFiltered = filtered.reduce(
    (s, e) => s + (Number(e.amount) || 0),
    0
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">
            Pengeluaran
          </h2>
          <p className="text-sm text-[#8C7E72]">
            Catat semua pengeluaran harianmu dengan rapi.
          </p>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#F4B8C1] hover:bg-[#ECA1AD] text-[#6E1E2B] font-bold text-sm shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Catat Pengeluaran
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#FFFFFF] rounded-3xl p-4 border border-[#EFE7DC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#9C8E82] absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari keterangan..."
            className="w-full pl-9 pr-3.5 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
          />
        </div>
        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="px-3.5 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
        />
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3.5 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
        >
          <option value="">Semua Kategori</option>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={filterAcc}
          onChange={(e) => setFilterAcc(e.target.value)}
          className="px-3.5 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
        >
          <option value="">Semua Rekening</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between px-2">
        <span className="text-xs font-bold text-[#8C7E72]">
          {filtered.length} transaksi ditemukan
        </span>
        <span className="text-sm font-extrabold text-[#C94A5A]">
          Total: {formatIDR(totalFiltered)}
        </span>
      </div>

      {/* List */}
      <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-10 flex flex-col items-center text-center">
            <MoodyMascot mood="sleeping" size={88} />
            <p className="font-bold text-[#6E6259] mt-3">
              Belum ada pengeluaran tercatat
            </p>
            <p className="text-xs text-[#8C7E72] mt-1">
              Setiap transaksi yang kamu catat akan otomatis memperbarui saldo &
              budget.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FDECEF] text-[#A8384A]">
                      {item.category}
                    </span>
                    <span className="text-xs font-semibold text-[#8C7E72]">
                      {formatDateID(item.date)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#3D342E] mt-1">
                    {item.notes || item.category}
                  </p>
                  <p className="text-xs text-[#8C7E72] mt-0.5">
                    Rekening: <strong>{getAccountName(item.accountId)}</strong>{' '}
                    • Sumber: {item.fundingSource}
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-base font-extrabold text-[#C94A5A]">
                    -{formatIDR(item.amount)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEdit(item)}
                      className="p-2 rounded-xl hover:bg-[#EDE7FF] text-[#6E6259]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item)}
                      className="p-2 rounded-xl hover:bg-[#FDECEF] text-[#C94A5A]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ExpenseFormModal({ isOpen, editing, accounts, onClose, onSave }) {
  const [date, setDate] = useState(getTodayStr());
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [fundingSource, setFundingSource] = useState(FUNDING_SOURCES[0]);
  const [accountId, setAccountId] = useState('');

  useEffect(() => {
    if (editing) {
      setDate(editing.date || getTodayStr());
      setAmount(String(editing.amount || ''));
      setCategory(editing.category || EXPENSE_CATEGORIES[0]);
      setNotes(editing.notes || '');
      setFundingSource(editing.fundingSource || FUNDING_SOURCES[0]);
      setAccountId(editing.accountId || accounts[0]?.id || '');
    } else {
      setDate(getTodayStr());
      setAmount('');
      setCategory(EXPENSE_CATEGORIES[0]);
      setNotes('');
      setFundingSource(FUNDING_SOURCES[0]);
      setAccountId(accounts[0]?.id || '');
    }
  }, [editing, isOpen, accounts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    onSave(
      {
        date,
        amount: Number(amount),
        category,
        notes,
        fundingSource,
        accountId,
      },
      editing?.id
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editing ? 'Edit Pengeluaran' : 'Catat Pengeluaran Baru'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nominal (Rp)
            </label>
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Contoh: 25000"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Tanggal
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Rekening Digunakan
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Sumber Dana
          </label>
          <select
            value={fundingSource}
            onChange={(e) => setFundingSource(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
          >
            {FUNDING_SOURCES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Keterangan
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Misal: Kopi susu & ayam geprek"
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-2xl bg-[#F4B8C1] hover:bg-[#ECA1AD] text-[#6E1E2B] font-bold text-sm shadow-sm transition"
        >
          {editing ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
        </button>
      </form>
    </Modal>
  );
}

// ============================================================================
// 9. WEEKLY BUDGET VIEW (Rp180.000)
// ============================================================================
function WeeklyBudgetView({
  metrics,
  expenses,
  getAccountName,
  onUpdateBudget,
  onAddExpense,
}) {
  const [editBudget, setEditBudget] = useState(false);
  const [budgetVal, setBudgetVal] = useState(String(metrics.weeklyBudget));

  const { monday, sunday } = getWeekRange();
  const weekExpenses = useMemo(
    () =>
      expenses
        .filter((e) => isDateInCurrentWeek(e.date) && e.category !== 'Tabungan')
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [expenses]
  );

  const statusInfo = useMemo(() => {
    const p = metrics.weeklyPercent;
    if (p > 100)
      return {
        label: 'Over Budget!',
        color: 'text-[#D64550]',
        bar: 'bg-[#E07A5F]',
        bg: 'bg-[#FDECEF]',
        mood: 'crying',
        msg: 'Oops! Pengeluaran mingguanmu sudah melewati batas.',
      };
    if (p >= 91)
      return {
        label: 'Critical (91–100%)',
        color: 'text-[#C94A5A]',
        bar: 'bg-[#F28482]',
        bg: 'bg-[#FDECEF]',
        mood: 'sad',
        msg: 'Hati-hati! Sisa uang mingguanmu sudah tipis banget.',
      };
    if (p >= 76)
      return {
        label: 'Warning (76–90%)',
        color: 'text-[#B85D19]',
        bar: 'bg-[#F4A261]',
        bg: 'bg-[#FFF1E6]',
        mood: 'sad',
        msg: 'Mulai mengerem jajan ya, minggu ini belum selesai!',
      };
    if (p >= 51)
      return {
        label: 'Mulai Berhati-hati (51–75%)',
        color: 'text-[#5B3FE0]',
        bar: 'bg-[#C8B6FF]',
        bg: 'bg-[#EDE7FF]',
        mood: 'thinking',
        msg: 'Sudah lewat setengahnya nih. Tetap pantau pengeluaran ya!',
      };
    return {
      label: 'Aman (0–50%)',
      color: 'text-[#3F6B3A]',
      bar: 'bg-[#95B891]',
      bg: 'bg-[#E5F0E3]',
      mood: 'happy',
      msg: 'Yeay! Budget mingguanmu masih sangat aman dan terkendali!',
    };
  }, [metrics.weeklyPercent]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">
            Budget Mingguan
          </h2>
          <p className="text-sm text-[#8C7E72]">
            Periode: {formatDateID(monday.toISOString().slice(0, 10))} –{' '}
            {formatDateID(sunday.toISOString().slice(0, 10))}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setBudgetVal(String(metrics.weeklyBudget));
              setEditBudget(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#FFFFFF] border border-[#EFE7DC] text-xs font-bold text-[#6E6259] hover:bg-[#FAF6F0]"
          >
            Ubah Batas
          </button>
          <button
            onClick={onAddExpense}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#C8B6FF] text-[#3B2696] text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> Catat Pengeluaran
          </button>
        </div>
      </div>

      {/* Main Budget Progress Card */}
      <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs flex flex-col md:flex-row items-center gap-6">
        <div
          className={`w-32 h-32 rounded-3xl ${statusInfo.bg} flex items-center justify-center shrink-0`}
        >
          <MoodyMascot mood={statusInfo.mood} size={112} />
        </div>
        <div className="flex-1 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold ${statusInfo.bg} ${statusInfo.color}`}
            >
              {statusInfo.label}
            </span>
            <span className="text-2xl font-extrabold text-[#3D342E]">
              {metrics.weeklyPercent}%
            </span>
          </div>
          <p className="text-sm font-semibold text-[#6E6259] mb-4">
            {statusInfo.msg}
          </p>

          <div className="w-full h-4 rounded-full bg-[#F3ECE2] overflow-hidden mb-5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${statusInfo.bar}`}
              style={{ width: `${Math.min(100, metrics.weeklyPercent)}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2]">
              <p className="text-[11px] font-bold text-[#8C7E72]">Budget</p>
              <p className="text-sm sm:text-base font-extrabold text-[#3D342E] mt-0.5">
                {formatIDR(metrics.weeklyBudget)}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2]">
              <p className="text-[11px] font-bold text-[#8C7E72]">Terpakai</p>
              <p className="text-sm sm:text-base font-extrabold text-[#C94A5A] mt-0.5">
                {formatIDR(metrics.weeklySpent)}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2]">
              <p className="text-[11px] font-bold text-[#8C7E72]">Sisa</p>
              <p
                className={`text-sm sm:text-base font-extrabold mt-0.5 ${
                  metrics.weeklyRemaining < 0
                    ? 'text-[#D64550]'
                    : 'text-[#3F6B3A]'
                }`}
              >
                {formatIDR(metrics.weeklyRemaining)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Expenses List */}
      <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs">
        <h3 className="font-extrabold text-[#3D342E] mb-4">
          Pengeluaran Minggu Ini ({weekExpenses.length})
        </h3>
        {weekExpenses.length === 0 ? (
          <p className="text-sm text-[#8C7E72] py-6 text-center">
            Belum ada pengeluaran minggu ini. Pertahankan ya!
          </p>
        ) : (
          <div className="space-y-2.5">
            {weekExpenses.map((e) => (
              <div
                key={e.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2]"
              >
                <div>
                  <p className="text-sm font-bold text-[#3D342E]">
                    {e.notes || e.category}
                  </p>
                  <p className="text-xs text-[#8C7E72]">
                    {formatDateID(e.date)} • {e.category} •{' '}
                    {getAccountName(e.accountId)}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#C94A5A]">
                  -{formatIDR(e.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={editBudget}
        onClose={() => setEditBudget(false)}
        title="Ubah Batas Budget Mingguan"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <input
            type="number"
            min="1000"
            value={budgetVal}
            onChange={(e) => setBudgetVal(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
          />
          <button
            onClick={() => {
              onUpdateBudget(budgetVal);
              setEditBudget(false);
            }}
            className="w-full py-3 rounded-2xl bg-[#C8B6FF] text-[#3B2696] font-bold text-sm"
          >
            Simpan Batas Baru
          </button>
        </div>
      </Modal>
    </div>
  );
}

// ============================================================================
// 10. PARENTAL SUPPORT & TALANGAN VIEW
// ============================================================================
function TalanganView({
  talanganList,
  accounts,
  getAccountName,
  onSave,
  onDelete,
  onReimburse,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [reimburseTarget, setReimburseTarget] = useState(null);
  const [tab, setTab] = useState('all');

  // Form states
  const [date, setDate] = useState(getTodayStr());
  const [expectedAmount, setExpectedAmount] = useState('180000');
  const [receivedAmount, setReceivedAmount] = useState('0');
  const [type, setType] = useState('talangan'); // 'talangan' | 'pending_allowance'
  const [notes, setNotes] = useState('');

  // Reimburse modal states
  const [reimbAmount, setReimbAmount] = useState('');
  const [reimbAcc, setReimbAcc] = useState(accounts[0]?.id || '');
  const [reimbDate, setReimbDate] = useState(getTodayStr());
  const [reimbNote, setReimbNote] = useState('');

  const shortfall = Math.max(
    0,
    (Number(expectedAmount) || 0) - (Number(receivedAmount) || 0)
  );

  const openNew = () => {
    setEditing(null);
    setDate(getTodayStr());
    setExpectedAmount('180000');
    setReceivedAmount('0');
    setType('talangan');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setDate(item.date || getTodayStr());
    setExpectedAmount(String(item.expectedAmount || 180000));
    setReceivedAmount(String(item.receivedAmount || 0));
    setType(item.type || 'talangan');
    setNotes(item.notes || '');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (shortfall <= 0) return;
    onSave(
      {
        date,
        expectedAmount: Number(expectedAmount),
        receivedAmount: Number(receivedAmount),
        shortfallAmount: shortfall,
        type,
        reimbursedAmount: editing ? editing.reimbursedAmount || 0 : 0,
        status: editing ? editing.status || 'unpaid' : 'unpaid',
        notes,
        reimbursements: editing ? editing.reimbursements || [] : [],
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const summary = useMemo(() => {
    const pendingAllowance = talanganList
      .filter(
        (t) => t.type === 'pending_allowance' && t.status !== 'reimbursed'
      )
      .reduce(
        (s, t) =>
          s +
          Math.max(
            0,
            (Number(t.shortfallAmount) || 0) - (Number(t.reimbursedAmount) || 0)
          ),
        0
      );

    const activeTalangan = talanganList
      .filter((t) => t.type === 'talangan' && t.status !== 'reimbursed')
      .reduce(
        (s, t) =>
          s +
          Math.max(
            0,
            (Number(t.shortfallAmount) || 0) - (Number(t.reimbursedAmount) || 0)
          ),
        0
      );

    const totalReimbursed = talanganList.reduce(
      (s, t) => s + (Number(t.reimbursedAmount) || 0),
      0
    );

    return { pendingAllowance, activeTalangan, totalReimbursed };
  }, [talanganList]);

  const filtered = useMemo(() => {
    return talanganList
      .filter((t) => {
        if (tab === 'pending')
          return t.type === 'pending_allowance' && t.status !== 'reimbursed';
        if (tab === 'talangan')
          return t.type === 'talangan' && t.status !== 'reimbursed';
        if (tab === 'reimbursed') return t.status === 'reimbursed';
        return true;
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [talanganList, tab]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">
            Dukungan Orang Tua & Talangan
          </h2>
          <p className="text-sm text-[#8C7E72]">
            Catat kekurangan uang saku & uang pribadi yang ditalangi sampai
            diganti.
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#C8B6FF] hover:bg-[#B8A2FF] text-[#3B2696] font-bold text-sm shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Catat Kekurangan / Talangan
        </button>
      </div>

      {/* 3 Separated Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFF1E6]/80 rounded-3xl p-5 border border-[#F5DFC9]">
          <p className="text-xs font-bold text-[#B85D19] uppercase">
            Uang Saku Belum Diterima
          </p>
          <p className="text-2xl font-extrabold text-[#3D342E] mt-1">
            {formatIDR(summary.pendingAllowance)}
          </p>
        </div>
        <div className="bg-[#EDE7FF]/80 rounded-3xl p-5 border border-[#DCD2FF]">
          <p className="text-xs font-bold text-[#4C35B3] uppercase">
            Uang Pribadi Ditalangi
          </p>
          <p className="text-2xl font-extrabold text-[#3D342E] mt-1">
            {formatIDR(summary.activeTalangan)}
          </p>
        </div>
        <div className="bg-[#E5F0E3]/80 rounded-3xl p-5 border border-[#D4E6D1]">
          <p className="text-xs font-bold text-[#3F6B3A] uppercase">
            Talangan Sudah Diganti
          </p>
          <p className="text-2xl font-extrabold text-[#3D342E] mt-1">
            {formatIDR(summary.totalReimbursed)}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'Semua Riwayat' },
          { id: 'talangan', label: 'Ditalangi (Belum Diganti)' },
          { id: 'pending', label: 'Uang Saku Belum Diterima' },
          { id: 'reimbursed', label: 'Sudah Diganti' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
              tab === t.id
                ? 'bg-[#3D342E] text-white'
                : 'bg-[#FFFFFF] text-[#6E6259] border border-[#EFE7DC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-10 flex flex-col items-center text-center">
            <MoodyMascot mood="happy" size={84} />
            <p className="font-bold text-[#6E6259] mt-3">
              Tidak ada catatan talangan di kategori ini
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const remaining = Math.max(
                0,
                (Number(item.shortfallAmount) || 0) -
                  (Number(item.reimbursedAmount) || 0)
              );
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2] space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.type === 'talangan'
                            ? 'bg-[#EDE7FF] text-[#4C35B3]'
                            : 'bg-[#FFF1E6] text-[#B85D19]'
                        }`}
                      >
                        {item.type === 'talangan'
                          ? 'TALANGAN PRIBADI'
                          : 'UANG SAKU BELUM DITERIMA'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.status === 'reimbursed'
                            ? 'bg-[#E5F0E3] text-[#3F6B3A]'
                            : item.status === 'partial'
                            ? 'bg-[#FFF1E6] text-[#B85D19]'
                            : 'bg-[#FDECEF] text-[#A8384A]'
                        }`}
                      >
                        {item.status === 'reimbursed'
                          ? 'Sudah Diganti'
                          : item.status === 'partial'
                          ? 'Diganti Sebagian'
                          : 'Belum Diganti'}
                      </span>
                      <span className="text-xs text-[#8C7E72]">
                        {formatDateID(item.date)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.status !== 'reimbursed' && (
                        <button
                          onClick={() => {
                            setReimburseTarget(item);
                            setReimbAmount(String(remaining));
                            setReimbAcc(accounts[0]?.id || '');
                            setReimbDate(getTodayStr());
                            setReimbNote('');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#95B891] text-white text-xs font-bold hover:bg-[#7FA67B]"
                        >
                          Catat Penggantian
                        </button>
                      )}
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-xl hover:bg-[#EDE7FF] text-[#6E6259]"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(item)}
                        className="p-2 rounded-xl hover:bg-[#FDECEF] text-[#C94A5A]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-white p-3 rounded-xl border border-[#F3ECE2]">
                    <div>
                      <span className="text-[#8C7E72] block">Seharusnya</span>
                      <strong className="text-[#3D342E]">
                        {formatIDR(item.expectedAmount)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#8C7E72] block">
                        Diterima Awal
                      </span>
                      <strong className="text-[#3D342E]">
                        {formatIDR(item.receivedAmount)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#8C7E72] block">Kekurangan</span>
                      <strong className="text-[#C94A5A]">
                        {formatIDR(item.shortfallAmount)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#8C7E72] block">
                        Sisa Belum Diganti
                      </span>
                      <strong className="text-[#4C35B3]">
                        {formatIDR(remaining)}
                      </strong>
                    </div>
                  </div>
                  {item.notes && (
                    <p className="text-xs text-[#6E6259]">
                      Catatan: {item.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Talangan Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Talangan' : 'Catat Kekurangan / Talangan'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Seharusnya Diterima (Rp)
              </label>
              <input
                type="number"
                required
                value={expectedAmount}
                onChange={(e) => setExpectedAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Yang Sudah Diterima (Rp)
              </label>
              <input
                type="number"
                required
                min="0"
                value={receivedAmount}
                onChange={(e) => setReceivedAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#EDE7FF]/70 flex items-center justify-between">
            <span className="text-xs font-bold text-[#4C35B3]">
              Otomatis Kekurangan:
            </span>
            <span className="text-lg font-extrabold text-[#4C35B3]">
              {formatIDR(shortfall)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Jenis Pencatatan
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setType('talangan')}
                className={`py-2.5 px-3 rounded-2xl text-xs font-bold border ${
                  type === 'talangan'
                    ? 'bg-[#EDE7FF] border-[#C8B6FF] text-[#4C35B3]'
                    : 'bg-[#FDFBF7] border-[#E6DDD3] text-[#8C7E72]'
                }`}
              >
                Ditalangi Uang Pribadi
              </button>
              <button
                type="button"
                onClick={() => setType('pending_allowance')}
                className={`py-2.5 px-3 rounded-2xl text-xs font-bold border ${
                  type === 'pending_allowance'
                    ? 'bg-[#FFF1E6] border-[#F4A261] text-[#B85D19]'
                    : 'bg-[#FDFBF7] border-[#E6DDD3] text-[#8C7E72]'
                }`}
              >
                Uang Saku Belum Diterima
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Tanggal
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Keterangan
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: Uang saku minggu ke-2 baru ditransfer 100rb"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={shortfall <= 0}
            className="w-full py-3 rounded-2xl bg-[#C8B6FF] hover:bg-[#B8A2FF] disabled:opacity-50 text-[#3B2696] font-bold text-sm"
          >
            Simpan Catatan
          </button>
        </form>
      </Modal>

      {/* Reimburse Modal */}
      <Modal
        isOpen={!!reimburseTarget}
        onClose={() => setReimburseTarget(null)}
        title="Catat Penggantian dari Orang Tua"
        maxWidth="max-w-sm"
      >
        {reimburseTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!reimbAmount || Number(reimbAmount) <= 0) return;
              onReimburse(
                reimburseTarget,
                reimbAmount,
                reimbAcc,
                reimbDate,
                reimbNote
              );
              setReimburseTarget(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Nominal Diganti (Rp)
              </label>
              <input
                type="number"
                required
                min="1"
                value={reimbAmount}
                onChange={(e) => setReimbAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Masuk ke Rekening
              </label>
              <select
                value={reimbAcc}
                onChange={(e) => setReimbAcc(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Tanggal Diterima
              </label>
              <input
                type="date"
                required
                value={reimbDate}
                onChange={(e) => setReimbDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                value={reimbNote}
                onChange={(e) => setReimbNote(e.target.value)}
                placeholder="Misal: Sudah ditransfer Mama"
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#95B891] text-white font-bold text-sm"
            >
              Simpan Penggantian
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}

// ============================================================================
// 11. COLLEGE EXPENSES VIEW
// ============================================================================
function CollegeExpensesView({
  collegeExpenses,
  accounts,
  getAccountName,
  onSave,
  onDelete,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [name, setName] = useState('');
  const [academicCategory, setAcademicCategory] = useState(
    ACADEMIC_CATEGORIES[0]
  );
  const [date, setDate] = useState(getTodayStr());
  const [totalAmount, setTotalAmount] = useState('');
  const [parentPaid, setParentPaid] = useState('0');
  const [userPaid, setUserPaid] = useState('0');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [status, setStatus] = useState('lunas');
  const [notes, setNotes] = useState('');

  const openNew = () => {
    setEditing(null);
    setName('');
    setAcademicCategory(ACADEMIC_CATEGORIES[0]);
    setDate(getTodayStr());
    setTotalAmount('');
    setParentPaid('0');
    setUserPaid('0');
    setAccountId(accounts[0]?.id || '');
    setStatus('lunas');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setName(item.name || '');
    setAcademicCategory(item.academicCategory || ACADEMIC_CATEGORIES[0]);
    setDate(item.date || getTodayStr());
    setTotalAmount(String(item.totalAmount || ''));
    setParentPaid(String(item.parentPaid || 0));
    setUserPaid(String(item.userPaid || 0));
    setAccountId(item.accountId || accounts[0]?.id || '');
    setStatus(item.status || 'lunas');
    setNotes(item.notes || '');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !totalAmount) return;
    onSave(
      {
        name,
        academicCategory,
        date,
        totalAmount: Number(totalAmount),
        parentPaid: Number(parentPaid) || 0,
        userPaid: Number(userPaid) || 0,
        accountId: Number(userPaid) > 0 ? accountId : '',
        status,
        notes,
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const sorted = useMemo(
    () =>
      [...collegeExpenses].sort((a, b) =>
        (b.date || '').localeCompare(a.date || '')
      ),
    [collegeExpenses]
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">
            Biaya Kuliah Tambahan
          </h2>
          <p className="text-sm text-[#8C7E72]">
            Seminar, laporan, tugas, dll. Tidak dicampur dengan budget mingguan.
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#F4A261] hover:bg-[#E7914C] text-white font-bold text-sm shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Catat Biaya Kuliah
        </button>
      </div>

      <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] shadow-xs">
        {sorted.length === 0 ? (
          <div className="py-10 flex flex-col items-center text-center">
            <MoodyMascot mood="sleeping" size={84} />
            <p className="font-bold text-[#6E6259] mt-3">
              Belum ada biaya kuliah tambahan
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sorted.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2] space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF1E6] text-[#B85D19]">
                        {item.academicCategory}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.status === 'lunas'
                            ? 'bg-[#E5F0E3] text-[#3F6B3A]'
                            : item.status === 'sebagian'
                            ? 'bg-[#EDE7FF] text-[#4C35B3]'
                            : 'bg-[#FDECEF] text-[#A8384A]'
                        }`}
                      >
                        {item.status === 'lunas'
                          ? 'Lunas'
                          : item.status === 'sebagian'
                          ? 'Dibayar Sebagian'
                          : 'Belum Lunas'}
                      </span>
                      <span className="text-xs text-[#8C7E72]">
                        {formatDateID(item.date)}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-[#3D342E] mt-1">
                      {item.name}
                    </h4>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-xl hover:bg-[#EDE7FF] text-[#6E6259]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item)}
                      className="p-2 rounded-xl hover:bg-[#FDECEF] text-[#C94A5A]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs bg-white p-3 rounded-xl border border-[#F3ECE2]">
                  <div>
                    <span className="text-[#8C7E72] block">Total Biaya</span>
                    <strong>{formatIDR(item.totalAmount)}</strong>
                  </div>
                  <div>
                    <span className="text-[#8C7E72] block">Dibayar Ortu</span>
                    <strong className="text-[#3F6B3A]">
                      {formatIDR(item.parentPaid)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#8C7E72] block">
                      Dibayar Sendiri
                    </span>
                    <strong className="text-[#C94A5A]">
                      {formatIDR(item.userPaid)}{' '}
                      {Number(item.userPaid) > 0 &&
                        `(${getAccountName(item.accountId)})`}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Biaya Kuliah' : 'Catat Biaya Kuliah'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nama Kebutuhan
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Print & Jilid Laporan Praktikum"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Kategori Akademik
              </label>
              <select
                value={academicCategory}
                onChange={(e) => setAcademicCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
              >
                {ACADEMIC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[#6E6259] mb-1">
                Total Biaya
              </label>
              <input
                type="number"
                required
                min="1"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6E6259] mb-1">
                Dibayar Ortu
              </label>
              <input
                type="number"
                min="0"
                value={parentPaid}
                onChange={(e) => setParentPaid(e.target.value)}
                className="w-full px-3 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6E6259] mb-1">
                Dibayar Sendiri
              </label>
              <input
                type="number"
                min="0"
                value={userPaid}
                onChange={(e) => setUserPaid(e.target.value)}
                className="w-full px-3 py-2 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
              />
            </div>
          </div>

          {Number(userPaid) > 0 && (
            <div>
              <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
                Rekening Pengguna (untuk bagian sendiri)
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Status Pembayaran
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            >
              <option value="lunas">Lunas</option>
              <option value="sebagian">Dibayar Sebagian</option>
              <option value="belum">Belum Lunas</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#F4A261] text-white font-bold text-sm"
          >
            Simpan Biaya Kuliah
          </button>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// 12. ACCOUNTS & TRANSFER VIEW
// ============================================================================
function AccountsView({
  accounts,
  accountBalances,
  transfers,
  getAccountName,
  onSaveAccount,
  onDeleteAccount,
  onOpenTransfer,
  onDeleteTransfer,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('bank');
  const [initialBalance, setInitialBalance] = useState('0');

  const openNew = () => {
    setEditing(null);
    setName('');
    setType('bank');
    setInitialBalance('0');
    setModalOpen(true);
  };

  const openEdit = (acc) => {
    setEditing(acc);
    setName(acc.name);
    setType(acc.type || 'bank');
    setInitialBalance(String(acc.initialBalance || 0));
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name) return;
    onSaveAccount(
      {
        name,
        type,
        initialBalance: Number(initialBalance) || 0,
        color: editing?.color || '#C8B6FF',
      },
      editing?.id
    );
    setModalOpen(false);
  };

  const sortedTransfers = useMemo(
    () =>
      [...transfers].sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [transfers]
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">
            Rekening & Dompet Digital
          </h2>
          <p className="text-sm text-[#8C7E72]">
            Saldo otomatis berubah sesuai pemasukan, pengeluaran, tabungan, &
            transfer.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenTransfer}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#EDE7FF] text-[#4C35B3] font-bold text-sm"
          >
            <ArrowLeftRight className="w-4 h-4" /> Transfer
          </button>
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#3D342E] text-white font-bold text-sm"
          >
            <Plus className="w-4 h-4" /> Rekening
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {accounts.map((acc) => {
          const bal = accountBalances[acc.id] ?? acc.initialBalance ?? 0;
          const Icon =
            acc.type === 'cash'
              ? Banknote
              : acc.type === 'ewallet'
              ? Smartphone
              : CreditCard;
          return (
            <div
              key={acc.id}
              className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC] shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#FAF6F0] flex items-center justify-center text-[#3D342E]">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(acc)}
                    className="p-1.5 rounded-xl hover:bg-[#EDE7FF] text-[#8C7E72]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteAccount(acc)}
                    className="p-1.5 rounded-xl hover:bg-[#FDECEF] text-[#C94A5A]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-[#8C7E72] uppercase">
                  {acc.name}
                </p>
                <p className="text-xl font-extrabold text-[#3D342E] mt-0.5">
                  {formatIDR(bal)}
                </p>
                <p className="text-[11px] text-[#9C8E82] mt-1">
                  Saldo awal: {formatIDR(acc.initialBalance)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Transfer History */}
      <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs">
        <h3 className="font-extrabold text-[#3D342E] mb-4">
          Riwayat Transfer Antarekening
        </h3>
        {sortedTransfers.length === 0 ? (
          <p className="text-sm text-[#8C7E72] py-6 text-center">
            Belum ada riwayat transfer antarrekening.
          </p>
        ) : (
          <div className="space-y-2.5">
            {sortedTransfers.map((tr) => (
              <div
                key={tr.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#F3ECE2]"
              >
                <div>
                  <p className="text-sm font-bold text-[#3D342E]">
                    {getAccountName(tr.fromAccountId)} →{' '}
                    {getAccountName(tr.toAccountId)}
                  </p>
                  <p className="text-xs text-[#8C7E72]">
                    {formatDateID(tr.date)} {tr.notes && `• ${tr.notes}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-[#4C35B3]">
                    {formatIDR(tr.amount)}
                  </span>
                  <button
                    onClick={() => onDeleteTransfer(tr)}
                    className="p-1.5 rounded-xl hover:bg-[#FDECEF] text-[#C94A5A]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Rekening' : 'Tambah Rekening Baru'}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nama Rekening / Dompet
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: GoPay / SeaBank"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Jenis
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
            >
              <option value="bank">Bank</option>
              <option value="ewallet">E-Wallet</option>
              <option value="cash">Tunai</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Saldo Awal (Rp)
            </label>
            <input
              type="number"
              required
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#3D342E] text-white font-bold text-sm"
          >
            Simpan Rekening
          </button>
        </form>
      </Modal>
    </div>
  );
}

function TransferFormModal({
  isOpen,
  accounts,
  accountBalances,
  onClose,
  onSave,
}) {
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayStr());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen && accounts.length >= 2) {
      setFromAccountId(accounts[0].id);
      setToAccountId(accounts[1].id);
      setAmount('');
      setDate(getTodayStr());
      setNotes('');
    }
  }, [isOpen, accounts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0 || fromAccountId === toAccountId) return;
    onSave({ fromAccountId, toAccountId, amount: Number(amount), date, notes });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Transfer Antarekening"
      maxWidth="max-w-sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-[#8C7E72] bg-[#FDFBF7] p-3 rounded-2xl border border-[#F3ECE2]">
          Transfer hanya memindahkan saldo antarrekening dan tidak dihitung
          sebagai pemasukan atau pengeluaran baru.
        </p>
        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Dari Rekening
          </label>
          <select
            value={fromAccountId}
            onChange={(e) => setFromAccountId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({formatIDR(accountBalances[a.id] ?? 0)})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Ke Rekening
          </label>
          <select
            value={toAccountId}
            onChange={(e) => setToAccountId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({formatIDR(accountBalances[a.id] ?? 0)})
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nominal (Rp)
            </label>
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Tanggal
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
            Catatan (Opsional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Misal: Top up OVO"
            className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={fromAccountId === toAccountId}
          className="w-full py-3 rounded-2xl bg-[#C8B6FF] disabled:opacity-50 text-[#3B2696] font-bold text-sm"
        >
          Konfirmasi Transfer
        </button>
      </form>
    </Modal>
  );
}

// ============================================================================
// 13. SAVINGS / TABUNGAN VIEW
// ============================================================================
function SavingsView({
  savingsGoals,
  accounts,
  onSaveGoal,
  onDeleteGoal,
  onSavingsAction,
}) {
  const [goalModal, setGoalModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [actionModal, setActionModal] = useState({
    open: false,
    goal: null,
    type: 'deposit',
  });

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const [actAmount, setActAmount] = useState('');
  const [actAcc, setActAcc] = useState(accounts[0]?.id || '');
  const [actDate, setActDate] = useState(getTodayStr());
  const [actNote, setActNote] = useState('');

  const openNew = () => {
    setEditing(null);
    setName('');
    setTargetAmount('');
    setTargetDate('');
    setGoalModal(true);
  };

  const openEdit = (g) => {
    setEditing(g);
    setName(g.name);
    setTargetAmount(String(g.targetAmount));
    setTargetDate(g.targetDate || '');
    setGoalModal(true);
  };

  const handleSaveGoal = (e) => {
    e.preventDefault();
    if (!name || !targetAmount) return;
    onSaveGoal(
      {
        name,
        targetAmount: Number(targetAmount),
        currentAmount: editing ? editing.currentAmount || 0 : 0,
        targetDate,
        history: editing ? editing.history || [] : [],
      },
      editing?.id
    );
    setGoalModal(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">
            Target Tabungan
          </h2>
          <p className="text-sm text-[#8C7E72]">
            Wujudkan impianmu sedikit demi sedikit bersama Moody!
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#95B891] hover:bg-[#7FA67B] text-white font-bold text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" /> Target Baru
        </button>
      </div>

      {savingsGoals.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-3xl p-10 border border-[#EFE7DC] flex flex-col items-center text-center">
          <MoodyMascot mood="smiling" size={96} />
          <p className="font-bold text-[#6E6259] mt-3">
            Belum ada target tabungan
          </p>
          <p className="text-xs text-[#8C7E72] mt-1">
            Buat target seperti Dana Darurat, Laptop Baru, atau Liburan!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {savingsGoals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(
                    100,
                    Math.round(
                      ((goal.currentAmount || 0) / goal.targetAmount) * 100
                    )
                  )
                : 0;
            const achieved = pct >= 100;
            return (
              <div
                key={goal.id}
                className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${
                  achieved
                    ? 'bg-[#FFFDF5] border-[#F4A261]'
                    : 'bg-[#FFFFFF] border-[#EFE7DC]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#3D342E]">
                        {goal.name}
                      </h3>
                      {goal.targetDate && (
                        <p className="text-xs text-[#8C7E72] mt-0.5">
                          Target: {formatDateID(goal.targetDate)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(goal)}
                        className="p-2 rounded-xl hover:bg-[#EDE7FF] text-[#6E6259]"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteGoal(goal)}
                        className="p-2 rounded-xl hover:bg-[#FDECEF] text-[#C94A5A]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {achieved && (
                    <div className="mb-4 p-3.5 rounded-2xl bg-[#FFF1E6] flex items-center gap-3">
                      <MoodyMascot mood="celebrating" size={56} />
                      <div>
                        <p className="text-xs font-extrabold text-[#B85D19]">
                          YEAY! TARGET TERCAPAI!
                        </p>
                        <p className="text-[11px] text-[#6E6259]">
                          Keren banget! Kamu berhasil mencapai 100% target ini!
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-end justify-between mb-2">
                    <span className="text-xl font-extrabold text-[#3F6B3A]">
                      {formatIDR(goal.currentAmount || 0)}
                    </span>
                    <span className="text-xs font-bold text-[#8C7E72]">
                      dari {formatIDR(goal.targetAmount)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-3.5 rounded-full bg-[#F3ECE2] overflow-hidden mb-5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        achieved ? 'bg-[#F4A261]' : 'bg-[#95B891]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      setActionModal({ open: true, goal, type: 'deposit' });
                      setActAmount('');
                      setActAcc(accounts[0]?.id || '');
                      setActDate(getTodayStr());
                      setActNote('');
                    }}
                    className="py-2.5 rounded-2xl bg-[#E5F0E3] hover:bg-[#D4E6D1] text-[#3F6B3A] text-xs font-bold transition"
                  >
                    + Tambah Tabungan
                  </button>
                  <button
                    onClick={() => {
                      setActionModal({ open: true, goal, type: 'withdraw' });
                      setActAmount('');
                      setActAcc(accounts[0]?.id || '');
                      setActDate(getTodayStr());
                      setActNote('');
                    }}
                    className="py-2.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#EFE7DC] text-[#6E6259] text-xs font-bold transition"
                  >
                    Tarik Tabungan
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Goal Modal */}
      <Modal
        isOpen={goalModal}
        onClose={() => setGoalModal(false)}
        title={editing ? 'Edit Target Tabungan' : 'Target Tabungan Baru'}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nama Tujuan
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Dana Darurat"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Target Nominal (Rp)
            </label>
            <input
              type="number"
              required
              min="1"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Target Tanggal (Opsional)
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#95B891] text-white font-bold text-sm"
          >
            Simpan Target
          </button>
        </form>
      </Modal>

      {/* Deposit / Withdraw Modal */}
      <Modal
        isOpen={actionModal.open}
        onClose={() =>
          setActionModal({ open: false, goal: null, type: 'deposit' })
        }
        title={
          actionModal.type === 'deposit' ? 'Tambah Tabungan' : 'Tarik Tabungan'
        }
        maxWidth="max-w-sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!actAmount || Number(actAmount) <= 0) return;
            onSavingsAction(
              actionModal.goal,
              actionModal.type,
              actAmount,
              actAcc,
              actDate,
              actNote
            );
            setActionModal({ open: false, goal: null, type: 'deposit' });
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nominal (Rp)
            </label>
            <input
              type="number"
              required
              min="1"
              value={actAmount}
              onChange={(e) => setActAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              {actionModal.type === 'deposit'
                ? 'Ambil dari Rekening'
                : 'Masukkan ke Rekening'}
            </label>
            <select
              value={actAcc}
              onChange={(e) => setActAcc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Tanggal
            </label>
            <input
              type="date"
              required
              value={actDate}
              onChange={(e) => setActDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#95B891] text-white font-bold text-sm"
          >
            Konfirmasi
          </button>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================================
// 14. REPORT & ANALYTICS VIEW (REAL DATA CHARTS)
// ============================================================================
function ReportsView({ incomes, expenses, collegeExpenses, metrics }) {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthStr());

  const hasData =
    incomes.length > 0 || expenses.length > 0 || collegeExpenses.length > 0;

  const monthExpenses = useMemo(
    () => expenses.filter((e) => (e.date || '').startsWith(selectedMonth)),
    [expenses, selectedMonth]
  );

  const monthIncome = useMemo(
    () =>
      incomes
        .filter(
          (i) =>
            i.status === 'received' && (i.date || '').startsWith(selectedMonth)
        )
        .reduce((s, i) => s + (Number(i.amount) || 0), 0),
    [incomes, selectedMonth]
  );

  const totalMonthExpense = useMemo(
    () => monthExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0),
    [monthExpenses]
  );

  // Category breakdown for PieChart
  const categoryData = useMemo(() => {
    const map = {};
    monthExpenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + (Number(e.amount) || 0);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [monthExpenses]);

  const topCategory = categoryData[0] || null;
  const daysElapsed =
    selectedMonth === getCurrentMonthStr()
      ? Math.max(1, new Date().getDate())
      : 30;
  const avgDaily = Math.round(totalMonthExpense / daysElapsed);

  // Monthly comparison (last 6 months)
  const monthlyComparison = useMemo(() => {
    const result = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        '0'
      )}`;
      const label = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(
        d
      );
      const inc = incomes
        .filter((x) => x.status === 'received' && (x.date || '').startsWith(ym))
        .reduce((s, x) => s + (Number(x.amount) || 0), 0);
      const exp = expenses
        .filter((x) => (x.date || '').startsWith(ym))
        .reduce((s, x) => s + (Number(x.amount) || 0), 0);
      result.push({ name: label, Pemasukan: inc, Pengeluaran: exp });
    }
    return result;
  }, [incomes, expenses]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#3D342E]">
            Laporan & Analitik
          </h2>
          <p className="text-sm text-[#8C7E72]">
            Semua grafik dihitung langsung dari data transaksimu yang
            sebenarnya.
          </p>
        </div>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="px-4 py-2.5 rounded-2xl border border-[#EFE7DC] bg-[#FFFFFF] text-sm font-bold"
        />
      </div>

      {!hasData ? (
        <div className="bg-[#FFFFFF] rounded-3xl p-12 border border-[#EFE7DC] flex flex-col items-center text-center">
          <MoodyMascot mood="sleeping" size={110} />
          <h3 className="text-lg font-extrabold text-[#3D342E] mt-4">
            Belum Ada Data untuk Dianalisis
          </h3>
          <p className="text-sm text-[#8C7E72] mt-1 max-w-md">
            Mulai catat pemasukan dan pengeluaranmu dulu ya! Grafik dan insight
            keuanganmu akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <>
          {/* Live Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC]">
              <p className="text-xs font-bold text-[#8C7E72] uppercase">
                Rata-rata Pengeluaran Harian
              </p>
              <p className="text-2xl font-extrabold text-[#3D342E] mt-1">
                {formatIDR(avgDaily)}
              </p>
            </div>
            <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC]">
              <p className="text-xs font-bold text-[#8C7E72] uppercase">
                Kategori Paling Boros
              </p>
              <p className="text-xl font-extrabold text-[#C94A5A] mt-1">
                {topCategory
                  ? `${topCategory.name} (${formatIDR(topCategory.value)})`
                  : '-'}
              </p>
            </div>
            <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EFE7DC]">
              <p className="text-xs font-bold text-[#8C7E72] uppercase">
                Sisa Saldo Saat Ini
              </p>
              <p className="text-2xl font-extrabold text-[#3F6B3A] mt-1">
                {formatIDR(metrics.totalSaldo)}
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart: Pemasukan vs Pengeluaran Antarbulan */}
            <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs">
              <h3 className="font-extrabold text-[#3D342E] mb-4">
                Perbandingan Pemasukan & Pengeluaran (6 Bulan)
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3ECE2" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#6E6259' }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#8C7E72' }}
                      tickFormatter={(v) => `${v / 1000}k`}
                    />
                    <Tooltip formatter={(val) => formatIDR(val)} />
                    <Legend />
                    <Bar
                      dataKey="Pemasukan"
                      fill="#95B891"
                      radius={[8, 8, 0, 0]}
                    />
                    <Bar
                      dataKey="Pengeluaran"
                      fill="#F4B8C1"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie Chart: Pengeluaran per Kategori */}
            <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs">
              <h3 className="font-extrabold text-[#3D342E] mb-4">
                Pengeluaran Berdasarkan Kategori
              </h3>
              {categoryData.length === 0 ? (
                <div className="h-72 flex items-center justify-center text-sm text-[#8C7E72]">
                  Tidak ada pengeluaran di bulan ini.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                      >
                        {categoryData.map((_, idx) => (
                          <Cell
                            key={idx}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => formatIDR(val)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================================
// 15. SETTINGS, BACKUP & EXPORT VIEW
// ============================================================================
function SettingsExportView({
  profile,
  accounts,
  incomes,
  expenses,
  talanganList,
  collegeExpenses,
  transfers,
  savingsGoals,
  onUpdateProfile,
  onImportJSON,
  onResetAll,
}) {
  const [displayName, setDisplayName] = useState(profile.displayName || 'Nia');
  const [weeklyBudget, setWeeklyBudget] = useState(
    String(profile.weeklyBudget || 180000)
  );
  const fileRef = useRef(null);

  const exportCSV = () => {
    const rows = [
      [
        'Tipe',
        'Tanggal',
        'Kategori / Sumber',
        'Nominal (IDR)',
        'Status',
        'Keterangan',
      ],
      ...incomes.map((i) => [
        'Pemasukan',
        i.date,
        i.source,
        i.amount,
        i.status,
        i.notes || '',
      ]),
      ...expenses.map((e) => [
        'Pengeluaran',
        e.date,
        e.category,
        -e.amount,
        e.fundingSource,
        e.notes || '',
      ]),
      ...collegeExpenses.map((c) => [
        'Biaya Kuliah',
        c.date,
        `${c.academicCategory} - ${c.name}`,
        -c.userPaid,
        c.status,
        `Total: ${c.totalAmount}, Ortu: ${c.parentPaid}`,
      ]),
      ...talanganList.map((t) => [
        'Talangan',
        t.date,
        t.type,
        t.shortfallAmount,
        t.status,
        t.notes || '',
      ]),
    ];
    const csvContent =
      '\uFEFF' +
      rows
        .map((r) =>
          r
            .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
            .join(',')
        )
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MyMoneyMood_Export_${getTodayStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      accounts,
      incomes,
      expenses,
      talangan: talanganList,
      collegeExpenses,
      transfers,
      savingsGoals,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MyMoneyMood_Backup_${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        onImportJSON(parsed);
      } catch {
        // handled in parent
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl">
      <div>
        <h2 className="text-2xl font-extrabold text-[#3D342E]">
          Pengaturan & Backup Data
        </h2>
        <p className="text-sm text-[#8C7E72]">
          Atur profil personalmu, ekspor ke Excel/CSV, atau backup data.
        </p>
      </div>

      {/* Profile Settings */}
      <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs space-y-4">
        <h3 className="font-extrabold text-[#3D342E]">Profil & Preferensi</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Nama Panggilan
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6E6259] mb-1.5">
              Batas Budget Mingguan (Rp)
            </label>
            <input
              type="number"
              value={weeklyBudget}
              onChange={(e) => setWeeklyBudget(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E6DDD3] bg-[#FDFBF7] text-sm font-bold"
            />
          </div>
        </div>
        <button
          onClick={() =>
            onUpdateProfile({
              displayName,
              weeklyBudget: Number(weeklyBudget) || 180000,
            })
          }
          className="px-5 py-2.5 rounded-2xl bg-[#C8B6FF] text-[#3B2696] font-bold text-sm hover:bg-[#B8A2FF] transition"
        >
          Simpan Pengaturan
        </button>
      </div>

      {/* Export & Backup */}
      <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#EFE7DC] shadow-xs space-y-4">
        <h3 className="font-extrabold text-[#3D342E]">Export & Backup</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E5F0E3] text-[#3F6B3A] font-bold text-sm hover:bg-[#D4E6D1]"
          >
            <Download className="w-4 h-4" /> Export Excel (CSV)
          </button>
          <button
            onClick={exportJSON}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#EDE7FF] text-[#4C35B3] font-bold text-sm hover:bg-[#DFD5FF]"
          >
            <Download className="w-4 h-4" /> Backup JSON
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFF1E6] text-[#B85D19] font-bold text-sm hover:bg-[#F5DFC9]"
          >
            <Upload className="w-4 h-4" /> Restore JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-[#FDECEF]/60 rounded-3xl p-6 border border-[#F5CBD2] space-y-3">
        <div className="flex items-center gap-2 text-[#A8384A]">
          <ShieldAlert className="w-5 h-5" />
          <h3 className="font-extrabold">Reset Data</h3>
        </div>
        <p className="text-xs text-[#6E6259]">
          Menghapus semua transaksi dan mengembalikan rekening ke kondisi awal
          (BNI Rp577.000, blu BCA Rp0, OVO Rp0, Tunai Rp0).
        </p>
        <button
          onClick={onResetAll}
          className="px-4 py-2.5 rounded-2xl bg-[#E07A5F] hover:bg-[#D1664B] text-white font-bold text-xs transition"
        >
          Reset Semua Data
        </button>
      </div>
    </div>
  );
}