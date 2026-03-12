import { useState, useEffect, useCallback } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().slice(0, 10);
const fmt = (n) =>
  `KES ${Number(n).toLocaleString("en-KE", { minimumFractionDigits: 2 })}`;

const LOW_STOCK_THRESHOLD = 5;

const SEED_PRODUCTS = [];
const SEED_SALES = [];

if (!localStorage.getItem("retailpro_wiped_v1")) {
  localStorage.removeItem("retailpro_products");
  localStorage.removeItem("retailpro_sales");
  localStorage.setItem("retailpro_wiped_v1", "true");
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function usePersistedState(key, fallback) {
  const [value, setValue] = useState(() => loadFromStorage(key, fallback));
  useEffect(() => {
    saveToStorage(key, value);
  }, [key, value]);
  return [value, setValue];
}

// ── tiny components ────────────────────────────────────────────────────────────
const Badge = ({ color, children }) => {
  const colors = {
    green: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    red: "bg-red-50 text-red-600 ring-1 ring-red-200",
    amber: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    blue: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    gray: "bg-stone-100 text-stone-500 ring-1 ring-stone-200",
  };
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colors[color] || colors.gray}`}
    >
      {children}
    </span>
  );
};

const Btn = ({
  onClick,
  children,
  variant = "primary",
  small,
  disabled,
  className = "",
}) => {
  const base =
    "rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 active:scale-95";
  const sizes = small ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm";
  const variants = {
    primary:
      "bg-[#1a3a2a] hover:bg-[#142e21] text-[#f0e6c8] focus:ring-[#1a3a2a] shadow-sm",
    danger:
      "bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 shadow-sm",
    ghost:
      "bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 focus:ring-stone-300",
    success:
      "bg-emerald-700 hover:bg-emerald-800 text-white focus:ring-emerald-600 shadow-sm",
    amber:
      "bg-amber-600 hover:bg-amber-700 text-white focus:ring-amber-500 shadow-sm",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes} ${variants[variant]} ${disabled ? "opacity-40 cursor-not-allowed" : ""} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-xs font-bold text-stone-500 uppercase tracking-widest">
        {label}
      </label>
    )}
    <input
      className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30 bg-stone-50 placeholder:text-stone-300 text-stone-800 transition-all"
      {...props}
    />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-xs font-bold text-stone-500 uppercase tracking-widest">
        {label}
      </label>
    )}
    <select
      className="border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/30 bg-stone-50 text-stone-800 transition-all"
      {...props}
    >
      {children}
    </select>
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-sm">
    <div
      className="bg-[#fdfaf5] rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden border border-stone-200/60"
      style={{ animation: "modalIn .2s ease" }}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-white">
        <h2 className="font-black text-stone-800 text-base tracking-tight">
          {title}
        </h2>
        <button
          onClick={onClose}
          className="text-stone-400 hover:text-stone-700 text-lg leading-none w-7 h-7 flex items-center justify-center rounded-lg hover:bg-stone-100 transition-all"
        >
          ✕
        </button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  </div>
);

const StatCard = ({ label, value, sub, color = "green", icon }) => {
  const schemes = {
    green: {
      bg: "bg-[#1a3a2a]",
      text: "text-[#f0e6c8]",
      sub: "text-[#a8c5b0]",
    },
    emerald: {
      bg: "bg-emerald-700",
      text: "text-emerald-50",
      sub: "text-emerald-200",
    },
    amber: { bg: "bg-amber-700", text: "text-amber-50", sub: "text-amber-200" },
    red: { bg: "bg-red-700", text: "text-red-50", sub: "text-red-200" },
    stone: { bg: "bg-stone-700", text: "text-stone-50", sub: "text-stone-300" },
  };
  const s = schemes[color] || schemes.green;
  return (
    <div
      className={`${s.bg} rounded-2xl p-5 shadow-md relative overflow-hidden`}
    >
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10 text-8xl leading-none select-none pointer-events-none">
        {icon}
      </div>
      <div className={`text-2xl mb-1 ${s.text}`}>{icon}</div>
      <div className={`text-2xl font-black tracking-tight ${s.text}`}>
        {value}
      </div>
      <div
        className={`text-xs font-semibold uppercase tracking-widest mt-0.5 ${s.sub}`}
      >
        {label}
      </div>
      {sub && <div className={`text-xs mt-0.5 ${s.sub}`}>{sub}</div>}
    </div>
  );
};

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [products, setProducts] = usePersistedState(
    "retailpro_products",
    SEED_PRODUCTS,
  );
  const [sales, setSales] = usePersistedState("retailpro_sales", SEED_SALES);
  const [tab, setTab] = useState("dashboard");
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const low = products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD);
    setNotifications(low);
  }, [products]);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "products", label: "Products", icon: "📦" },
    { id: "stock", label: "Stock", icon: "🏪" },
    { id: "sales", label: "Sale", icon: "🛒" },
    { id: "reports", label: "Reports", icon: "📈" },
  ];

  return (
    <div
      className="min-h-screen font-sans"
      style={{ background: "#f5f0e8", fontFamily: "'Georgia', serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
        .display-font { font-family: 'DM Serif Display', serif; }
        @keyframes modalIn { from{opacity:0;transform:translateY(12px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(12px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeUp   { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .toast-in { animation: toastIn .25s ease; }
        .fade-up  { animation: fadeUp  .3s ease; }
        ::-webkit-scrollbar { width:6px; height:6px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:#c9b99a; border-radius:99px; }
        .tab-pill:hover { background: rgba(26,58,42,0.07); }
        .row-hover:hover { background: rgba(245,240,232,0.6); }
      `}</style>

      {/* Top Nav */}
      <nav
        className="sticky top-0 z-40"
        style={{
          background: "#1a3a2a",
          boxShadow: "0 2px 16px rgba(26,58,42,0.18)",
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-5 h-16">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
              style={{ background: "rgba(240,230,200,0.15)" }}
            >
              🛍️
            </div>
            <div>
              <div className="display-font text-[#f0e6c8] text-lg leading-tight">
                RetailPro
              </div>
              <div className="text-[10px] text-[#8aaa94] uppercase tracking-widest leading-tight">
                JKUAT Student Centre
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTab("stock")}
              className="relative p-2 rounded-xl transition-all"
              style={{ background: "rgba(240,230,200,0.08)" }}
            >
              <span className="text-lg">🔔</span>
              {notifications.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-black">
                  {notifications.length}
                </span>
              )}
            </button>
            <div className="text-xs text-[#8aaa94] hidden sm:block">
              {new Date().toLocaleDateString("en-KE", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div
          className="max-w-7xl mx-auto flex px-5 gap-0.5 pb-0 overflow-x-auto"
          style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`tab-pill flex items-center gap-1.5 px-4 py-3 text-xs font-semibold uppercase tracking-widest border-b-2 transition-all whitespace-nowrap rounded-t-lg ${
                tab === t.id
                  ? "border-[#f0e6c8] text-[#f0e6c8]"
                  : "border-transparent text-[#7aa088] hover:text-[#c8d9cc]"
              }`}
            >
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold toast-in flex items-center gap-2 ${
            toast.type === "error" ? "bg-red-600 text-white" : "text-[#1a3a2a]"
          }`}
          style={
            toast.type !== "error"
              ? { background: "#f0e6c8", border: "1px solid #d4c499" }
              : {}
          }
        >
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      {/* Low stock banner */}
      {notifications.length > 0 && tab !== "reports" && (
        <div className="max-w-7xl mx-auto px-5 pt-4">
          <div
            className="rounded-2xl px-5 py-3.5 flex items-center gap-3"
            style={{ background: "#fef3c7", border: "1px solid #f59e0b40" }}
          >
            <span className="text-xl flex-shrink-0">⚠️</span>
            <div className="flex-1 text-sm text-amber-900">
              <strong>Low Stock:</strong>{" "}
              {notifications
                .map((p) => `${p.name} (${p.stock} left)`)
                .join(" · ")}
            </div>
            <button
              onClick={() => setTab("stock")}
              className="text-xs font-bold text-amber-800 underline underline-offset-2 whitespace-nowrap"
            >
              Manage →
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-5 py-7 fade-up">
        {tab === "dashboard" && <Dashboard products={products} sales={sales} />}
        {tab === "products" && (
          <Products
            products={products}
            setProducts={setProducts}
            showToast={showToast}
          />
        )}
        {tab === "stock" && (
          <StockManager
            products={products}
            setProducts={setProducts}
            showToast={showToast}
            notifications={notifications}
          />
        )}
        {tab === "sales" && (
          <SaleTerminal
            products={products}
            setProducts={setProducts}
            setSales={setSales}
            showToast={showToast}
          />
        )}
        {tab === "reports" && <Reports sales={sales} products={products} />}
      </main>
    </div>
  );
}

// ── Section Header ─────────────────────────────────────────────────────────
const PageTitle = ({ children, sub }) => (
  <div className="mb-6">
    <h1 className="display-font text-3xl text-stone-800 leading-tight">
      {children}
    </h1>
    {sub && <p className="text-sm text-stone-400 mt-0.5">{sub}</p>}
  </div>
);

const Card = ({ children, className = "", noPad }) => (
  <div
    className={`bg-white rounded-2xl border border-stone-100 shadow-sm ${noPad ? "" : "p-5"} ${className}`}
  >
    {children}
  </div>
);

const TableHead = ({ cols }) => (
  <thead>
    <tr style={{ background: "#f5f0e8" }}>
      {cols.map((h) => (
        <th
          key={h}
          className="text-left px-4 py-3 text-[10px] font-black text-stone-400 uppercase tracking-widest first:rounded-tl-xl last:rounded-tr-xl"
        >
          {h}
        </th>
      ))}
    </tr>
  </thead>
);

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function Dashboard({ products, sales }) {
  const todaySales = sales.filter((s) => s.date === today());
  const todayRevenue = todaySales.reduce((a, s) => a + s.total, 0);
  const totalStock = products.reduce((a, p) => a + p.stock, 0);
  const lowStock = products.filter(
    (p) => p.stock <= LOW_STOCK_THRESHOLD,
  ).length;

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekSales = sales.filter((s) => new Date(s.date) >= weekAgo);
  const weekRevenue = weekSales.reduce((a, s) => a + s.total, 0);

  const productSales = {};
  sales.forEach((s) =>
    s.items.forEach((it) => {
      productSales[it.productName] =
        (productSales[it.productName] || 0) + it.qty;
    }),
  );
  const best = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="space-y-6">
      <PageTitle
        sub={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"} — here's how the shop is doing`}
      >
        Dashboard Overview
      </PageTitle>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Today's Revenue"
          value={fmt(todayRevenue)}
          sub={`${todaySales.length} transactions`}
          color="green"
          icon="💰"
        />
        <StatCard
          label="Week Revenue"
          value={fmt(weekRevenue)}
          sub="Last 7 days"
          color="emerald"
          icon="📈"
        />
        <StatCard
          label="Total Stock"
          value={totalStock.toLocaleString()}
          sub="units in store"
          color="amber"
          icon="📦"
        />
        <StatCard
          label="Low Stock Items"
          value={lowStock}
          sub="need restocking"
          color={lowStock > 0 ? "red" : "emerald"}
          icon="⚠️"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h2 className="font-black text-stone-700 mb-4 flex items-center gap-2">
            <span>🏆</span> Best Selling Products
          </h2>
          {best.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-4xl mb-2">🛒</div>
              <p className="text-stone-400 text-sm">No sales recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {best.map(([name, qty], i) => (
                <div key={name} className="flex items-center gap-3">
                  <div className="text-xl w-8 text-center">
                    {medals[i] || `${i + 1}`}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-sm font-semibold text-stone-700">
                        {name}
                      </span>
                      <span className="text-xs font-bold text-[#1a3a2a]">
                        {qty} sold
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: "#f0ebe0" }}
                    >
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{
                          width: `${(qty / best[0][1]) * 100}%`,
                          background:
                            i === 0
                              ? "#1a3a2a"
                              : i === 1
                                ? "#4a7a5a"
                                : "#7aaa8a",
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-black text-stone-700 mb-4 flex items-center gap-2">
            <span>📦</span> Stock Levels
          </h2>
          {products.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-stone-400 text-sm">No products added yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold text-stone-700">
                      {p.name}
                    </span>
                    <span
                      className={`font-bold text-xs ${p.stock <= LOW_STOCK_THRESHOLD ? "text-red-600" : "text-emerald-700"}`}
                    >
                      {p.stock} {p.unit}
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{ background: "#f0ebe0" }}
                  >
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min((p.stock / 150) * 100, 100)}%`,
                        background:
                          p.stock <= LOW_STOCK_THRESHOLD
                            ? "#dc2626"
                            : p.stock <= 20
                              ? "#d97706"
                              : "#059669",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: "",
  category: "",
  price: "",
  stock: "",
  unit: "pcs",
};
const CATEGORIES = [
  "Beverages",
  "Bakery",
  "Dairy",
  "Snacks",
  "Stationery",
  "Cleaning",
  "Electronics",
  "Other",
];

function Products({ products, setProducts, showToast }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [confirmDel, setConfirmDel] = useState(null);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  );

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setModal("add");
  };
  const openEdit = (p) => {
    setForm({
      name: p.name,
      category: p.category,
      price: p.price,
      stock: p.stock,
      unit: p.unit,
    });
    setEditId(p.id);
    setModal("edit");
  };

  const save = () => {
    if (!form.name || !form.price || !form.stock)
      return showToast("Fill all required fields", "error");
    if (modal === "add") {
      setProducts((prev) => [
        ...prev,
        { id: uid(), ...form, price: +form.price, stock: +form.stock },
      ]);
      showToast("Product added!");
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editId
            ? { ...p, ...form, price: +form.price, stock: +form.stock }
            : p,
        ),
      );
      showToast("Product updated!");
    }
    setModal(null);
  };

  const del = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setConfirmDel(null);
    showToast("Product deleted.", "error");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4 justify-between">
        <PageTitle
          sub={`${products.length} product${products.length !== 1 ? "s" : ""} in catalogue`}
        >
          Products
        </PageTitle>
        <Btn onClick={openAdd} variant="primary">
          + Add Product
        </Btn>
      </div>

      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm">
          🔍
        </span>
        <input
          className="w-full border border-stone-200 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/20 bg-white placeholder:text-stone-300"
          placeholder="Search by name or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card noPad>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <TableHead
              cols={[
                "Product",
                "Category",
                "Price",
                "Stock",
                "Status",
                "Actions",
              ]}
            />
            <tbody className="divide-y divide-stone-50">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-stone-400">
                    <div className="text-4xl mb-2">📭</div>
                    {search
                      ? "No products match your search."
                      : "No products yet. Add your first one!"}
                  </td>
                </tr>
              )}
              {filtered.map((p) => (
                <tr key={p.id} className="row-hover transition-colors">
                  <td className="px-4 py-3.5 font-semibold text-stone-800">
                    {p.name}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#1a3a2a]">
                    {fmt(p.price)}
                  </td>
                  <td className="px-4 py-3.5 text-stone-700 font-semibold">
                    {p.stock}{" "}
                    <span className="text-stone-400 font-normal text-xs">
                      {p.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      color={
                        p.stock === 0
                          ? "red"
                          : p.stock <= LOW_STOCK_THRESHOLD
                            ? "amber"
                            : "green"
                      }
                    >
                      {p.stock === 0
                        ? "Out of stock"
                        : p.stock <= LOW_STOCK_THRESHOLD
                          ? "Low"
                          : "In stock"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex gap-2">
                      <Btn small variant="ghost" onClick={() => openEdit(p)}>
                        ✏️ Edit
                      </Btn>
                      <Btn
                        small
                        variant="danger"
                        onClick={() => setConfirmDel(p)}
                      >
                        🗑️
                      </Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {modal && (
        <Modal
          title={modal === "add" ? "Add New Product" : "Edit Product"}
          onClose={() => setModal(null)}
        >
          <div className="space-y-4">
            <Input
              label="Product Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Bottled Water 500ml"
            />
            <Select
              label="Category *"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="">Select category…</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Price (KES) *"
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0"
              />
              <Input
                label="Initial Stock *"
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="0"
              />
            </div>
            <Select
              label="Unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              {["pcs", "kg", "litres", "packets", "boxes", "dozens"].map(
                (u) => (
                  <option key={u}>{u}</option>
                ),
              )}
            </Select>
            <div className="flex gap-2 pt-2">
              <Btn
                variant="ghost"
                onClick={() => setModal(null)}
                className="flex-1"
              >
                Cancel
              </Btn>
              <Btn variant="primary" onClick={save} className="flex-1">
                {modal === "add" ? "Add Product" : "Save Changes"}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Modal title="Delete Product?" onClose={() => setConfirmDel(null)}>
          <div className="text-center py-2">
            <div className="text-5xl mb-3">🗑️</div>
            <p className="text-stone-600 mb-1">You're about to delete</p>
            <p className="font-black text-stone-800 text-lg mb-1">
              "{confirmDel.name}"
            </p>
            <p className="text-stone-400 text-xs mb-5">
              This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <Btn
                variant="ghost"
                onClick={() => setConfirmDel(null)}
                className="flex-1"
              >
                Cancel
              </Btn>
              <Btn
                variant="danger"
                onClick={() => del(confirmDel.id)}
                className="flex-1"
              >
                Yes, Delete
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── STOCK MANAGER ─────────────────────────────────────────────────────────────
function StockManager({ products, setProducts, showToast, notifications }) {
  const [modal, setModal] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [qty, setQty] = useState("");
  const [operation, setOperation] = useState("add");

  const openModal = (p, op) => {
    setSelectedProduct(p);
    setOperation(op);
    setQty("");
    setModal(true);
  };

  const applyStock = () => {
    const q = parseInt(qty);
    if (!q || q <= 0) return showToast("Enter a valid quantity", "error");
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== selectedProduct.id) return p;
        const newStock =
          operation === "add"
            ? p.stock + q
            : operation === "subtract"
              ? Math.max(0, p.stock - q)
              : q;
        return { ...p, stock: newStock };
      }),
    );
    showToast(
      `Stock ${operation === "add" ? "added" : operation === "subtract" ? "subtracted" : "updated"}!`,
    );
    setModal(null);
  };

  const opColors = { add: "success", subtract: "amber", set: "ghost" };
  const opLabels = { add: "➕ Add", subtract: "➖ Sub", set: "✏️ Set" };

  return (
    <div className="space-y-5">
      <PageTitle sub="Manage inventory levels across all your products">
        Stock Management
      </PageTitle>

      {notifications.length > 0 && (
        <div
          className="rounded-2xl p-4 border"
          style={{ background: "#fff5f5", borderColor: "#fecaca" }}
        >
          <h3 className="font-black text-red-700 mb-3 flex items-center gap-2">
            🚨 Needs Restocking
          </h3>
          <div className="grid gap-2">
            {notifications.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-red-100 shadow-sm"
              >
                <div>
                  <span className="font-semibold text-stone-800">{p.name}</span>
                  <span className="text-red-600 font-bold text-sm ml-2">
                    — only {p.stock} {p.unit} left
                  </span>
                </div>
                <Btn
                  small
                  variant="primary"
                  onClick={() => openModal(p, "add")}
                >
                  Restock
                </Btn>
              </div>
            ))}
          </div>
        </div>
      )}

      <Card noPad>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <TableHead
              cols={[
                "Product",
                "Category",
                "Current Stock",
                "Status",
                "Actions",
              ]}
            />
            <tbody className="divide-y divide-stone-50">
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-14 text-stone-400">
                    No products yet.
                  </td>
                </tr>
              )}
              {products.map((p) => (
                <tr key={p.id} className="row-hover transition-colors">
                  <td className="px-4 py-3.5 font-semibold text-stone-800">
                    {p.name}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`text-lg font-black ${p.stock <= LOW_STOCK_THRESHOLD ? "text-red-600" : "text-emerald-700"}`}
                    >
                      {p.stock}
                    </span>
                    <span className="text-stone-400 ml-1.5 text-xs">
                      {p.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      color={
                        p.stock === 0
                          ? "red"
                          : p.stock <= LOW_STOCK_THRESHOLD
                            ? "amber"
                            : "green"
                      }
                    >
                      {p.stock === 0
                        ? "Out of stock"
                        : p.stock <= LOW_STOCK_THRESHOLD
                          ? "Low Stock"
                          : "Good"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex gap-1.5">
                      {["add", "subtract", "set"].map((op) => (
                        <Btn
                          key={op}
                          small
                          variant={opColors[op]}
                          onClick={() => openModal(p, op)}
                        >
                          {opLabels[op]}
                        </Btn>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {modal && selectedProduct && (
        <Modal
          title={`${operation === "add" ? "Add Stock" : operation === "subtract" ? "Remove Stock" : "Set Stock"}`}
          onClose={() => setModal(null)}
        >
          <div className="space-y-4">
            <div
              className="rounded-xl p-3.5 flex items-center gap-3"
              style={{ background: "#f5f0e8" }}
            >
              <span className="text-2xl">📦</span>
              <div>
                <div className="font-bold text-stone-800">
                  {selectedProduct.name}
                </div>
                <div className="text-xs text-stone-500">
                  Current:{" "}
                  <strong>
                    {selectedProduct.stock} {selectedProduct.unit}
                  </strong>
                </div>
              </div>
            </div>
            <Input
              label={
                operation === "set"
                  ? "New Quantity"
                  : `Quantity to ${operation === "add" ? "Add" : "Remove"}`
              }
              type="number"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Enter quantity…"
              autoFocus
            />
            {qty && (
              <div
                className="rounded-xl p-3.5 text-sm"
                style={{ background: "#f0ede5", border: "1px solid #d4c499" }}
              >
                New stock will be:{" "}
                <strong className="text-[#1a3a2a]">
                  {operation === "add"
                    ? selectedProduct.stock + (parseInt(qty) || 0)
                    : operation === "subtract"
                      ? Math.max(
                          0,
                          selectedProduct.stock - (parseInt(qty) || 0),
                        )
                      : parseInt(qty) || 0}{" "}
                  {selectedProduct.unit}
                </strong>
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <Btn
                variant="ghost"
                onClick={() => setModal(null)}
                className="flex-1"
              >
                Cancel
              </Btn>
              <Btn variant="primary" onClick={applyStock} className="flex-1">
                Apply Change
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── SALE TERMINAL ──────────────────────────────────────────────────────────────
function SaleTerminal({ products, setProducts, setSales, showToast }) {
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [qty, setQty] = useState(1);
  const [receiptSale, setReceiptSale] = useState(null);

  const addToCart = () => {
    const p = products.find((x) => x.id === selectedProduct);
    if (!p) return showToast("Select a product", "error");
    if (qty <= 0) return showToast("Quantity must be > 0", "error");
    if (qty > p.stock)
      return showToast(`Only ${p.stock} ${p.unit} available`, "error");
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === p.id);
      if (existing)
        return prev.map((c) =>
          c.productId === p.id ? { ...c, qty: c.qty + qty } : c,
        );
      return [
        ...prev,
        {
          productId: p.id,
          productName: p.name,
          qty,
          price: p.price,
          unit: p.unit,
        },
      ];
    });
    setSelectedProduct("");
    setQty(1);
  };

  const removeItem = (id) =>
    setCart((prev) => prev.filter((c) => c.productId !== id));
  const updateQty = (id, newQty) =>
    setCart((prev) =>
      prev.map((c) => (c.productId === id ? { ...c, qty: newQty } : c)),
    );
  const total = cart.reduce((a, c) => a + c.price * c.qty, 0);

  const completeSale = () => {
    if (cart.length === 0) return showToast("Cart is empty", "error");
    setProducts((prev) =>
      prev.map((p) => {
        const item = cart.find((c) => c.productId === p.id);
        return item ? { ...p, stock: p.stock - item.qty } : p;
      }),
    );
    const sale = { id: uid(), date: today(), items: cart, total };
    setSales((prev) => [sale, ...prev]);
    setReceiptSale(sale);
    setCart([]);
    showToast("Sale completed! 🎉");
  };

  return (
    <div className="space-y-5">
      <PageTitle sub="Ring up items and complete transactions">
        Sale Terminal
      </PageTitle>

      <Card>
        <h2 className="font-black text-stone-700 mb-4">Add Item to Cart</h2>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <Select
              label="Product"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <option value="">Select a product…</option>
              {products
                .filter((p) => p.stock > 0)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {fmt(p.price)} ({p.stock} {p.unit} left)
                  </option>
                ))}
            </Select>
          </div>
          <div className="w-28">
            <Input
              label="Qty"
              type="number"
              value={qty}
              min={1}
              onChange={(e) => setQty(parseInt(e.target.value) || 1)}
            />
          </div>
          <Btn variant="primary" onClick={addToCart}>
            + Add to Cart
          </Btn>
        </div>
      </Card>

      <Card noPad>
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-black text-stone-700 flex items-center gap-2">
            🧺 Cart
            {cart.length > 0 && (
              <span className="text-xs font-bold bg-[#1a3a2a] text-[#f0e6c8] px-2 py-0.5 rounded-full">
                {cart.length}
              </span>
            )}
          </h2>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-16 text-stone-400">
            <div className="text-5xl mb-2">🧺</div>
            <p className="text-sm">Your cart is empty — add products above.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <TableHead
                  cols={["Product", "Unit Price", "Qty", "Subtotal", ""]}
                />
                <tbody className="divide-y divide-stone-50">
                  {cart.map((item) => (
                    <tr key={item.productId} className="row-hover">
                      <td className="px-4 py-3.5 font-semibold text-stone-800">
                        {item.productName}
                      </td>
                      <td className="px-4 py-3.5 text-stone-500">
                        {fmt(item.price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <input
                          type="number"
                          min={1}
                          value={item.qty}
                          onChange={(e) =>
                            updateQty(
                              item.productId,
                              parseInt(e.target.value) || 1,
                            )
                          }
                          className="w-16 border border-stone-200 rounded-lg px-2 py-1.5 text-center text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a2a]/20 bg-stone-50"
                        />
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#1a3a2a]">
                        {fmt(item.price * item.qty)}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-stone-300 hover:text-red-500 transition-colors text-lg w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ background: "#f5f0e8", borderTop: "1px solid #e8e0d0" }}
            >
              <div className="text-stone-600 text-sm">
                {cart.reduce((a, c) => a + c.qty, 0)} item
                {cart.reduce((a, c) => a + c.qty, 0) !== 1 ? "s" : ""}
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-stone-500 text-sm">Total: </span>
                  <span className="text-2xl font-black text-[#1a3a2a]">
                    {fmt(total)}
                  </span>
                </div>
                <Btn variant="primary" onClick={completeSale}>
                  ✅ Complete Sale
                </Btn>
              </div>
            </div>
          </>
        )}
      </Card>

      {receiptSale && (
        <Modal title="Sale Receipt" onClose={() => setReceiptSale(null)}>
          <div
            className="rounded-2xl p-5 text-sm space-y-3"
            style={{
              background: "#fdfaf5",
              border: "1px dashed #c9b99a",
              fontFamily: "'Courier New', monospace",
            }}
          >
            <div className="text-center">
              <div className="font-black text-stone-800 text-base tracking-tight">
                JKUAT Student Centre
              </div>
              <div className="text-stone-400 text-xs mt-0.5">
                {receiptSale.date}
              </div>
            </div>
            <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5">
              {receiptSale.items.map((it) => (
                <div
                  key={it.productId}
                  className="flex justify-between text-stone-700"
                >
                  <span>
                    {it.productName} × {it.qty}
                  </span>
                  <span className="font-semibold">
                    {fmt(it.price * it.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-stone-300 pt-3 flex justify-between font-black text-base">
              <span>TOTAL</span>
              <span className="text-[#1a3a2a]">{fmt(receiptSale.total)}</span>
            </div>
            <div className="text-center text-stone-400 text-xs pt-1">
              Asante sana! Thank you for shopping 🌿
            </div>
          </div>
          <Btn
            variant="primary"
            onClick={() => setReceiptSale(null)}
            className="w-full mt-4"
          >
            Done
          </Btn>
        </Modal>
      )}
    </div>
  );
}

// ── REPORTS ───────────────────────────────────────────────────────────────────
function Reports({ sales, products }) {
  const [period, setPeriod] = useState("daily");

  const now = new Date();
  const filterSales = () => {
    const cutoff = new Date();
    if (period === "daily") cutoff.setDate(now.getDate() - 1);
    else if (period === "weekly") cutoff.setDate(now.getDate() - 7);
    else if (period === "monthly") cutoff.setMonth(now.getMonth() - 1);
    else cutoff.setFullYear(now.getFullYear() - 1);
    return sales.filter((s) => new Date(s.date) >= cutoff);
  };

  const filtered = filterSales();
  const totalRevenue = filtered.reduce((a, s) => a + s.total, 0);
  const totalTransactions = filtered.length;

  const productSales = {};
  filtered.forEach((s) =>
    s.items.forEach((it) => {
      if (!productSales[it.productName])
        productSales[it.productName] = { qty: 0, revenue: 0 };
      productSales[it.productName].qty += it.qty;
      productSales[it.productName].revenue += it.price * it.qty;
    }),
  );
  const bestSellers = Object.entries(productSales).sort(
    (a, b) => b[1].revenue - a[1].revenue,
  );

  const byDate = {};
  filtered.forEach((s) => {
    byDate[s.date] = (byDate[s.date] || 0) + s.total;
  });
  const dailyData = Object.entries(byDate)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 10);

  const downloadCSV = () => {
    const rows = [
      ["Date", "Transactions", "Revenue (KES)"],
      ...dailyData.map(([d, rev]) => [
        d,
        filtered.filter((s) => s.date === d).length,
        rev.toFixed(2),
      ]),
      [],
      ["Product", "Units Sold", "Revenue (KES)"],
      ...bestSellers.map(([name, { qty, revenue }]) => [
        name,
        qty,
        revenue.toFixed(2),
      ]),
      [],
      ["Period", period.toUpperCase()],
      ["Total Revenue", totalRevenue.toFixed(2)],
      ["Total Transactions", totalTransactions],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-report-${period}-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadHTML = () => {
    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Sales Report</title>
<style>
body{font-family:'Georgia',serif;max-width:900px;margin:2rem auto;color:#1f2937;background:#fdfaf5;}
h1{color:#1a3a2a;font-size:2rem;} h2{color:#374151;border-bottom:2px solid #e5e7eb;padding-bottom:.5rem;}
table{width:100%;border-collapse:collapse;margin:1rem 0;}
th{background:#1a3a2a;color:#f0e6c8;padding:.6rem 1rem;text-align:left;}
td{padding:.6rem 1rem;border-bottom:1px solid #f3f4f6;}
tr:nth-child(even){background:#f9faf9;}
.stat{display:inline-block;background:#1a3a2a;color:#f0e6c8;border-radius:.75rem;padding:1rem 2rem;margin:.5rem;text-align:center;}
.stat-val{font-size:2rem;font-weight:900;}
</style></head><body>
<h1>🛍️ RetailPro — Sales Report</h1>
<p>Period: <strong>${period.toUpperCase()}</strong> &nbsp;|&nbsp; Generated: ${new Date().toLocaleString()}</p>
<div>
  <div class="stat"><div class="stat-val">KES ${totalRevenue.toLocaleString()}</div>Total Revenue</div>
  <div class="stat"><div class="stat-val">${totalTransactions}</div>Transactions</div>
  <div class="stat"><div class="stat-val">${bestSellers.length}</div>Products Sold</div>
</div>
<h2>Best Selling Products</h2>
<table><tr><th>Product</th><th>Units Sold</th><th>Revenue (KES)</th></tr>
${bestSellers.map(([n, { qty, revenue }]) => `<tr><td>${n}</td><td>${qty}</td><td>${revenue.toLocaleString()}</td></tr>`).join("")}
</table>
<h2>Daily Breakdown</h2>
<table><tr><th>Date</th><th>Transactions</th><th>Revenue (KES)</th></tr>
${dailyData.map(([d, rev]) => `<tr><td>${d}</td><td>${filtered.filter((s) => s.date === d).length}</td><td>${rev.toLocaleString()}</td></tr>`).join("")}
</table>
</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-report-${period}-${today()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4 justify-between">
        <PageTitle sub="Track revenue, products, and performance over time">
          Sales Reports
        </PageTitle>
        <div className="flex gap-2 flex-wrap">
          <Btn variant="ghost" onClick={downloadCSV}>
            ⬇️ CSV
          </Btn>
          <Btn variant="primary" onClick={downloadHTML}>
            ⬇️ HTML Report
          </Btn>
        </div>
      </div>

      {/* Period selector */}
      <div
        className="flex gap-2 flex-wrap p-1 rounded-2xl w-fit"
        style={{ background: "#ede8de" }}
      >
        {["daily", "weekly", "monthly", "yearly"].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-5 py-2 rounded-xl text-sm font-bold capitalize transition-all ${
              period === p
                ? "bg-[#1a3a2a] text-[#f0e6c8] shadow-md"
                : "text-stone-500 hover:text-stone-700"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard
          label="Total Revenue"
          value={fmt(totalRevenue)}
          color="green"
          icon="💰"
        />
        <StatCard
          label="Transactions"
          value={totalTransactions}
          color="emerald"
          icon="🧾"
        />
        <StatCard
          label="Products Sold"
          value={bestSellers.length}
          color="amber"
          icon="📦"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card noPad>
          <div className="px-5 py-4 border-b border-stone-100 font-black text-stone-700 flex items-center gap-2">
            🏆 Best Selling Products
          </div>
          {bestSellers.length === 0 ? (
            <div className="text-center py-14 text-stone-400">
              <div className="text-4xl mb-2">📊</div>
              No sales in this period.
            </div>
          ) : (
            <table className="w-full text-sm">
              <TableHead cols={["Product", "Units", "Revenue"]} />
              <tbody className="divide-y divide-stone-50">
                {bestSellers.map(([name, { qty, revenue }], i) => (
                  <tr key={name} className="row-hover">
                    <td className="px-4 py-3 font-semibold text-stone-800">
                      <span className="mr-2">{medals[i] || `#${i + 1}`}</span>
                      {name}
                    </td>
                    <td className="px-4 py-3 text-stone-500">{qty}</td>
                    <td className="px-4 py-3 font-bold text-[#1a3a2a]">
                      {fmt(revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card noPad>
          <div className="px-5 py-4 border-b border-stone-100 font-black text-stone-700 flex items-center gap-2">
            📅 Daily Breakdown
          </div>
          {dailyData.length === 0 ? (
            <div className="text-center py-14 text-stone-400">
              <div className="text-4xl mb-2">📅</div>
              No sales in this period.
            </div>
          ) : (
            <table className="w-full text-sm">
              <TableHead cols={["Date", "Transactions", "Revenue"]} />
              <tbody className="divide-y divide-stone-50">
                {dailyData.map(([date, rev]) => {
                  const txns = filtered.filter((s) => s.date === date).length;
                  return (
                    <tr key={date} className="row-hover">
                      <td className="px-4 py-3 font-semibold text-stone-700">
                        {date}
                      </td>
                      <td className="px-4 py-3 text-stone-500">{txns}</td>
                      <td className="px-4 py-3 font-bold text-emerald-700">
                        {fmt(rev)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  );
}
