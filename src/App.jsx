import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import Auth from "./Auth";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Home,
  Receipt,
  PieChart,
  Settings,
  X,
  Pencil,
  LogOut,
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

function App() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [transactions, setTransactions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const transactionsPerPage = 5;

  const [searchTerm, setSearchTerm] = useState("");
  const [transactionFilter, setTransactionFilter] = useState("all");

  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState("expense");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");

  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [editingTransaction, setEditingTransaction] = useState(null);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesFilter =
      transactionFilter === "all" ||
      (transactionFilter === "income" && transaction.amount > 0) ||
      (transactionFilter === "expense" && transaction.amount < 0);

    return matchesSearch && matchesFilter;
  });

  useEffect(() => {
    const totalPages = Math.max(
      1,
      Math.ceil(filteredTransactions.length / transactionsPerPage),
    );

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [filteredTransactions.length, currentPage]);

  useEffect(() => {
    async function getSession() {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setCheckingAuth(false);
    }

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function fetchTransactions() {
      if (!session) {
        setTransactions([]);
        setLoadingTransactions(false);
        return;
      }

      setLoadingTransactions(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setErrorMessage(error.message);
      } else {
        const formattedTransactions = data.map((transaction) => ({
          id: transaction.id,
          name: transaction.name,
          category: transaction.category,
          amount:
            transaction.type === "income"
              ? Number(transaction.amount)
              : -Number(transaction.amount),
          transaction_date: transaction.transaction_date,
        }));

        setTransactions(formattedTransactions);
      }

      setLoadingTransactions(false);
    }

    fetchTransactions();
  }, [session]);

  const income = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const balance = income - expenses;

  const categoryData = transactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((categories, transaction) => {
      const category = transaction.category;
      const amount = Math.abs(transaction.amount);

      const existingCategory = categories.find(
        (item) => item.name === category,
      );

      if (existingCategory) {
        existingCategory.amount += amount;
      } else {
        categories.push({
          name: category,
          amount: amount,
        });
      }

      return categories;
    }, []);

  const incomeExpenseData = [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
  ];

  const chartColors = [
    "#193B2D",
    "#4F8065",
    "#91B99E",
    "#C3D9C8",
    "#E5B567",
    "#D98B73",
    "#8296A8",
  ];

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / transactionsPerPage),
  );

  const startIndex = (currentPage - 1) * transactionsPerPage;

  const currentTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + transactionsPerPage,
  );

  function resetForm() {
    setEditingTransaction(null);
    setName("");
    setAmount("");
    setCategory("Food");
    setType("expense");
    setTransactionDate(new Date().toLocaleDateString("en-CA"));
    setShowForm(false);
  }

  async function addTransaction(e) {
    e.preventDefault();

    const value = Number(amount);

    if (!name.trim() || !Number.isFinite(value) || value <= 0) {
      return;
    }

    setErrorMessage("");

    const newTransaction = {
      user_id: session.user.id,
      name: name.trim(),
      category: type === "income" ? "Income" : category,
      type: type,
      amount: value,
      transaction_date: transactionDate,
    };

    const { data, error } = await supabase
      .from("transactions")
      .insert([newTransaction])
      .select()
      .single();

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const formattedTransaction = {
      id: data.id,
      name: data.name,
      category: data.category,
      amount:
        data.type === "income" ? Number(data.amount) : -Number(data.amount),
      transaction_date: data.transaction_date,
    };

    setTransactions((prev) => [formattedTransaction, ...prev]);
    resetForm();
  }

  async function deleteTransaction(id) {
    setErrorMessage("");

    const { error } = await supabase.from("transactions").delete().eq("id", id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setTransactions((prev) =>
      prev.filter((transaction) => transaction.id !== id),
    );
  }

  function startEditing(transaction) {
    setEditingTransaction(transaction);

    setName(transaction.name);
    setCategory(transaction.category);

    setType(transaction.amount > 0 ? "income" : "expense");
    setAmount(Math.abs(transaction.amount).toString());

    setTransactionDate(transaction.transaction_date);

    setShowForm(true);
  }

  async function updateTransaction(e) {
    e.preventDefault();

    const value = Number(amount);

    if (!name.trim() || !Number.isFinite(value) || value <= 0) {
      return;
    }

    setErrorMessage("");

    const updatedTransaction = {
      name: name.trim(),
      category: type === "income" ? "Income" : category,
      type: type,
      amount: value,
      transaction_date: transactionDate,
    };

    const { error } = await supabase
      .from("transactions")
      .update(updatedTransaction)
      .eq("id", editingTransaction.id);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const formattedTransaction = {
      id: editingTransaction.id,
      name: updatedTransaction.name,
      category: updatedTransaction.category,
      amount: type === "income" ? value : -value,
      transaction_date: updatedTransaction.transaction_date,
    };

    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === editingTransaction.id
          ? formattedTransaction
          : transaction,
      ),
    );

    resetForm();
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setErrorMessage(error.message);
    }
  }

  if (checkingAuth) {
    return <div className="p-8">Loading Penny...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-[#F5F6F2] text-[#193B2D] pb-44">
      <header className="max-w-lg mx-auto flex justify-between items-center px-6 py-5">
        <div>
          <p className="text-sm text-gray-500">Welcome back,</p>
          <h1 className="text-2xl font-bold">Penny.</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#193B2D] p-3 rounded-full text-white">
            <Wallet size={22} />
          </div>

          <button
            onClick={handleLogout}
            className="p-3 rounded-full bg-white text-gray-600 hover:text-red-500"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="px-5 max-w-lg mx-auto">
        <section className="bg-[#193B2D] text-white rounded-3xl p-6 shadow-lg">
          <p className="text-sm text-gray-300">Available Balance</p>
          <h2 className="text-4xl font-bold mt-2">
            ₱
            {balance.toLocaleString("en-PH", {
              minimumFractionDigits: 2,
            })}
          </h2>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <div>
              <div className="flex items-center gap-2 text-green-300 text-sm">
                <TrendingUp size={16} /> Income
              </div>
              <p className="text-xl font-semibold mt-1">
                ₱{income.toLocaleString("en-PH")}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-red-300 text-sm">
                <TrendingDown size={16} /> Expenses
              </div>
              <p className="text-xl font-semibold mt-1">
                ₱{expenses.toLocaleString("en-PH")}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-5">
          <h3 className="text-lg font-bold">Financial Analytics</h3>

          {/* Spending by Category */}
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <h4 className="font-semibold mb-2">Spending by Category</h4>

            {categoryData.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-10">
                No expense data available yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <RechartsPieChart>
                  <Pie
                    data={categoryData}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) =>
                      `₱${Number(value).toLocaleString("en-PH")}`
                    }
                  />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4 space-y-4">
            <h3 className="text-lg font-bold">Recent Transactions</h3>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search transactions..."
              className="w-full bg-white rounded-xl p-3 border border-gray-200 outline-none focus:border-[#193B2D]"
            />

            <div className="flex gap-2">
              {["all", "income", "expense"].map((filter) => (
                <button
                  key={filter}
                  onClick={() => {
                    setTransactionFilter(filter);
                    setCurrentPage(1);
                  }}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold capitalize ${
                    transactionFilter === filter
                      ? "bg-[#193B2D] text-white"
                      : "bg-white text-gray-500"
                  }`}
                >
                  {filter === "all" ? "All" : filter}
                </button>
              ))}
            </div>
          </div>

          {errorMessage && (
            <p className="text-red-600 text-sm mb-3">{errorMessage}</p>
          )}

          <div className="space-y-3">
            {loadingTransactions ? (
              <p className="text-gray-500 text-center py-6">
                Loading transactions...
              </p>
            ) : filteredTransactions.length === 0 ? (
              <p className="text-gray-500 text-center py-6">
                No transactions yet. Add your first one!
              </p>
            ) : (
              currentTransactions.map((transaction, index) => (
                <div
                  key={transaction.id}
                  className={`rounded-4xl p-4 flex justify-between items-center shadow-md border ${
                    index % 2 === 1 ? "bg-[#EAF3ED]" : "bg-white"
                  }`}
                >
                  <div>
                    <p className="font-bold">{transaction.name}</p>
                    <p className="text-sm text-gray-500">
                      {transaction.category}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {transaction.transaction_date}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p
                      className={`font-bold ${
                        transaction.amount > 0
                          ? "text-green-600"
                          : "text-gray-800"
                      }`}
                    >
                      {transaction.amount > 0 ? "+" : "-"}₱
                      {Math.abs(transaction.amount).toLocaleString("en-PH")}
                    </p>

                    <button
                      onClick={() => startEditing(transaction)}
                      className="text-blue-500 hover:text-blue-700 p-2"
                      title="Edit transaction"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => deleteTransaction(transaction.id)}
                      className="text-red-500 hover:text-red-700 p-2"
                      title="Delete transaction"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          {filteredTransactions.length > 0 && (
            <div className="flex justify-between items-center mt-5">
              <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-xl bg-white text-[#193B2D] font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <p className="text-sm text-gray-500">
                Page {currentPage} of {totalPages}
              </p>

              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-xl bg-[#193B2D] text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </section>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="fixed bottom-28 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[#193B2D] text-white px-6 py-4 rounded-full shadow-xl font-semibold hover:bg-[#24513D] transition"
        >
          <Plus size={26} />
        </button>
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border-t border-gray-100 flex justify-around py-4">
        <button className="text-[#193B2D] p-2">
          <Home size={23} />
        </button>

        <button className="text-gray-400 p-2">
          <Receipt size={23} />
        </button>

        <button className="text-gray-400 p-2">
          <PieChart size={23} />
        </button>

        <button className="text-gray-400 p-2">
          <Settings size={23} />
        </button>
      </nav>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-50">
          <form
            onSubmit={editingTransaction ? updateTransaction : addTransaction}
            className="bg-white w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl p-6 space-y-5"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {editingTransaction ? "Edit Transaction" : "New Transaction"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingTransaction(null);
                  resetForm();
                }}
              >
                <X />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType("expense")}
                className={`p-3 rounded-xl font-semibold ${
                  type === "expense" ? "bg-[#193B2D] text-white" : "bg-gray-100"
                }`}
              >
                Expense
              </button>

              <button
                type="button"
                onClick={() => setType("income")}
                className={`p-3 rounded-xl font-semibold ${
                  type === "income" ? "bg-[#193B2D] text-white" : "bg-gray-100"
                }`}
              >
                Income
              </button>
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Lunch"
                className="w-full border rounded-xl p-3 mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Transaction Date</label>
              <input
                required
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full border rounded-xl p-3 mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Amount (₱)</label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full border rounded-xl p-3 mt-1"
              />
            </div>

            {type === "expense" && (
              <div>
                <label className="text-sm font-medium">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-1 bg-white"
                >
                  <option>Food</option>
                  <option>Transportation</option>
                  <option>Shopping</option>
                  <option>Entertainment</option>
                  <option>Bills</option>
                  <option>Education</option>
                  <option>Health</option>
                  <option>Other</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#193B2D] text-white rounded-xl p-4 font-semibold"
            >
              {editingTransaction ? "Update Transaction" : "Save Transaction"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
