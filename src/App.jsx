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
} from "lucide-react";

function App() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState("expense");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [editingTransaction, setEditingTransaction] = useState(null);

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
    };

    setTransactions((prev) => [formattedTransaction, ...prev]);

    setName("");
    setAmount("");
    setCategory("Food");
    setType("expense");
    setShowForm(false);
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
    };

    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === editingTransaction.id
          ? formattedTransaction
          : transaction,
      ),
    );

    setEditingTransaction(null);
    setName("");
    setAmount("");
    setCategory("Food");
    setType("expense");
    setShowForm(false);
  }

  if (checkingAuth) {
    return <div className="p-8">Loading Penny...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-[#F5F6F2] text-[#193B2D] pb-24">
      <header className="flex justify-between items-center px-6 py-5">
        <div>
          <p className="text-sm text-gray-500">Welcome back,</p>
          <h1 className="text-2xl font-bold">Penny.</h1>
        </div>
        <div className="bg-[#193B2D] p-3 rounded-full text-white">
          <Wallet size={22} />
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

        <section className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Recent Transactions</h3>
          </div>

          {errorMessage && (
            <p className="text-red-600 text-sm mb-3">{errorMessage}</p>
          )}

          <div className="space-y-3">
            {loadingTransactions ? (
              <p className="text-gray-500 text-center py-6">
                Loading transactions...
              </p>
            ) : transactions.length === 0 ? (
              <p className="text-gray-500 text-center py-6">
                No transactions yet. Add your first one!
              </p>
            ) : (
              transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="bg-white rounded-2xl p-4 flex justify-between items-center shadow-sm"
                >
                  <div>
                    <p className="font-semibold">{transaction.name}</p>
                    <p className="text-sm text-gray-500">
                      {transaction.category}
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
        </section>

        <button
          onClick={() => {
            setEditingTransaction(null);
            setName("");
            setAmount("");
            setCategory("Food");
            setType("expense");
            setShowForm(true);
          }}
          className="fixed bottom-24 right-6 bg-[#193B2D] text-white p-4 rounded-full shadow-xl"
        >
          <Plus size={26} />
        </button>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around py-4">
        <Home />
        <Receipt />
        <PieChart />
        <Settings />
      </nav>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-50">
          <form
            onSubmit={editingTransaction ? updateTransaction : addTransaction}
            className="bg-white w-full max-w-lg rounded-t-3xl p-6 space-y-5"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {editingTransaction ? "Edit Transaction" : "New Transaction"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingTransaction(null);
                  setName("");
                  setAmount("");
                  setCategory("Food");
                  setType("expense");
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
