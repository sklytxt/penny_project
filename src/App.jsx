import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import Auth from "./Auth";
import PennyLogo from "./PennyLogo";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Home,
  CalendarDays,
  ChevronDown,
  PieChart,
  Settings,
  X,
  Pencil,
  LogOut,
  Download,
  ReceiptText,
  RotateCcw,
  Trash2,
  ShoppingBag,
  CreditCard,
  CircleDollarSign,
  Banknote,
  Coins,
  HandCoins,
  PiggyBank,
  Landmark,
  ShoppingCart,
  Utensils,
  CarFront,
  House,
  HeartPulse,
  BookOpen,
  Clapperboard,
  Bus,
  GraduationCap,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];
const DEFAULT_PAGE_SIZE = 5;
const DEFAULT_CATEGORIES = [
  "Food",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Bills",
  "Education",
  "Health",
  "Other",
];
const DEFAULT_CATEGORY_COLORS = {
  Food: { background: "#F4E6E2", text: "#A95645" },
  Transportation: { background: "#F3EBDD", text: "#8B7043" },
  Shopping: { background: "#EDE8F1", text: "#766184" },
  Entertainment: { background: "#F2E6EC", text: "#9B6179" },
  Bills: { background: "#F2E8E1", text: "#9A694B" },
  Education: { background: "#E5EBF1", text: "#536F8B" },
  Health: { background: "#E5EEE8", text: "#4D785E" },
  Other: { background: "#E9ECE8", text: "#53635A" },
  Income: { background: "#E2EEE6", text: "#2F7D57" },
};
const PREVIOUS_DEFAULT_CATEGORY_COLORS = {
  Food: { background: "#FEE2E2", text: "#DC2626" },
  Transportation: { background: "#FEF3C7", text: "#D97706" },
  Shopping: { background: "#F3E8FF", text: "#9333EA" },
  Entertainment: { background: "#FCE7F3", text: "#DB2777" },
  Bills: { background: "#FFEDD5", text: "#EA580C" },
  Education: { background: "#DBEAFE", text: "#2563EB" },
  Health: { background: "#D1FAE5", text: "#059669" },
  Other: { background: "#F3F4F6", text: "#4B5563" },
  Income: { background: "#D1FAE5", text: "#059669" },
};
const CATEGORY_SYMBOL_OPTIONS = [
  { value: "TrendingUp", label: "Trending up", Icon: TrendingUp },
  { value: "Wallet", label: "Wallet", Icon: Wallet },
  { value: "CircleDollarSign", label: "Money", Icon: CircleDollarSign },
  { value: "Banknote", label: "Banknote", Icon: Banknote },
  { value: "Coins", label: "Coins", Icon: Coins },
  { value: "HandCoins", label: "Hand with coins", Icon: HandCoins },
  { value: "PiggyBank", label: "Piggy bank", Icon: PiggyBank },
  { value: "Landmark", label: "Bank", Icon: Landmark },
  { value: "ShoppingBag", label: "Shopping bag", Icon: ShoppingBag },
  { value: "ReceiptText", label: "Receipt", Icon: ReceiptText },
  { value: "CreditCard", label: "Credit card", Icon: CreditCard },
  { value: "ShoppingCart", label: "Shopping cart", Icon: ShoppingCart },
  { value: "Utensils", label: "Food", Icon: Utensils },
  { value: "CarFront", label: "Car", Icon: CarFront },
  { value: "House", label: "Home", Icon: House },
  { value: "HeartPulse", label: "Health", Icon: HeartPulse },
  { value: "BookOpen", label: "Book", Icon: BookOpen },
  { value: "Clapperboard", label: "Entertainment", Icon: Clapperboard },
  { value: "Bus", label: "Bus", Icon: Bus },
  { value: "GraduationCap", label: "Education", Icon: GraduationCap },
];
const DEFAULT_CATEGORY_SYMBOLS = {
  Income: "TrendingUp",
  Food: "Utensils",
  Transportation: "CarFront",
  Shopping: "ShoppingBag",
  Entertainment: "Clapperboard",
  Bills: "ReceiptText",
  Education: "GraduationCap",
  Health: "HeartPulse",
  Other: "Wallet",
};

const loadCategories = () => {
  try {
    const stored = localStorage.getItem("penny-categories");
    if (stored === null) return [...DEFAULT_CATEGORIES];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [...DEFAULT_CATEGORIES];
    const categories = [
      ...new Set(
        parsed
          .filter((category) => typeof category === "string")
          .map((category) => category.trim())
          .filter(Boolean),
      ),
    ];
    return categories.length ? categories : ["Other"];
  } catch (error) {
    console.error("Failed to load saved categories; using defaults.", error);
    return [...DEFAULT_CATEGORIES];
  }
};

const loadCategoryColors = () => {
  try {
    const stored = localStorage.getItem("penny-category-colors");
    const parsed = stored ? JSON.parse(stored) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...DEFAULT_CATEGORY_COLORS };
    }

    const savedColors = { ...parsed };
    for (const [name, previousColors] of Object.entries(
      PREVIOUS_DEFAULT_CATEGORY_COLORS,
    )) {
      const saved = savedColors[name];
      if (
        saved?.background === previousColors.background &&
        saved?.text === previousColors.text
      ) {
        savedColors[name] = DEFAULT_CATEGORY_COLORS[name];
      }
    }
    return { ...DEFAULT_CATEGORY_COLORS, ...savedColors };
  } catch (error) {
    console.error(
      "Failed to load saved category colors; using defaults.",
      error,
    );
    return { ...DEFAULT_CATEGORY_COLORS };
  }
};

const loadCategorySymbols = () => {
  try {
    const stored = localStorage.getItem("penny-category-symbols");
    const parsed = stored ? JSON.parse(stored) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...DEFAULT_CATEGORY_SYMBOLS };
    }
    const validSymbols = Object.fromEntries(
      Object.entries(parsed).filter(([, value]) =>
        CATEGORY_SYMBOL_OPTIONS.some((option) => option.value === value),
      ),
    );
    return { ...DEFAULT_CATEGORY_SYMBOLS, ...validSymbols };
  } catch (error) {
    console.error("Failed to load category symbols; using defaults.", error);
    return { ...DEFAULT_CATEGORY_SYMBOLS };
  }
};

const TABS = [
  ["home", "Home", Home],
  ["all-transactions", "History", ReceiptText],
  ["calendar", "Calendar", CalendarDays],
  ["analytics", "Stats", PieChart],
  ["settings", "Settings", Settings],
];

// Local date as YYYY-MM-DD (toISOString uses UTC, which is yesterday in PH before 8 AM)
const today = () => new Date().toLocaleDateString("en-CA");
const currentTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
};
const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const loadDarkMode = () => {
  try {
    return localStorage.getItem("penny-theme") === "dark";
  } catch (error) {
    console.error("Failed to load the saved theme; using light mode.", error);
    return false;
  }
};

const loadTimeFormat = () => {
  try {
    return localStorage.getItem("penny-time-format") === "12h"
      ? "12h"
      : "24h";
  } catch (error) {
    console.error(
      "Failed to load the saved time format; using 24-hour time.",
      error,
    );
    return "24h";
  }
};

const formatTime = (time, format) => {
  if (!time) return "";
  const [hour, minute] = time.slice(0, 5).split(":").map(Number);
  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour > 23 ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute > 59
  ) {
    return time;
  }
  if (format === "24h") {
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${
    hour >= 12 ? "PM" : "AM"
  }`;
};

const peso = (n) =>
  `${n < 0 ? "-" : ""}₱${Math.abs(n).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// Database row -> app object (expenses are negative)
const fromRow = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  amount: row.type === "income" ? Number(row.amount) : -Number(row.amount),
  wallet_id: row.wallet_id,
  transaction_date: row.transaction_date,
  transaction_time: row.transaction_time?.slice(0, 5) ?? "",
});

const fromTransferRow = (row) => ({
  id: `transfer-${row.id}`,
  transfer_id: row.id,
  isTransfer: true,
  name: row.name || "Transfer",
  category: "Transfer",
  amount: 0,
  transferAmount: Number(row.amount),
  from_wallet_id: row.from_wallet_id,
  to_wallet_id: row.to_wallet_id,
  transaction_date: row.transaction_date,
  transaction_time: row.transaction_time?.slice(0, 5) ?? "",
});

const newestFirst = (a, b) =>
  b.transaction_date.localeCompare(a.transaction_date) ||
  (b.transaction_time ?? "").localeCompare(a.transaction_time ?? "");

const emptyForm = () => ({
  type: "expense",
  name: "",
  category: "Food",
  amount: "",
  date: today(),
  time: currentTime(),
  wallet_id: "",
  from_wallet_id: "",
  to_wallet_id: "",
});
const emptyWalletForm = () => ({
  name: "",
  icon: "Wallet",
  color: "#193B2D",
  starting_balance: "0",
});

function App() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [selectedWalletId, setSelectedWalletId] = useState("all");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [page, setPage] = useState("home");
  const [calendarMonth, setCalendarMonth] = useState(() => today().slice(0, 7));
  const [currentPage, setCurrentPage] = useState(1);
  const [allTransactionsPage, setAllTransactionsPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_PAGE_SIZE);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [allTransactionsPeriod, setAllTransactionsPeriod] = useState("all");
  const [allTransactionsWeeks, setAllTransactionsWeeks] = useState("4");
  const [allTransactionsStartDate, setAllTransactionsStartDate] = useState("");
  const [allTransactionsEndDate, setAllTransactionsEndDate] = useState("");
  const [analyticsStartDate, setAnalyticsStartDate] = useState("");
  const [analyticsEndDate, setAnalyticsEndDate] = useState("");
  const [analyticsMonth, setAnalyticsMonth] = useState(() =>
    today().slice(0, 7),
  );
  const [analyticsCategoryFilter, setAnalyticsCategoryFilter] = useState("all");
  const [homeStartDate, setHomeStartDate] = useState(today);
  const [homeEndDate, setHomeEndDate] = useState(today);
  const [calendarSelectedDate, setCalendarSelectedDate] = useState(null);
  const [categoryFilters, setCategoryFilters] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [categories, setCategories] = useState(loadCategories);
  const [categoryColors, setCategoryColors] = useState(loadCategoryColors);
  const [categorySymbols, setCategorySymbols] = useState(loadCategorySymbols);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState("#2F7D57");
  const [categorySettingsError, setCategorySettingsError] = useState("");
  const [darkMode, setDarkMode] = useState(loadDarkMode);
  const [timeFormat, setTimeFormat] = useState(loadTimeFormat);

  const [form, setForm] = useState(null); // null = form closed
  const [editingId, setEditingId] = useState(null);
  const [editingTransferId, setEditingTransferId] = useState(null);
  const [walletForm, setWalletForm] = useState(emptyWalletForm);
  const [editingWalletId, setEditingWalletId] = useState(null);
  const [walletSettingsError, setWalletSettingsError] = useState("");
  const [savingWallet, setSavingWallet] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clearingTransactions, setClearingTransactions] = useState(false);

  const userId = session?.user.id;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingAuth(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem("penny-theme", darkMode ? "dark" : "light");
    } catch (error) {
      console.error("Failed to save the theme preference.", error);
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem("penny-time-format", timeFormat);
    } catch (error) {
      console.error("Failed to save the time format preference.", error);
    }
  }, [timeFormat]);

  useEffect(() => {
    try {
      localStorage.setItem("penny-categories", JSON.stringify(categories));
    } catch (error) {
      console.error("Failed to save categories.", error);
      setCategorySettingsError("Could not save categories on this device.");
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "penny-category-colors",
        JSON.stringify(categoryColors),
      );
    } catch (error) {
      console.error("Failed to save category colors.", error);
      setCategorySettingsError(
        "Could not save category colors on this device.",
      );
    }
  }, [categoryColors]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "penny-category-symbols",
        JSON.stringify(categorySymbols),
      );
    } catch (error) {
      console.error("Failed to save category symbols.", error);
      setCategorySettingsError(
        "Could not save category symbols on this device.",
      );
    }
  }, [categorySymbols]);

  // Refetch only when the user changes, not on every token refresh
  useEffect(() => {
    let cancelled = false;
    setTransactions([]);
    setWallets([]);
    setTransfers([]);
    setSelectedWalletId("all");
    setErrorMessage("");
    setPage("home");
    setForm(null);
    setAnalyticsStartDate("");
    setAnalyticsEndDate("");
    setAnalyticsMonth(today().slice(0, 7));
    setAnalyticsCategoryFilter("all");
    setHomeStartDate(today());
    setHomeEndDate(today());
    setCalendarSelectedDate(null);
    setAllTransactionsPage(1);
    setSearchTerm("");
    setFilter("all");
    setAllTransactionsPeriod("all");
    setAllTransactionsWeeks("4");
    setAllTransactionsStartDate("");
    setAllTransactionsEndDate("");
    setCategoryFilters([]);
    setFiltersOpen(false);
    if (!userId) return;

    setLoading(true);
    const loadData = async () => {
      const [walletResult, transactionResult, transferResult] =
        await Promise.all([
          supabase.from("wallets").select("*").order("created_at"),
          supabase
            .from("transactions")
            .select("*")
            .order("transaction_date", { ascending: false })
            .order("transaction_time", { ascending: false, nullsFirst: false })
            .order("created_at", { ascending: false }),
          supabase
            .from("wallet_transfers")
            .select("*")
            .order("transaction_date", { ascending: false })
            .order("transaction_time", { ascending: false, nullsFirst: false })
            .order("created_at", { ascending: false }),
        ]);
      if (cancelled) return;
      const loadError =
        walletResult.error || transactionResult.error || transferResult.error;
      if (loadError) {
        setErrorMessage(
          `Could not load wallets or transactions. Check that the wallet SQL has been run. ${loadError.message}`,
        );
        setLoading(false);
        return;
      }

      let loadedWallets = walletResult.data;
      if (loadedWallets.length === 0) {
        const { data, error } = await supabase
          .from("wallets")
          .insert({
            user_id: userId,
            name: "Main Money",
            icon: "Wallet",
            color: "#193B2D",
            starting_balance: 0,
          })
          .select()
          .single();
        if (cancelled) return;
        if (error) {
          setErrorMessage(error.message);
          setLoading(false);
          return;
        }
        loadedWallets = [data];
      }

      setWallets(loadedWallets);
      setTransactions(transactionResult.data.map(fromRow));
      setTransfers(transferResult.data.map(fromTransferRow));
      setLoading(false);
    };
    loadData();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const walletBalance = (walletId) => {
    const wallet = wallets.find((item) => item.id === walletId);
    if (!wallet) return 0;
    const transactionTotal = transactions.reduce(
      (total, transaction) =>
        transaction.wallet_id === walletId ? total + transaction.amount : total,
      0,
    );
    const transferTotal = transfers.reduce(
      (total, transfer) =>
        total +
        (transfer.to_wallet_id === walletId ? transfer.transferAmount : 0) -
        (transfer.from_wallet_id === walletId ? transfer.transferAmount : 0),
      0,
    );
    return (
      Number(wallet.starting_balance) + transactionTotal + transferTotal
    );
  };
  const previewWalletBalance = (walletId) => {
    let balanceBeforeChange = walletBalance(walletId);
    const editedTransaction = transactions.find(
      (transaction) => transaction.id === editingId,
    );
    if (editedTransaction?.wallet_id === walletId) {
      balanceBeforeChange -= editedTransaction.amount;
    }
    const editedTransfer = transfers.find(
      (transfer) => transfer.transfer_id === editingTransferId,
    );
    if (editedTransfer?.from_wallet_id === walletId) {
      balanceBeforeChange += editedTransfer.transferAmount;
    }
    if (editedTransfer?.to_wallet_id === walletId) {
      balanceBeforeChange -= editedTransfer.transferAmount;
    }

    const amount = Number(form?.amount);
    if (!form || !Number.isFinite(amount) || amount <= 0) {
      return balanceBeforeChange;
    }
    if (form.type === "transfer") {
      if (form.from_wallet_id === walletId) balanceBeforeChange -= amount;
      if (form.to_wallet_id === walletId) balanceBeforeChange += amount;
    } else if (form.wallet_id === walletId) {
      balanceBeforeChange += form.type === "income" ? amount : -amount;
    }
    return balanceBeforeChange;
  };
  const selectedTransactions =
    selectedWalletId === "all"
      ? transactions
      : transactions.filter(
          (transaction) => transaction.wallet_id === selectedWalletId,
        );
  const selectedTransfers =
    selectedWalletId === "all"
      ? transfers
      : transfers.filter(
          (transfer) =>
            transfer.from_wallet_id === selectedWalletId ||
            transfer.to_wallet_id === selectedWalletId,
        );
  const visibleEntries = [...selectedTransactions, ...selectedTransfers].sort(
    newestFirst,
  );
  const income = selectedTransactions.reduce(
    (s, t) => (t.amount > 0 ? s + t.amount : s),
    0,
  );
  const expenses = selectedTransactions.reduce(
    (s, t) => (t.amount < 0 ? s - t.amount : s),
    0,
  );
  const balance =
    selectedWalletId === "all"
      ? wallets.reduce((total, wallet) => total + walletBalance(wallet.id), 0)
      : walletBalance(selectedWalletId);
  const currentMonth = today().slice(0, 7);
  const monthlyTransactions = selectedTransactions.filter((t) =>
    t.transaction_date.startsWith(currentMonth),
  );
  const monthlyIncome = monthlyTransactions.reduce(
    (total, t) => (t.amount > 0 ? total + t.amount : total),
    0,
  );
  const monthlyExpenses = monthlyTransactions.reduce(
    (total, t) => (t.amount < 0 ? total - t.amount : total),
    0,
  );
  const monthlyLeft = monthlyIncome - monthlyExpenses;
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const weekStartDate = weekStart.toLocaleDateString("en-CA");
  const weekEndDate = weekEnd.toLocaleDateString("en-CA");
  const allTransactionsWeeksCount = Math.min(
    520,
    Math.max(1, Math.floor(Number(allTransactionsWeeks) || 1)),
  );
  const allTransactionsPeriodStart =
    allTransactionsPeriod === "this-week"
      ? weekStartDate
      : allTransactionsPeriod === "past-weeks"
        ? (() => {
            const start = new Date(`${today()}T00:00:00`);
            start.setDate(start.getDate() - allTransactionsWeeksCount * 7 + 1);
            return dateKey(start);
          })()
        : "";
  const allTransactionsPeriodEnd =
    allTransactionsPeriod === "all" ? "" : today();
  const weekExpenses = selectedTransactions
    .filter(
      (t) =>
        t.amount < 0 &&
        t.transaction_date >= weekStartDate &&
        t.transaction_date <= weekEndDate,
    )
    .reduce((total, t) => total - t.amount, 0);
  const weekRangeLabel = `${weekStart.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  })} - ${weekEnd.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  })}, ${weekEnd.getFullYear()}`;
  const monthLabel = new Date(`${currentMonth}-01T00:00:00`).toLocaleDateString(
    "en-PH",
    { month: "long", year: "numeric" },
  );

  const analyticsTransactions = selectedTransactions.filter((transaction) => {
    if (
      analyticsMonth &&
      !transaction.transaction_date.startsWith(analyticsMonth)
    ) {
      return false;
    }
    if (
      analyticsStartDate &&
      transaction.transaction_date < analyticsStartDate
    ) {
      return false;
    }
    if (analyticsEndDate && transaction.transaction_date > analyticsEndDate) {
      return false;
    }
    if (
      analyticsCategoryFilter !== "all" &&
      transaction.category !== analyticsCategoryFilter
    ) {
      return false;
    }
    return true;
  });

  const analyticsIncome = analyticsTransactions.reduce(
    (total, transaction) =>
      transaction.amount > 0 ? total + transaction.amount : total,
    0,
  );
  const analyticsExpenses = analyticsTransactions.reduce(
    (total, transaction) =>
      transaction.amount < 0 ? total - transaction.amount : total,
    0,
  );
  const analyticsBalance = analyticsIncome - analyticsExpenses;

  const analyticsCategoryTotals = {};
  analyticsTransactions
    .filter((transaction) => transaction.amount < 0)
    .forEach((transaction) => {
      analyticsCategoryTotals[transaction.category] =
        (analyticsCategoryTotals[transaction.category] || 0) -
        transaction.amount;
    });
  const analyticsCategoryData = Object.entries(analyticsCategoryTotals)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const analyticsExpenseTransactions = analyticsTransactions.filter(
    (transaction) => transaction.amount < 0,
  );
  const firstWalletTransactionDate = selectedTransactions.reduce(
    (firstDate, transaction) =>
      transaction.transaction_date < firstDate
        ? transaction.transaction_date
        : firstDate,
    today(),
  );
  const analyticsPeriodStart = analyticsMonth
    ? `${analyticsMonth}-01`
    : analyticsStartDate || firstWalletTransactionDate;
  const analyticsPeriodEnd = analyticsMonth
    ? analyticsMonth > currentMonth
      ? `${analyticsMonth}-01`
      : analyticsMonth === currentMonth
        ? today()
        : `${analyticsMonth}-${String(
            new Date(
              Number(analyticsMonth.slice(0, 4)),
              Number(analyticsMonth.slice(5, 7)),
              0,
            ).getDate(),
          ).padStart(2, "0")}`
    : analyticsEndDate && analyticsEndDate < today()
      ? analyticsEndDate
      : today();
  const analyticsPeriodDays =
    analyticsMonth > currentMonth
      ? 0
      : (() => {
          const [startYear, startMonth, startDay] = analyticsPeriodStart
            .split("-")
            .map(Number);
          const [endYear, endMonth, endDay] = analyticsPeriodEnd
            .split("-")
            .map(Number);
          return Math.max(
            0,
            (Date.UTC(endYear, endMonth - 1, endDay) -
              Date.UTC(startYear, startMonth - 1, startDay)) /
              86400000 +
              1,
          );
        })();
  const analyticsSpendingDays = new Set(
    analyticsTransactions
      .filter((transaction) => transaction.amount < 0)
      .map((transaction) => transaction.transaction_date),
  ).size;
  const analyticsNoSpendingDays = Math.max(
    0,
    analyticsPeriodDays - analyticsSpendingDays,
  );
  const analyticsAveragePerDay =
    analyticsPeriodDays === 0 ? 0 : analyticsExpenses / analyticsPeriodDays;
  const analyticsKeptPerHundred =
    analyticsIncome === 0
      ? null
      : Math.round((analyticsBalance / analyticsIncome) * 100);
  const analyticsSavingsMessage =
    analyticsKeptPerHundred === null
      ? "No income to calculate savings yet."
      : analyticsKeptPerHundred >= 0
        ? `You kept ₱${analyticsKeptPerHundred.toLocaleString("en-PH")} of every ₱100`
        : `You spent ₱${Math.abs(analyticsKeptPerHundred).toLocaleString("en-PH")} more than you earned for every ₱100`;
  const analyticsTopCategory = analyticsCategoryData[0] ?? null;
  const analyticsLargestExpenseTransaction =
    analyticsExpenseTransactions.reduce(
      (largest, transaction) =>
        !largest || -transaction.amount > -largest.amount
          ? transaction
          : largest,
      null,
    );
  const analyticsMonthLabel = new Date(
    `${analyticsMonth}-01T00:00:00`,
  ).toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });

  const analyticsSixMonthKeys = Array.from({ length: 6 }, (_, index) => {
    const [year, month] = currentMonth.split("-").map(Number);
    const date = new Date(year, month - 1 - 5 + index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  });
  const analyticsMonthlyTotals = Object.fromEntries(
    analyticsSixMonthKeys.map((month) => [
      month,
      { month, income: 0, expenses: 0 },
    ]),
  );
  selectedTransactions.forEach((transaction) => {
    const month = transaction.transaction_date.slice(0, 7);
    const totals = analyticsMonthlyTotals[month];
    if (totals) {
      if (transaction.amount > 0) totals.income += transaction.amount;
      else totals.expenses += -transaction.amount;
    }
  });
  const analyticsMonthlyData = analyticsSixMonthKeys.map(
    (month) => analyticsMonthlyTotals[month],
  );

  const [calendarYear, calendarMonthNumber] = calendarMonth
    .split("-")
    .map(Number);
  const calendarMonthIndex = calendarMonthNumber - 1;
  const calendarMonthStart = new Date(calendarYear, calendarMonthIndex, 1);
  const calendarDaysInMonth = new Date(
    calendarYear,
    calendarMonthNumber,
    0,
  ).getDate();
  const calendarOffset = (calendarMonthStart.getDay() + 6) % 7;
  const calendarCellCount =
    Math.ceil((calendarOffset + calendarDaysInMonth) / 7) * 7;
  const calendarDays = Array.from({ length: calendarCellCount }, (_, index) => {
    const day = index - calendarOffset + 1;
    return day > 0 && day <= calendarDaysInMonth ? day : null;
  });
  const calendarTransactionsByDate = selectedTransactions.reduce(
    (byDate, transaction) => {
      const key = transaction.transaction_date;
      if (!byDate[key]) byDate[key] = { income: 0, expenses: 0 };
      if (transaction.amount > 0) byDate[key].income += transaction.amount;
      else byDate[key].expenses += -transaction.amount;
      return byDate;
    },
    {},
  );

  const dailyDate = homeStartDate || today();
  const dailyTransactions = visibleEntries.filter(
    (transaction) => transaction.transaction_date === dailyDate,
  );
  const dailyTotal = dailyTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );
  const allTransactionsFiltered = visibleEntries.filter(
    (transaction) =>
      transaction.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filter === "all" ||
        (filter === "income"
          ? !transaction.isTransfer && transaction.amount > 0
          : !transaction.isTransfer && transaction.amount < 0)) &&
      (!allTransactionsStartDate ||
        transaction.transaction_date >= allTransactionsStartDate) &&
      (!allTransactionsEndDate ||
        transaction.transaction_date <= allTransactionsEndDate) &&
      (!allTransactionsPeriodStart ||
        transaction.transaction_date >= allTransactionsPeriodStart) &&
      (!allTransactionsPeriodEnd ||
        transaction.transaction_date <= allTransactionsPeriodEnd) &&
      (categoryFilters.length === 0 ||
        categoryFilters.includes(transaction.category)),
  );
  const allTransactionsFilteredTotal = allTransactionsFiltered.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );
  const allTransactionsFilteredExpenses = allTransactionsFiltered.reduce(
    (total, transaction) =>
      transaction.amount < 0 ? total - transaction.amount : total,
    0,
  );
  const allTransactionsSpentLabel =
    allTransactionsStartDate || allTransactionsEndDate
      ? "Spent in filtered results"
      : allTransactionsPeriod === "this-week"
        ? "Spent this week"
        : allTransactionsPeriod === "past-weeks"
          ? `Spent in the past ${allTransactionsWeeksCount} ${
              allTransactionsWeeksCount === 1 ? "week" : "weeks"
            }`
          : "Spent in filtered results";
  const hasAllTransactionsFilters = Boolean(
    searchTerm ||
      filter !== "all" ||
      selectedWalletId !== "all" ||
      allTransactionsPeriod !== "all" ||
      categoryFilters.length > 0 ||
      allTransactionsStartDate ||
      allTransactionsEndDate,
  );
  const calendarSelectedDateLabel = calendarSelectedDate
    ? new Date(`${calendarSelectedDate}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";
  const isCalendarSelectedDate = Boolean(
    calendarSelectedDate &&
    calendarSelectedDate === homeStartDate &&
    calendarSelectedDate === homeEndDate,
  );
  const dailyTotalPages = Math.max(
    1,
    Math.ceil(dailyTransactions.length / itemsPerPage),
  );
  const dailySafePage = Math.min(currentPage, dailyTotalPages);
  const dailyPageItems = dailyTransactions.slice(
    (dailySafePage - 1) * itemsPerPage,
    dailySafePage * itemsPerPage,
  );
  const allTransactionsTotalPages = Math.max(
    1,
    Math.ceil(allTransactionsFiltered.length / itemsPerPage),
  );
  const allTransactionsSafePage = Math.min(
    allTransactionsPage,
    allTransactionsTotalPages,
  );
  const allTransactionsPageItems = allTransactionsFiltered.slice(
    (allTransactionsSafePage - 1) * itemsPerPage,
    allTransactionsSafePage * itemsPerPage,
  );

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  function resetAnalyticsFilters() {
    setAnalyticsStartDate("");
    setAnalyticsEndDate("");
    setAnalyticsMonth(today().slice(0, 7));
    setAnalyticsCategoryFilter("all");
    setSelectedWalletId("all");
  }

  function resetAllTransactionsFilters() {
    setSearchTerm("");
    setFilter("all");
    setSelectedWalletId("all");
    setAllTransactionsPeriod("all");
    setAllTransactionsWeeks("4");
    setCategoryFilters([]);
    setAllTransactionsStartDate("");
    setAllTransactionsEndDate("");
    setAllTransactionsPage(1);
  }

  function openNew() {
    setEditingId(null);
    setEditingTransferId(null);
    setErrorMessage("");
    const defaultWalletId =
      selectedWalletId !== "all" &&
      wallets.some((wallet) => wallet.id === selectedWalletId)
        ? selectedWalletId
        : wallets[0]?.id ?? "";
    setForm({
      ...emptyForm(),
      wallet_id: defaultWalletId,
      from_wallet_id: defaultWalletId,
      to_wallet_id:
        wallets.find((wallet) => wallet.id !== defaultWalletId)?.id ?? "",
    });
  }

  function startEditing(t) {
    setErrorMessage("");
    if (t.isTransfer) {
      setEditingId(null);
      setEditingTransferId(t.transfer_id);
      setForm({
        ...emptyForm(),
        type: "transfer",
        name: t.name,
        amount: String(t.transferAmount),
        date: t.transaction_date,
        time: t.transaction_time,
        from_wallet_id: t.from_wallet_id,
        to_wallet_id: t.to_wallet_id,
      });
      return;
    }

    setEditingTransferId(null);
    setEditingId(t.id);
    setForm({
      type: t.amount > 0 ? "income" : "expense",
      name: t.name,
      // "Income" is not an expense category, so fall back to an available one
      category: categories.includes(t.category) ? t.category : categories[0],
      amount: String(Math.abs(t.amount)),
      date: t.transaction_date,
      time: t.transaction_time,
      wallet_id: t.wallet_id,
      from_wallet_id: t.wallet_id,
      to_wallet_id:
        wallets.find((wallet) => wallet.id !== t.wallet_id)?.id ?? "",
    });
  }

  async function saveTransaction(e) {
    e.preventDefault();
    const value = Number(form.amount);
    if (saving) return;
    if (!Number.isFinite(value) || value <= 0) {
      setErrorMessage("Enter a description and an amount above 0.");
      return;
    }
    if (form.type === "transfer") {
      if (
        !form.from_wallet_id ||
        !form.to_wallet_id ||
        form.from_wallet_id === form.to_wallet_id
      ) {
        setErrorMessage("Choose two different wallets for the transfer.");
        return;
      }
    } else if (
      !form.name.trim() ||
      !wallets.some((wallet) => wallet.id === form.wallet_id)
    ) {
      setErrorMessage("Enter a description and choose a wallet.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    if (form.type === "transfer") {
      const row = {
        name: form.name.trim() || "Transfer",
        from_wallet_id: form.from_wallet_id,
        to_wallet_id: form.to_wallet_id,
        amount: value,
        transaction_date: form.date,
        transaction_time: form.time || null,
      };
      const table = supabase.from("wallet_transfers");
      const query = editingTransferId
        ? table.update(row).eq("id", editingTransferId)
        : table.insert({ ...row, user_id: userId });
      const { data, error } = await query.select().single();

      setSaving(false);
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      const saved = fromTransferRow(data);
      setTransfers((previous) =>
        [saved, ...previous.filter((transfer) => transfer.id !== saved.id)].sort(
          newestFirst,
        ),
      );
      setForm(null);
      return;
    }

    const row = {
      name: form.name.trim(),
      category: form.type === "income" ? "Income" : form.category,
      type: form.type,
      amount: value,
      wallet_id: form.wallet_id,
      transaction_date: form.date,
      transaction_time: form.time || null,
    };
    const table = supabase.from("transactions");
    const query = editingId
      ? table.update(row).eq("id", editingId)
      : table.insert({ ...row, user_id: userId });
    const { data, error } = await query.select().single();

    setSaving(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const saved = fromRow(data);
    setTransactions((prev) =>
      [saved, ...prev.filter((t) => t.id !== saved.id)].sort(newestFirst),
    );
    setForm(null);
  }

  async function deleteTransaction(t) {
    if (!window.confirm(`Delete "${t.name}"?`)) return;
    setErrorMessage("");
    const { error } = await supabase
      .from(t.isTransfer ? "wallet_transfers" : "transactions")
      .delete()
      .eq("id", t.isTransfer ? t.transfer_id : t.id);
    if (error) setErrorMessage(error.message);
    else if (t.isTransfer) {
      setTransfers((previous) =>
        previous.filter((transfer) => transfer.id !== t.id),
      );
    } else {
      setTransactions((previous) =>
        previous.filter((transaction) => transaction.id !== t.id),
      );
    }
  }

  async function clearAllTransactions() {
    if (
      !window.confirm(
        "Permanently delete all your transactions and transfers? This cannot be undone. Your wallets and starting balances will remain.",
      )
    ) {
      return;
    }

    setClearingTransactions(true);
    setErrorMessage("");
    try {
      const [transactionResult, transferResult] = await Promise.all([
        supabase.from("transactions").delete().eq("user_id", userId),
        supabase.from("wallet_transfers").delete().eq("user_id", userId),
      ]);
      const error = transactionResult.error || transferResult.error;
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setTransactions([]);
      setTransfers([]);
      setSearchTerm("");
      setFilter("all");
      setAllTransactionsPeriod("all");
      setAllTransactionsWeeks("4");
      setAllTransactionsStartDate("");
      setAllTransactionsEndDate("");
      setCategoryFilters([]);
      setHomeStartDate(today());
      setHomeEndDate(today());
      setCalendarSelectedDate(null);
      setCurrentPage(1);
      setAllTransactionsPage(1);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to clear transactions.",
      );
    } finally {
      setClearingTransactions(false);
    }
  }

  function editWallet(wallet) {
    setEditingWalletId(wallet.id);
    setWalletForm({
      name: wallet.name,
      icon: wallet.icon,
      color: wallet.color,
      starting_balance: String(wallet.starting_balance),
    });
    setWalletSettingsError("");
  }

  function resetWalletForm() {
    setEditingWalletId(null);
    setWalletForm(emptyWalletForm());
    setWalletSettingsError("");
  }

  async function saveWallet(event) {
    event.preventDefault();
    const name = walletForm.name.trim();
    const startingBalance = Number(walletForm.starting_balance);
    if (!name || name.length > 40) {
      setWalletSettingsError("Enter a wallet name up to 40 characters.");
      return;
    }
    if (
      !Number.isFinite(startingBalance) ||
      startingBalance < 0 ||
      !/^\d+(\.\d{1,2})?$/.test(walletForm.starting_balance)
    ) {
      setWalletSettingsError("Enter a starting balance with up to 2 decimals.");
      return;
    }
    if (
      wallets.some(
        (wallet) =>
          wallet.id !== editingWalletId &&
          wallet.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setWalletSettingsError("A wallet with that name already exists.");
      return;
    }

    setSavingWallet(true);
    setWalletSettingsError("");
    const row = {
      name,
      icon: walletForm.icon,
      color: walletForm.color,
      starting_balance: startingBalance,
    };
    const table = supabase.from("wallets");
    const query = editingWalletId
      ? table.update(row).eq("id", editingWalletId)
      : table.insert({ ...row, user_id: userId });
    const { data, error } = await query.select().single();
    setSavingWallet(false);
    if (error) {
      setWalletSettingsError(error.message);
      return;
    }

    setWallets((previous) =>
      [data, ...previous.filter((wallet) => wallet.id !== data.id)].sort(
        (a, b) => a.created_at.localeCompare(b.created_at),
      ),
    );
    resetWalletForm();
  }

  async function deleteWallet(wallet) {
    if (wallets.length <= 1) {
      setWalletSettingsError("Keep at least one wallet.");
      return;
    }
    if (
      transactions.some((transaction) => transaction.wallet_id === wallet.id) ||
      transfers.some(
        (transfer) =>
          transfer.from_wallet_id === wallet.id ||
          transfer.to_wallet_id === wallet.id,
      )
    ) {
      setWalletSettingsError(
        `Move or delete the transactions and transfers in "${wallet.name}" before deleting it.`,
      );
      return;
    }
    if (!window.confirm(`Delete the empty wallet "${wallet.name}"?`)) return;

    setWalletSettingsError("");
    const { error } = await supabase
      .from("wallets")
      .delete()
      .eq("id", wallet.id);
    if (error) {
      setWalletSettingsError(error.message);
      return;
    }
    setWallets((previous) =>
      previous.filter((item) => item.id !== wallet.id),
    );
    if (selectedWalletId === wallet.id) setSelectedWalletId("all");
  }

  function addCategory() {
    const name = newCategoryName.trim();
    if (!name) {
      setCategorySettingsError("Enter a category name.");
      return;
    }
    if (name.toLowerCase() === "income") {
      setCategorySettingsError('"Income" is reserved for income transactions.');
      return;
    }
    if (
      categories.some(
        (category) => category.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setCategorySettingsError("That category already exists.");
      return;
    }

    setCategories((current) => [...current, name]);
    setCategoryColors((current) => ({
      ...current,
      [name]: {
        background: `${newCategoryColor}22`,
        text: newCategoryColor,
      },
    }));
    setCategorySymbols((current) => ({
      ...current,
      [name]: DEFAULT_CATEGORY_SYMBOLS.Other,
    }));
    setNewCategoryName("");
    setCategorySettingsError("");
  }

  function removeCategory(name) {
    if (categories.length <= 1) return;
    if (
      !window.confirm(
        `Remove "${name}" from your category choices? Existing transactions will keep this category.`,
      )
    ) {
      return;
    }

    setCategories((current) => current.filter((category) => category !== name));
    setCategoryColors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
    setCategorySymbols((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
    setCategoryFilters((current) =>
      current.filter((category) => category !== name),
    );
    if (analyticsCategoryFilter === name) setAnalyticsCategoryFilter("all");
  }

  function updateCategoryColor(name, color) {
    setCategoryColors((current) => ({
      ...current,
      [name]: { background: `${color}22`, text: color },
    }));
  }

  function resetCategorySettings() {
    if (
      !window.confirm(
        "Reset categories, colors, and symbols to defaults? Existing transactions will not be changed.",
      )
    ) {
      return;
    }

    setCategories([...DEFAULT_CATEGORIES]);
    setCategoryColors({ ...DEFAULT_CATEGORY_COLORS });
    setCategorySymbols({ ...DEFAULT_CATEGORY_SYMBOLS });
    setCategoryFilters([]);
    setAnalyticsCategoryFilter("all");
    setNewCategoryName("");
    setCategorySettingsError("");
  }

  function exportCSV() {
    // Quote every cell, and stop spreadsheets from running text as a formula
    const cell = (v) =>
      `"${String(v)
        .replace(/^[=+\-@]/, "'$&")
        .replace(/"/g, '""')}"`;
    const rows = [
      [
        "Date",
        "Time",
        "Description",
        "Category",
        "Type",
        "Amount",
        "Wallet",
      ],
      ...transactions.map((t) => [
        t.transaction_date,
        t.transaction_time,
        t.name,
        t.category,
        t.amount > 0 ? "income" : "expense",
        Math.abs(t.amount),
        walletName(t.wallet_id),
      ]),
      ...transfers.map((transfer) => [
        transfer.transaction_date,
        transfer.transaction_time,
        transfer.name,
        "Transfer",
        "transfer",
        transfer.transferAmount,
        `${walletName(transfer.from_wallet_id)} -> ${walletName(transfer.to_wallet_id)}`,
      ]),
    ];
    const csv = rows.map((r) => r.map(cell).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + csv], { type: "text/csv" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `penny-${today()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) setErrorMessage(error.message);
  }

  if (checkingAuth) return <div className="p-8">Loading Penny...</div>;
  if (!session) return <Auth darkMode={darkMode} />;

  const walletName = (walletId) =>
    wallets.find((wallet) => wallet.id === walletId)?.name ?? "Unknown wallet";
  const walletOptionLabel = (wallet) =>
    `${wallet.name} (${peso(walletBalance(wallet.id))})`;
  const walletIcon = (walletId) => {
    const iconName = wallets.find((wallet) => wallet.id === walletId)?.icon;
    return (
      CATEGORY_SYMBOL_OPTIONS.find((option) => option.value === iconName)?.Icon ??
      Wallet
    );
  };
  const transactionList = (
    items,
    emptyMessage = "No matching transactions.",
  ) => (
    <div className="space-y-3">
      {loading ? (
        <p className="text-gray-500 text-center py-6">
          Loading transactions...
        </p>
      ) : items.length === 0 ? (
        <p className="text-gray-500 text-center py-6">{emptyMessage}</p>
      ) : (
        items.map((t, i) => {
          const CategoryIcon = t.isTransfer
            ? Wallet
            : categorySymbol(t.category);

          return (
            <div
              key={t.id}
              className={`rounded-2xl p-4 flex justify-between items-center gap-2 shadow-sm border border-transparent ${
                i % 2
                  ? darkMode
                    ? "bg-[#40564C]"
                    : "bg-[#D5E1D8]"
                  : cardBackground
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: categoryColor(t.category).background,
                  }}
                  aria-hidden="true"
                >
                  <CategoryIcon
                    size={22}
                    style={{ color: categoryColor(t.category).text }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-bold truncate">{t.name}</p>
                  <p className="text-sm text-gray-500">
                    {t.isTransfer ? (
                      <>
                        Transfer · {walletName(t.from_wallet_id)} →{" "}
                        {walletName(t.to_wallet_id)}
                      </>
                    ) : t.amount > 0 ? (
                      <>Income · to {walletName(t.wallet_id)}</>
                    ) : (
                      <>
                        Expense{" - "}
                        <span
                          className="font-bold"
                          style={{
                            color: categoryColor(t.category).text,
                          }}
                        >
                          {t.category}
                        </span>
                        {" · from "}
                        {walletName(t.wallet_id)}
                      </>
                    )}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {t.transaction_date}
                    {t.transaction_time &&
                      ` · ${formatTime(t.transaction_time, timeFormat)}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <p
                  className={`font-bold tabular-nums ${
                    t.isTransfer
                      ? darkMode
                        ? "text-[#AFC4D8]"
                        : "text-[#4F6D8A]"
                      : t.amount > 0
                        ? darkMode
                          ? "text-[#8FC8A1]"
                          : "text-[#2F7D57]"
                        : darkMode
                          ? "text-[#E9A18D]"
                          : "text-[#B4533C]"
                  }`}
                >
                  {t.isTransfer
                    ? peso(t.transferAmount)
                    : `${t.amount > 0 ? "+" : ""}${peso(t.amount)}`}
                </p>
                <button
                  onClick={() => startEditing(t)}
                  className="p-2 text-[#193B2D]"
                  aria-label="Edit transaction"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={() => deleteTransaction(t)}
                  className="text-red-500 p-2"
                  aria-label="Delete transaction"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const noData = (
    <p className="text-sm text-gray-500 text-center py-10">
      No data available yet.
    </p>
  );
  const pageBackground = darkMode ? "bg-[#10251D]" : "bg-[#F5F6F2]";
  const pageText = darkMode ? "text-gray-100" : "text-[#193B2D]";
  const cardBackground = darkMode ? "bg-[#24352F]" : "bg-white";
  const inputBackground = darkMode
    ? "bg-[#24352F] text-gray-100 border-[#40564C]"
    : "bg-white text-[#193B2D] border-gray-200";
  const categoryColor = (name) =>
    categoryColors[name] ?? DEFAULT_CATEGORY_COLORS.Other;
  const categorySymbol = (name) =>
    CATEGORY_SYMBOL_OPTIONS.find(
      (option) =>
        option.value ===
        (categorySymbols[name] ?? DEFAULT_CATEGORY_SYMBOLS.Other),
    )?.Icon ?? Wallet;

  return (
    <div className={`min-h-screen ${pageBackground} ${pageText} pb-44`}>
      <header className="max-w-lg mx-auto flex justify-between items-center px-6 py-5">
        <div>
          <p className="text-sm text-gray-500">Welcome back,</p>
          <h1 className="text-2xl font-bold">Penny.</h1>
          <p className="text-xs text-gray-500 mt-1">
            {new Date().toLocaleDateString("en-PH", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <PennyLogo className="h-11 w-11 text-2xl" />
          <button
            onClick={handleLogout}
            className={`p-3 rounded-full ${cardBackground} text-gray-500 hover:text-red-500`}
            aria-label="Log out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="px-5 max-w-lg mx-auto space-y-6">
        {errorMessage && !form && (
          <p className="text-red-600 text-sm">{errorMessage}</p>
        )}

        {page === "home" && (
          <>
            <section className="bg-[#193B2D] text-white rounded-3xl border border-[#E5B567]/30 p-6 shadow-md">
              <div className="flex items-center justify-between gap-3">
                <label className="min-w-0 flex-1 text-sm text-gray-300">
                  Wallet
                  <select
                    value={selectedWalletId}
                    onChange={(event) => {
                      setSelectedWalletId(event.target.value);
                      setCurrentPage(1);
                      setAllTransactionsPage(1);
                    }}
                    aria-label="Select wallet"
                    className="mt-1 block w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-base font-semibold text-white outline-none focus:border-white"
                    style={{ colorScheme: "light" }}
                  >
                    <option
                      value="all"
                      style={{ backgroundColor: "#fff", color: "#193B2D" }}
                    >
                      All wallets
                    </option>
                    {wallets.map((wallet) => (
                      <option
                        key={wallet.id}
                        value={wallet.id}
                        style={{ backgroundColor: "#fff", color: "#193B2D" }}
                      >
                        {walletOptionLabel(wallet)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="mt-4 text-sm text-gray-300">Available Balance</p>
              <h2 className="text-4xl font-bold mt-2 break-words">
                {peso(balance)}
              </h2>
              {selectedWalletId === "all" && (
                <details className="mt-4 border-t border-white/20 pt-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-gray-200 [&::-webkit-details-marker]:hidden">
                    <span>Wallet balances</span>
                    <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <div className="mt-3 space-y-2">
                    {wallets.map((wallet) => (
                      <div
                        key={wallet.id}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="truncate text-gray-300">
                          {wallet.name}
                        </span>
                        <span className="shrink-0 font-semibold">
                          {peso(walletBalance(wallet.id))}
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              )}
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div>
                  <div className="flex items-center gap-2 text-[#8FC8A1] text-sm">
                    <TrendingUp size={16} /> Income
                  </div>
                  <p className="text-xl font-semibold mt-1">{peso(income)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-[#E9A18D] text-sm">
                    <TrendingDown size={16} /> Expenses
                  </div>
                  <p className="text-xl font-semibold mt-1">{peso(expenses)}</p>
                </div>
              </div>
            </section>
            <section className="grid grid-cols-2 gap-3">
              <div className={`${cardBackground} rounded-2xl p-3 shadow-sm`}>
                <p className="text-xs text-gray-500">Income This Month</p>
                <p className="font-bold mt-1 break-words">
                  {peso(monthlyIncome)}
                </p>
                <p className="text-xs text-gray-400 mt-1">{monthLabel}</p>
              </div>
              <div className={`${cardBackground} rounded-2xl p-3 shadow-sm`}>
                <p className="text-xs text-gray-500">Spent This Week</p>
                <p className="font-bold mt-1 break-words">
                  {peso(weekExpenses)}
                </p>
                <p className="text-xs text-gray-400 mt-1">{weekRangeLabel}</p>
              </div>
              <div className={`${cardBackground} rounded-2xl p-3 shadow-sm`}>
                <p className="text-xs text-gray-500">Spent This Month</p>
                <p className="font-bold mt-1 break-words">
                  {peso(monthlyExpenses)}
                </p>
                <p className="text-xs text-gray-400 mt-1">{monthLabel}</p>
              </div>
              <div className={`${cardBackground} rounded-2xl p-3 shadow-sm`}>
                <p className="text-xs text-gray-500">Left This Month</p>
                <p
                  className={`font-bold mt-1 ${
                    monthlyLeft < 0
                      ? darkMode
                        ? "text-[#E9A18D]"
                        : "text-[#B4533C]"
                      : darkMode
                        ? "text-[#8FC8A1]"
                        : "text-[#2F7D57]"
                  }`}
                >
                  {peso(monthlyLeft)}
                </p>
              </div>
            </section>
          </>
        )}

        {page === "calendar" && (
          <section className="space-y-5">
            <h3 className="text-lg font-bold">Calendar</h3>
            <div className={`${cardBackground} rounded-3xl p-5 shadow-sm`}>
              <label className="block text-sm font-medium mb-4">
                Choose month
                <input
                  type="month"
                  value={calendarMonth}
                  onChange={(event) => {
                    if (event.target.value) {
                      setCalendarMonth(event.target.value);
                    }
                  }}
                  className={`mt-1 w-full rounded-xl border p-3 outline-none focus:border-[#193B2D] ${inputBackground}`}
                />
              </label>
              <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#E2EEE6]" />
                  Income
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#F2E6E2]" />
                  Expenses
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className={`w-3 h-3 rounded-sm ${
                      darkMode ? "bg-gray-600" : "bg-gray-200"
                    }`}
                  />
                  No activity
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (weekday) => (
                    <div
                      key={weekday}
                      className="py-1 text-[11px] font-semibold text-gray-500"
                    >
                      {weekday}
                    </div>
                  ),
                )}
                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} />;
                  }
                  const key = dateKey(
                    new Date(calendarYear, calendarMonthIndex, day),
                  );
                  const totals = calendarTransactionsByDate[key];
                  const hasIncome = Boolean(totals?.income);
                  const hasExpenses = Boolean(totals?.expenses);
                  const background =
                    hasIncome && hasExpenses
                      ? darkMode
                        ? "linear-gradient(135deg, #315A43 0 50%, #5D3333 50% 100%)"
                        : "linear-gradient(135deg, #E2EEE6 0 50%, #F2E6E2 50% 100%)"
                      : hasIncome
                        ? darkMode
                          ? "#315A43"
                          : "#E2EEE6"
                        : hasExpenses
                          ? darkMode
                            ? "#5D3333"
                            : "#F2E6E2"
                          : darkMode
                            ? "#37443E"
                            : "#E5E7EB";
                  const compact = (value) =>
                    `₱${Number(value).toLocaleString("en-PH", {
                      notation: "compact",
                      maximumFractionDigits: 1,
                    })}`;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setHomeStartDate(key);
                        setHomeEndDate(key);
                        setCalendarSelectedDate(key);
                        setCurrentPage(1);
                        setPage("home");
                      }}
                      title={
                        totals
                          ? `${key} · Income: ${peso(totals.income)} · Expenses: ${peso(totals.expenses)}`
                          : `${key} · No transactions`
                      }
                      aria-label={`${key}${totals ? `, income ${peso(totals.income)}, expenses ${peso(totals.expenses)}` : ", no transactions"}`}
                      className="min-w-0 min-h-[68px] rounded-lg p-1 text-left hover:ring-2 hover:ring-[#193B2D] focus:outline-none focus:ring-2 focus:ring-[#193B2D]"
                      style={{ background }}
                    >
                      <span className="block text-xs font-semibold">{day}</span>
                      {hasIncome && (
                        <span className="block truncate text-[9px] leading-3 text-[#2F7D57]">
                          +{compact(totals.income)}
                        </span>
                      )}
                      {hasExpenses && (
                        <span className="block truncate text-[9px] leading-3 text-[#B4533C]">
                          -{compact(totals.expenses)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {page === "analytics" && (
          <section className="space-y-5">
            <h3 className="text-lg font-bold">Financial Analytics</h3>
            <details
              className={`group rounded-2xl shadow-sm ${cardBackground}`}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 text-left">
                  <span className="block font-semibold">Filters</span>
                  <span className="block truncate text-xs text-gray-500">
                    {analyticsMonth
                      ? analyticsMonthLabel
                      : analyticsStartDate || analyticsEndDate
                        ? "Custom date range"
                        : "All time"}
                    {" · "}
                    {selectedWalletId === "all"
                      ? "All wallets"
                      : walletName(selectedWalletId)}
                    {" · "}
                    {analyticsCategoryFilter === "all"
                      ? "All categories"
                      : analyticsCategoryFilter}
                  </span>
                </span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-gray-500 transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="space-y-4 border-t border-gray-200 px-4 pb-4 pt-4">
                <label className="block text-sm text-gray-500">
                  Wallet
                  <select
                    value={selectedWalletId}
                    onChange={(event) =>
                      setSelectedWalletId(event.target.value)
                    }
                    className={`mt-1 w-full rounded-xl border p-3 outline-none focus:border-[#193B2D] ${inputBackground}`}
                  >
                    <option value="all">All wallets</option>
                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {walletOptionLabel(wallet)}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-sm text-gray-500">
                    Month
                    <input
                      type="month"
                      value={analyticsMonth}
                      onChange={(event) => {
                        setAnalyticsMonth(event.target.value);
                        setAnalyticsStartDate("");
                        setAnalyticsEndDate("");
                      }}
                      className={`mt-1 w-full rounded-xl border p-3 outline-none focus:border-[#193B2D] ${inputBackground}`}
                    />
                  </label>
                  <label className="block text-sm text-gray-500">
                    Category
                    <select
                      value={analyticsCategoryFilter}
                      onChange={(event) =>
                        setAnalyticsCategoryFilter(event.target.value)
                      }
                      className={`mt-1 w-full rounded-xl border p-3 outline-none focus:border-[#193B2D] ${inputBackground}`}
                    >
                      <option value="all">All categories</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-gray-500">
                    Custom date range
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm text-gray-500">
                      From
                      <input
                        type="date"
                        value={analyticsStartDate}
                        max={analyticsEndDate || undefined}
                        onChange={(event) => {
                          setAnalyticsStartDate(event.target.value);
                          setAnalyticsMonth("");
                        }}
                        className={`mt-1 w-full rounded-xl border p-3 outline-none focus:border-[#193B2D] ${inputBackground}`}
                      />
                    </label>
                    <label className="text-sm text-gray-500">
                      To
                      <input
                        type="date"
                        value={analyticsEndDate}
                        min={analyticsStartDate || undefined}
                        onChange={(event) => {
                          setAnalyticsEndDate(event.target.value);
                          setAnalyticsMonth("");
                        }}
                        className={`mt-1 w-full rounded-xl border p-3 outline-none focus:border-[#193B2D] ${inputBackground}`}
                      />
                    </label>
                  </div>
                </fieldset>
                <button
                  type="button"
                  onClick={resetAnalyticsFilters}
                  disabled={
                    !analyticsStartDate &&
                    !analyticsEndDate &&
                    analyticsMonth === currentMonth &&
                    analyticsCategoryFilter === "all" &&
                    selectedWalletId === "all"
                  }
                  className="w-full rounded-xl border border-gray-300 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reset all filters
                </button>
              </div>
            </details>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="text-sm font-semibold text-gray-500">
                  {analyticsMonth
                    ? analyticsMonthLabel
                    : analyticsStartDate || analyticsEndDate
                      ? "Custom date range"
                      : "All time"}
                </h4>
                <p className="shrink-0 text-xs text-gray-500">
                  {analyticsTransactions.length} transactions
                </p>
              </div>
              {analyticsCategoryFilter !== "all" && (
                <p
                  className="mt-1 text-xs font-semibold"
                  style={{
                    color: categoryColor(analyticsCategoryFilter).text,
                  }}
                >
                  Category: {analyticsCategoryFilter}
                </p>
              )}
            </div>
            <div className={`${cardBackground} rounded-2xl p-4 shadow-sm`}>
              <p className="text-sm text-gray-500">Money Left</p>
              <p
                className={`mt-1 text-2xl font-bold ${
                  analyticsBalance >= 0
                    ? darkMode
                      ? "text-[#8FC8A1]"
                      : "text-[#2F7D57]"
                    : darkMode
                      ? "text-[#E9A18D]"
                      : "text-[#B4533C]"
                }`}
              >
                {peso(analyticsBalance)}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {analyticsSavingsMessage}
              </p>
            </div>
            <div className={`${cardBackground} rounded-2xl p-4 shadow-sm`}>
              <p className="text-sm text-gray-500">Average per Day</p>
              <p className="mt-1 text-2xl font-bold">
                {peso(analyticsAveragePerDay)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Based on expenses and elapsed days in the selected period
              </p>
            </div>
            <div className={`${cardBackground} rounded-3xl p-5 shadow-sm`}>
              <h4 className="font-semibold mb-2">Spending by Category</h4>
              {analyticsCategoryData.length === 0 ? (
                noData
              ) : (
                <>
                  <div className="space-y-2 mb-4">
                    {analyticsCategoryData.map((entry) => (
                      <div
                        key={entry.name}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{
                              backgroundColor: categoryColor(entry.name).text,
                            }}
                          />
                          <span className="text-sm truncate">{entry.name}</span>
                        </div>
                        <span className="font-semibold text-sm shrink-0">
                          {peso(entry.amount)} ·{" "}
                          {((entry.amount / analyticsExpenses) * 100).toFixed(
                            1,
                          )}
                          %
                        </span>
                      </div>
                    ))}
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <RechartsPieChart>
                      <Pie
                        data={analyticsCategoryData}
                        dataKey="amount"
                        nameKey="name"
                        outerRadius={85}
                      >
                        {analyticsCategoryData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={categoryColor(entry.name).text}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => peso(Number(v))} />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </>
              )}
            </div>
            <div className={`${cardBackground} rounded-3xl p-5 shadow-sm`}>
              <h4 className="font-semibold">Monthly Cash Flow</h4>
              <p className="mt-1 text-xs text-gray-500">
                Last 6 months, regardless of the selected period
              </p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={analyticsMonthlyData}
                  margin={{ top: 20, right: 8, left: 0, bottom: 5 }}
                  barGap={6}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickFormatter={(month) =>
                      new Date(`${month}-01T00:00:00`).toLocaleDateString(
                        "en-PH",
                        { month: "short", year: "2-digit" },
                      )
                    }
                  />
                  <YAxis
                    width={70}
                    tickFormatter={(value) => peso(Number(value))}
                  />
                  <Tooltip formatter={(v) => peso(Number(v))} />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#2F7D57"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#B4533C"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={`${cardBackground} rounded-2xl p-4 shadow-sm`}>
                <p className="text-sm text-gray-500">Days with spending</p>
                <p className="mt-1 text-2xl font-bold">
                  {analyticsSpendingDays}
                </p>
              </div>
              <div className={`${cardBackground} rounded-2xl p-4 shadow-sm`}>
                <p className="text-sm text-gray-500">No-spend days</p>
                <p className="mt-1 text-2xl font-bold">
                  {analyticsNoSpendingDays}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={`${cardBackground} rounded-2xl p-4 shadow-sm`}>
                <p className="text-sm text-gray-500">Top Category</p>
                <p className="mt-1 truncate text-lg font-bold">
                  {analyticsTopCategory
                    ? analyticsTopCategory.name
                    : "No expenses"}
                </p>
                {analyticsTopCategory && (
                  <p className="mt-1 text-xs text-gray-500">
                    {peso(analyticsTopCategory.amount)} ·{" "}
                    {(
                      (analyticsTopCategory.amount / analyticsExpenses) *
                      100
                    ).toFixed(1)}
                    % of spending
                  </p>
                )}
              </div>
              <div className={`${cardBackground} rounded-2xl p-4 shadow-sm`}>
                <p className="text-sm text-gray-500">Largest Expense</p>
                <p className="mt-1 text-xl font-bold">
                  {peso(
                    analyticsLargestExpenseTransaction
                      ? -analyticsLargestExpenseTransaction.amount
                      : 0,
                  )}
                </p>
                {analyticsLargestExpenseTransaction && (
                  <p className="mt-1 truncate text-xs text-gray-500">
                    {analyticsLargestExpenseTransaction.name}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {page === "all-transactions" && (
          <section className="space-y-4">
            <div
              className={`flex items-center justify-between rounded-2xl px-4 py-3 ${cardBackground}`}
            >
              <span className="text-sm text-gray-500">Available Balance</span>
              <span className="font-bold">{peso(balance)}</span>
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">All Transactions</h3>
              <p className="text-sm text-gray-500">
                {allTransactionsFiltered.length}{" "}
                {allTransactionsFiltered.length === 1 ? "entry" : "entries"}
              </p>
            </div>
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setAllTransactionsPage(1);
              }}
              placeholder="Search transactions..."
              aria-label="Search all transactions"
              className={`w-full rounded-xl border p-3 outline-none focus:border-[#193B2D] ${inputBackground}`}
            />
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              className={`w-full flex items-center justify-between rounded-xl px-4 py-3 font-semibold ${cardBackground}`}
            >
              <span>Filters</span>
              <span className="text-[#193B2D]">
                {filtersOpen ? "Hide" : "Show"}
              </span>
            </button>
            {filtersOpen && (
              <div
                className={`${cardBackground} rounded-2xl p-4 shadow-sm space-y-4`}
              >
                <label
                  htmlFor="transactions-page-size"
                  className="flex items-center justify-between gap-2 text-sm text-gray-500"
                >
                  Items per page
                  <select
                    id="transactions-page-size"
                    value={itemsPerPage}
                    onChange={(event) => {
                      setItemsPerPage(Number(event.target.value));
                      setCurrentPage(1);
                      setAllTransactionsPage(1);
                    }}
                    className={`rounded-xl border px-3 py-2 ${inputBackground}`}
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm text-gray-500">
                  Wallet
                  <select
                    value={selectedWalletId}
                    onChange={(event) => {
                      setSelectedWalletId(event.target.value);
                      setAllTransactionsPage(1);
                    }}
                    className={`mt-1 w-full rounded-xl border p-3 ${inputBackground}`}
                  >
                    <option value="all">All wallets</option>
                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {walletOptionLabel(wallet)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm text-gray-500">
                  Spending period
                  <select
                    value={allTransactionsPeriod}
                    onChange={(event) => {
                      setAllTransactionsPeriod(event.target.value);
                      setAllTransactionsPage(1);
                    }}
                    className={`mt-1 w-full rounded-xl border p-3 ${inputBackground}`}
                  >
                    <option value="all">Any time</option>
                    <option value="this-week">This week</option>
                    <option value="past-weeks">Past number of weeks</option>
                  </select>
                </label>
                {allTransactionsPeriod === "past-weeks" && (
                  <label className="block text-sm text-gray-500">
                    Number of weeks
                    <input
                      type="number"
                      min="1"
                      max="520"
                      step="1"
                      value={allTransactionsWeeks}
                      onChange={(event) => {
                        setAllTransactionsWeeks(event.target.value);
                        setAllTransactionsPage(1);
                      }}
                      className={`mt-1 w-full rounded-xl border p-3 ${inputBackground}`}
                    />
                  </label>
                )}
                <div>
                  <p className="text-xs text-gray-500 mb-2">Type</p>
                  <div className="flex gap-2">
                    {["all", "income", "expense"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setFilter(type);
                          setAllTransactionsPage(1);
                        }}
                        className={`flex-1 py-2 rounded-xl text-sm font-semibold capitalize ${
                          filter === type
                            ? "bg-[#193B2D] text-white"
                            : darkMode
                              ? "bg-[#40564C] text-gray-300"
                              : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <fieldset>
                  <legend className="text-xs text-gray-500 mb-2">
                    Categories
                  </legend>
                  <div className={`rounded-xl border p-3 ${inputBackground}`}>
                    <button
                      type="button"
                      aria-pressed={categoryFilters.length === 0}
                      onClick={() => {
                        setCategoryFilters([]);
                        setAllTransactionsPage(1);
                      }}
                      className={`text-sm font-semibold ${
                        categoryFilters.length === 0
                          ? "text-[#193B2D]"
                          : "text-gray-500"
                      }`}
                    >
                      All categories
                    </button>
                    <div className="mt-2 max-h-40 space-y-2 overflow-y-auto border-t border-gray-200 pt-2">
                      {["Income", "Transfer", ...categories].map((category) => (
                        <label
                          key={category}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={categoryFilters.includes(category)}
                            onChange={(event) => {
                              setCategoryFilters((current) =>
                                event.target.checked
                                  ? [...current, category]
                                  : current.filter(
                                      (selected) => selected !== category,
                                    ),
                              );
                              setAllTransactionsPage(1);
                            }}
                            className="ml-1 h-4 w-4 shrink-0 accent-[#193B2D]"
                          />
                          {category}
                        </label>
                      ))}
                    </div>
                  </div>
                </fieldset>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Date range</p>
                    {(allTransactionsStartDate || allTransactionsEndDate) && (
                      <button
                        type="button"
                        onClick={() => {
                          setAllTransactionsStartDate("");
                          setAllTransactionsEndDate("");
                          setAllTransactionsPage(1);
                        }}
                        className="text-xs font-semibold text-[#193B2D]"
                      >
                        Clear dates
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-500">
                      From
                      <input
                        type="date"
                        value={allTransactionsStartDate}
                        max={allTransactionsEndDate || undefined}
                        onChange={(event) => {
                          setAllTransactionsStartDate(event.target.value);
                          setAllTransactionsPage(1);
                        }}
                        className={`mt-1 w-full rounded-xl border p-2 text-sm outline-none ${inputBackground}`}
                      />
                    </label>
                    <label className="text-xs text-gray-500">
                      To
                      <input
                        type="date"
                        value={allTransactionsEndDate}
                        min={allTransactionsStartDate || undefined}
                        onChange={(event) => {
                          setAllTransactionsEndDate(event.target.value);
                          setAllTransactionsPage(1);
                        }}
                        className={`mt-1 w-full rounded-xl border p-2 text-sm outline-none ${inputBackground}`}
                      />
                    </label>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetAllTransactionsFilters}
                  disabled={!hasAllTransactionsFilters}
                  className="w-full rounded-xl border border-gray-300 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reset all filters
                </button>
              </div>
            )}
            <div
              className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${cardBackground}`}
            >
              <span className="text-sm text-gray-500">
                {allTransactionsSpentLabel}
              </span>
              <span className="font-bold">
                {peso(allTransactionsFilteredExpenses)}
              </span>
            </div>
            {transactionList(
              allTransactionsPageItems,
              transactions.length || transfers.length
                ? "No matching transactions."
                : "No transactions yet. Add your first one!",
            )}
            {allTransactionsFiltered.length > 0 && (
              <>
                <div className="flex justify-between items-center">
                  <button
                    onClick={() =>
                      setAllTransactionsPage(allTransactionsSafePage - 1)
                    }
                    disabled={allTransactionsSafePage === 1}
                    className={`px-4 py-2 rounded-xl font-medium disabled:opacity-40 ${cardBackground}`}
                  >
                    Previous
                  </button>
                  <p className="text-sm text-gray-500">
                    Page {allTransactionsSafePage} of{" "}
                    {allTransactionsTotalPages}
                  </p>
                  <button
                    onClick={() =>
                      setAllTransactionsPage(allTransactionsSafePage + 1)
                    }
                    disabled={
                      allTransactionsSafePage === allTransactionsTotalPages
                    }
                    className="px-4 py-2 rounded-xl bg-[#193B2D] text-white font-medium disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
                <hr
                  className={darkMode ? "border-[#40564C]" : "border-gray-200"}
                />
                <div className="flex justify-between items-center font-semibold">
                  <span>Net total</span>
                  <span>{peso(allTransactionsFilteredTotal)}</span>
                </div>
              </>
            )}
          </section>
        )}

        {page === "home" && (
          <section className="space-y-4">
            {isCalendarSelectedDate && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const currentDate = today();
                    setHomeStartDate(currentDate);
                    setHomeEndDate(currentDate);
                    setCalendarSelectedDate(null);
                    setCalendarMonth(currentDate.slice(0, 7));
                    setCurrentPage(1);
                  }}
                  className="rounded-lg bg-[#193B2D] px-3 py-1.5 text-sm font-semibold text-white"
                >
                  Return to present day
                </button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {isCalendarSelectedDate
                  ? `Recent Transactions (${calendarSelectedDateLabel})`
                  : "Today's Transactions"}
              </h3>
              <p className="text-sm text-gray-500">
                {dailyTransactions.length}{" "}
                {dailyTransactions.length === 1 ? "entry" : "entries"}
              </p>
            </div>
            {transactionList(
              dailyPageItems,
              isCalendarSelectedDate
                ? "Nothing recorded on this day."
                : "No spending today. Nice!",
            )}
            {dailyTransactions.length > itemsPerPage && (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentPage(dailySafePage - 1)}
                  disabled={dailySafePage === 1}
                  className={`rounded-xl px-4 py-2 font-medium disabled:opacity-40 ${cardBackground}`}
                >
                  Previous
                </button>
                <p className="text-sm text-gray-500">
                  Page {dailySafePage} of {dailyTotalPages}
                </p>
                <button
                  type="button"
                  onClick={() => setCurrentPage(dailySafePage + 1)}
                  disabled={dailySafePage === dailyTotalPages}
                  className="rounded-xl bg-[#193B2D] px-4 py-2 font-medium text-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
            {dailyTransactions.length > 0 && (
              <div className="flex justify-between items-center font-semibold">
                <span>Net total</span>
                <span>{peso(dailyTotal)}</span>
              </div>
            )}
          </section>
        )}

        {page === "settings" && (
          <section className="space-y-3">
            <h3 className="text-lg font-bold">Settings</h3>
            <button
              type="button"
              onClick={() => setDarkMode((enabled) => !enabled)}
              className={`w-full flex items-center justify-between rounded-2xl p-4 ${cardBackground}`}
              aria-pressed={darkMode}
            >
              <div className="text-left">
                <p className="font-semibold">Dark Mode</p>
                <p className="text-sm text-gray-500">
                  {darkMode ? "Enabled" : "Disabled"}
                </p>
              </div>
              <span
                role="switch"
                aria-checked={darkMode}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${
                  darkMode ? "bg-[#91B99E]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
                    darkMode ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
            <label
              className={`flex items-center justify-between gap-4 rounded-2xl p-4 ${cardBackground}`}
            >
              <span>
                <span className="block font-semibold">Time Format</span>
                <span className="block text-sm text-gray-500">
                  Choose how transaction times are shown
                </span>
              </span>
              <select
                value={timeFormat}
                onChange={(event) => setTimeFormat(event.target.value)}
                aria-label="Time format"
                className={`max-w-36 rounded-xl border p-2 text-sm ${inputBackground}`}
              >
                <option value="12h">12-hour (AM/PM)</option>
                <option value="24h">24-hour</option>
              </select>
            </label>
            <div className={`${cardBackground} rounded-2xl p-4`}>
              <p className="text-sm text-gray-500">Signed in as</p>
              <p className="font-semibold break-all">{session.user.email}</p>
            </div>
            <details className={`group rounded-2xl ${cardBackground}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-semibold [&::-webkit-details-marker]:hidden">
                <span>Manage wallets</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className="text-gray-500 transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="space-y-4 px-4 pb-4">
                <div>
                  <p className="mt-1 text-sm text-gray-500">
                    Track cash, bank accounts, and e-wallets separately.
                    Starting balances are not counted as income.
                  </p>
                </div>
                <form onSubmit={saveWallet} className="space-y-3">
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={walletForm.name}
                    onChange={(event) => {
                      setWalletForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }));
                      setWalletSettingsError("");
                    }}
                    placeholder="Wallet name (e.g. Coin Purse)"
                    aria-label="Wallet name"
                    className={`w-full rounded-xl border p-3 text-sm outline-none focus:border-[#193B2D] ${inputBackground}`}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm text-gray-500">
                      Icon
                      <select
                        value={walletForm.icon}
                        onChange={(event) =>
                          setWalletForm((current) => ({
                            ...current,
                            icon: event.target.value,
                          }))
                        }
                        className={`mt-1 w-full rounded-xl border p-3 ${inputBackground}`}
                      >
                        {CATEGORY_SYMBOL_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm text-gray-500">
                      Starting balance (₱)
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={walletForm.starting_balance}
                        onChange={(event) =>
                          setWalletForm((current) => ({
                            ...current,
                            starting_balance: event.target.value,
                          }))
                        }
                        className={`mt-1 w-full rounded-xl border p-3 ${inputBackground}`}
                      />
                    </label>
                  </div>
                  <label className="flex items-center gap-3 text-sm text-gray-500">
                    Color
                    <input
                      type="color"
                      value={walletForm.color}
                      onChange={(event) =>
                        setWalletForm((current) => ({
                          ...current,
                          color: event.target.value,
                        }))
                      }
                      aria-label="Wallet color"
                      className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={savingWallet}
                      className="flex-1 rounded-xl bg-[#193B2D] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {savingWallet
                        ? "Saving..."
                        : editingWalletId
                          ? "Save wallet"
                          : "Add wallet"}
                    </button>
                    {editingWalletId && (
                      <button
                        type="button"
                        onClick={resetWalletForm}
                        className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  {walletSettingsError && (
                    <p className="text-sm text-red-600" role="alert">
                      {walletSettingsError}
                    </p>
                  )}
                </form>
                <div className="space-y-2">
                  {wallets.map((wallet) => {
                    const Icon = walletIcon(wallet.id);
                    return (
                      <div
                        key={wallet.id}
                        className={`flex items-center gap-3 rounded-xl p-3 ${
                          darkMode ? "bg-[#1B2B25]" : "bg-gray-50"
                        }`}
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: `${wallet.color}22`,
                            color: wallet.color,
                          }}
                        >
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {wallet.name}
                          </span>
                          <span className="block text-xs text-gray-500">
                            {peso(walletBalance(wallet.id))}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => editWallet(wallet)}
                          aria-label={`Edit ${wallet.name}`}
                          className="rounded-lg p-2 text-[#193B2D] hover:bg-gray-100"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteWallet(wallet)}
                          aria-label={`Delete ${wallet.name}`}
                          className="rounded-lg p-2 text-[#B4533C] hover:bg-red-100"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </details>
            <details className={`group rounded-2xl ${cardBackground}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-semibold [&::-webkit-details-marker]:hidden">
                <span>Transaction Categories</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className="text-gray-500 transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="space-y-4 px-4 pb-4">
                <div>
                  <p className="mt-1 text-sm text-gray-500">
                    Add categories, choose their colors and symbols, or remove
                    categories from future selections. Existing transactions are
                    kept.
                  </p>
                </div>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    addCategory();
                  }}
                  className="space-y-2"
                >
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(event) => {
                      setNewCategoryName(event.target.value);
                      setCategorySettingsError("");
                    }}
                    maxLength={32}
                    placeholder="New category name"
                    aria-label="New category name"
                    className={`w-full rounded-xl border p-3 text-sm outline-none focus:border-[#193B2D] ${inputBackground}`}
                  />
                  <div className="flex items-center gap-3">
                    <label className="flex flex-1 items-center gap-2 text-sm text-gray-500">
                      Color
                      <input
                        type="color"
                        value={newCategoryColor}
                        onChange={(event) =>
                          setNewCategoryColor(event.target.value)
                        }
                        aria-label="New category color"
                        className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                      />
                    </label>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#193B2D] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      Add category
                    </button>
                  </div>
                  {categorySettingsError && (
                    <p className="text-sm text-red-600" role="alert">
                      {categorySettingsError}
                    </p>
                  )}
                </form>
                <div className="space-y-2">
                  {["Income", ...categories].map((category) => {
                    const CategoryIcon = categorySymbol(category);
                    return (
                      <div
                        key={category}
                        className={`flex items-center gap-3 rounded-xl p-3 ${
                          darkMode ? "bg-[#1B2B25]" : "bg-gray-50"
                        }`}
                      >
                        <details className="relative shrink-0">
                          <summary
                            aria-label={`Choose symbol for ${category}`}
                            title={`Symbol for ${category}`}
                            className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#193B2D] [&::-webkit-details-marker]:hidden"
                            style={{
                              backgroundColor:
                                categoryColor(category).background,
                              color: categoryColor(category).text,
                            }}
                          >
                            <CategoryIcon size={18} aria-hidden="true" />
                          </summary>
                          <div
                            className={`absolute left-0 top-full z-30 mt-1 grid max-h-52 w-56 grid-cols-5 gap-1 overflow-y-auto rounded-xl border p-2 shadow-lg ${
                              darkMode
                                ? "border-[#40564C] bg-[#24352F]"
                                : "border-gray-200 bg-white"
                            }`}
                          >
                            {CATEGORY_SYMBOL_OPTIONS.map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                aria-label={`${option.label} symbol for ${category}`}
                                aria-pressed={
                                  categorySymbols[category] === option.value
                                }
                                title={option.label}
                                onClick={() => {
                                  setCategorySymbols((current) => ({
                                    ...current,
                                    [category]: option.value,
                                  }));
                                  setCategorySettingsError("");
                                }}
                                className={`flex h-9 items-center justify-center rounded-lg ${
                                  categorySymbols[category] === option.value
                                    ? "bg-[#193B2D] text-white"
                                    : darkMode
                                      ? "text-gray-200 hover:bg-[#40564C]"
                                      : "text-[#193B2D] hover:bg-gray-100"
                                }`}
                              >
                                <option.Icon size={18} aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        </details>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">
                          {category}
                        </span>
                        <input
                          type="color"
                          value={categoryColor(category).text}
                          onChange={(event) =>
                            updateCategoryColor(category, event.target.value)
                          }
                          aria-label={`Color for ${category}`}
                          className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        {category !== "Income" && (
                          <button
                            type="button"
                            onClick={() => removeCategory(category)}
                            disabled={categories.length <= 1}
                            aria-label={`Remove ${category} category`}
                            title={`Remove ${category}`}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={resetCategorySettings}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 py-2.5 text-sm font-semibold"
                >
                  <RotateCcw size={16} />
                  Reset categories, colors, and symbols
                </button>
              </div>
            </details>
            <button
              onClick={exportCSV}
              disabled={!transactions.length && !transfers.length}
              className={`w-full flex items-center gap-3 rounded-2xl p-4 font-semibold disabled:opacity-40 ${cardBackground}`}
            >
              <Download size={20} /> Export transactions (CSV)
            </button>
            <div className="danger-panel rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="font-semibold text-red-700">
                Delete all transactions
              </p>
              <p className="mt-1 text-sm text-red-600">
                Permanently deletes all your transactions and transfers. Your
                wallets and starting balances will remain.
              </p>
              <button
                type="button"
                onClick={clearAllTransactions}
                disabled={
                  (!transactions.length && !transfers.length) ||
                  clearingTransactions
                }
                className="delete-transactions-button mt-3 w-full rounded-xl bg-[#B4533C] px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {clearingTransactions
                  ? "Deleting..."
                  : "Delete all transactions"}
              </button>
            </div>
            <button
              onClick={handleLogout}
              className={`w-full flex items-center gap-3 rounded-2xl p-4 font-semibold text-red-600 ${cardBackground}`}
            >
              <LogOut size={20} /> Log out
            </button>
          </section>
        )}

        {page === "home" && (
          <button
            onClick={openNew}
            aria-label="Add transaction"
            className="fixed bottom-28 left-1/2 -translate-x-1/2 bg-[#193B2D] text-white p-4 rounded-full shadow-md hover:bg-[#24513D]"
          >
            <Plus size={26} />
          </button>
        )}
      </main>

      <nav
        className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg ${cardBackground} border-t ${darkMode ? "border-[#40564C]" : "border-gray-100"} flex items-center justify-around gap-1 px-2 py-2 shadow-sm`}
      >
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setPage(id)}
            aria-label={label}
            aria-current={page === id ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold transition-colors ${
              page === id ? "" : "text-gray-500 hover:bg-gray-100"
            }`}
            style={
              page === id
                ? { backgroundColor: "#E5B567", color: "#193B2D" }
                : undefined
            }
          >
            <Icon size={21} />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </nav>

      {form && (
        <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-50">
          <form
            onSubmit={saveTransaction}
            className={`${cardBackground} w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl p-6 space-y-5`}
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {editingId || editingTransferId
                  ? `Edit ${editingTransferId ? "Transfer" : "Transaction"}`
                  : form.type === "transfer"
                    ? "New Transfer"
                    : "New Transaction"}
              </h2>
              <button
                type="button"
                onClick={() => setForm(null)}
                aria-label="Close"
              >
                <X />
              </button>
            </div>

            <div
              className={`grid gap-3 ${
                editingId || editingTransferId ? "grid-cols-2" : "grid-cols-3"
              }`}
            >
              {(editingTransferId
                ? ["transfer"]
                : editingId
                  ? ["expense", "income"]
                  : [
                      "expense",
                      "income",
                      ...(wallets.length > 1 ? ["transfer"] : []),
                    ]
              ).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setField("type", type)}
                  className={`p-3 rounded-xl font-semibold capitalize ${form.type === type ? "bg-[#193B2D] text-white" : darkMode ? "bg-[#40564C] text-gray-200" : "bg-gray-100"}`}
                >
                  {type}
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-gray-500">
              {form.type === "expense"
                ? "Record money spent from one wallet."
                : form.type === "income"
                  ? "Record money received into a wallet."
                  : "Move money between wallets without counting it as income or an expense."}
            </p>

            <label className="block text-sm font-medium">
              Description
              <input
                required={form.type !== "transfer"}
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder={
                  form.type === "transfer"
                    ? "Optional note"
                    : form.type === "income"
                      ? "e.g. Salary"
                      : "e.g. Lunch"
                }
                className="w-full border rounded-xl p-3 mt-1 text-base"
              />
            </label>
            <label className="block text-sm font-medium">
              Transaction Date
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) => setField("date", e.target.value)}
                className="w-full border rounded-xl p-3 mt-1 text-base"
              />
            </label>
            <label className="block text-sm font-medium">
              Transaction Time
              <input
                type="time"
                lang={timeFormat === "12h" ? "en-US" : "en-GB"}
                value={form.time}
                onChange={(e) => setField("time", e.target.value)}
                className="w-full border rounded-xl p-3 mt-1 text-base"
              />
              {form.time && (
                <span className="mt-1 block text-xs text-gray-500">
                  {formatTime(form.time, timeFormat)}
                </span>
              )}
            </label>
            <label className="block text-sm font-medium">
              Amount (₱)
              <input
                required
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(e) => setField("amount", e.target.value)}
                placeholder="0.00"
                className="w-full border rounded-xl p-3 mt-1 text-base"
              />
            </label>

            {form.type === "transfer" ? (
              <div className="space-y-3">
                <label className="block text-sm font-medium">
                  From wallet
                  <select
                    required
                    value={form.from_wallet_id}
                    onChange={(event) =>
                      setField("from_wallet_id", event.target.value)
                    }
                    className={`w-full border rounded-xl p-3 mt-1 text-base ${inputBackground}`}
                  >
                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {walletOptionLabel(wallet)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  To wallet
                  <select
                    required
                    value={form.to_wallet_id}
                    onChange={(event) =>
                      setField("to_wallet_id", event.target.value)
                    }
                    className={`w-full border rounded-xl p-3 mt-1 text-base ${inputBackground}`}
                  >
                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {walletOptionLabel(wallet)}
                      </option>
                    ))}
                  </select>
                </label>
                {form.from_wallet_id &&
                  form.to_wallet_id &&
                  form.from_wallet_id !== form.to_wallet_id &&
                  Number(form.amount) > 0 && (
                    <p className="transaction-preview rounded-xl border border-[#4F6D8A]/30 p-3 text-sm">
                      {walletName(form.from_wallet_id)}:{" "}
                      {peso(walletBalance(form.from_wallet_id))} →{" "}
                      {peso(previewWalletBalance(form.from_wallet_id))}
                      <br />
                      {walletName(form.to_wallet_id)}:{" "}
                      {peso(walletBalance(form.to_wallet_id))} →{" "}
                      {peso(previewWalletBalance(form.to_wallet_id))}
                    </p>
                  )}
              </div>
            ) : (
              <label className="block text-sm font-medium">
                {form.type === "expense" ? "Paid from" : "Received in"}
                <select
                  required
                  value={form.wallet_id}
                  onChange={(event) =>
                    setField("wallet_id", event.target.value)
                  }
                  className={`w-full border rounded-xl p-3 mt-1 text-base ${inputBackground}`}
                >
                  {wallets.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {walletOptionLabel(wallet)}
                    </option>
                  ))}
                </select>
                {form.wallet_id && Number(form.amount) > 0 && (
                  <span className="transaction-preview mt-2 block rounded-xl border border-[#D5E1D8] p-3 text-sm">
                    {walletName(form.wallet_id)}:{" "}
                    {peso(walletBalance(form.wallet_id))} →{" "}
                    {peso(previewWalletBalance(form.wallet_id))}
                  </span>
                )}
              </label>
            )}

            {form.type === "expense" && (
              <label className="block text-sm font-medium">
                Category
                <select
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                  className={`w-full border rounded-xl p-3 mt-1 text-base ${inputBackground}`}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}

            {errorMessage && (
              <p className="text-red-600 text-sm">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-[#193B2D] text-white rounded-xl p-4 font-semibold disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId || editingTransferId
                  ? `Update ${editingTransferId ? "Transfer" : "Transaction"}`
                  : form.type === "transfer"
                    ? "Save Transfer"
                    : "Save Transaction"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
