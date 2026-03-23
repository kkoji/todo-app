"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useSpring, useTransform } from "framer-motion";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

function ProgressRing({ total, completed }: { total: number; completed: number }) {
  const pct = total === 0 ? 0 : completed / total;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const spring = useSpring(pct, { stiffness: 80, damping: 20 });
  const dashOffset = useTransform(spring, (v) => circumference * (1 - v));

  useEffect(() => { spring.set(pct); }, [pct, spring]);

  return (
    <svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r={radius} fill="none" stroke="#e0e7ff" strokeWidth="5" />
      <motion.circle
        cx="26" cy="26" r={radius}
        fill="none"
        stroke="url(#grad)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        transform="rotate(-90 26 26)"
        style={{ strokeDashoffset: dashOffset }}
      />
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
      </defs>
      <text x="26" y="31" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6366f1">
        {total === 0 ? "–" : `${Math.round(pct * 100)}%`}
      </text>
    </svg>
  );
}

function Checkbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <motion.button
      onClick={onChange}
      whileTap={{ scale: 0.8 }}
      className="relative flex-shrink-0 w-6 h-6 rounded-full border-2 border-indigo-300 focus:outline-none"
      style={{ background: checked ? "linear-gradient(135deg,#818cf8,#c084fc)" : "white",
               borderColor: checked ? "transparent" : undefined }}
      aria-checked={checked}
      role="checkbox"
    >
      <AnimatePresence>
        {checked && (
          <motion.svg
            key="check"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="absolute inset-0 m-auto"
            width="12" height="12" viewBox="0 0 12 12" fill="none"
          >
            <motion.path
              d="M2 6l3 3 5-5"
              stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25 }}
            />
          </motion.svg>
        )}
      </AnimatePresence>
      {!checked && (
        <motion.div
          className="absolute inset-0 rounded-full"
          whileHover={{ boxShadow: "0 0 0 4px rgba(129,140,248,0.2)" }}
        />
      )}
    </motion.button>
  );
}

const filterLabels: { key: Filter; label: string; emoji: string }[] = [
  { key: "all", label: "すべて", emoji: "📋" },
  { key: "active", label: "未完了", emoji: "⚡" },
  { key: "completed", label: "完了済み", emoji: "✅" },
];

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [justCompleted, setJustCompleted] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
  };

  const toggleTodo = (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (todo && !todo.completed) {
      setJustCompleted(id);
      setTimeout(() => setJustCompleted(null), 600);
    }
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const commitEdit = (id: string) => {
    const text = editText.trim();
    if (text) setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, text } : t)));
    setEditingId(null);
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;
  const allDone = todos.length > 0 && activeCount === 0;

  return (
    <div className="min-h-screen bg-[#f0f4ff] dark:bg-[#0f172a] flex flex-col items-center py-12 px-4">
      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-200 dark:bg-indigo-900 opacity-40 blur-3xl" />
        <div className="absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-purple-200 dark:bg-purple-900 opacity-40 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-72 h-72 rounded-full bg-pink-200 dark:bg-pink-900 opacity-30 blur-3xl" />
      </div>

      <div className="w-full max-w-md">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 relative"
        >
          <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent tracking-tight">
            My Todos
          </h1>
          <p className="text-sm text-indigo-400 mt-1">今日もひとつずつ、着実に。</p>
          <motion.button
            onClick={toggleTheme}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="absolute right-0 top-1 w-9 h-9 rounded-full bg-white/80 dark:bg-slate-700 border border-indigo-100 dark:border-slate-600 shadow-sm flex items-center justify-center text-lg"
            title={isDark ? "ライトモードに切り替え" : "ダークモードに切り替え"}
          >
            {isDark ? "☀️" : "🌙"}
          </motion.button>
        </motion.div>

        {/* Stats card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 dark:bg-slate-800 backdrop-blur-sm rounded-2xl p-4 mb-4 shadow-sm border border-white dark:border-slate-700 flex items-center gap-4"
        >
          <ProgressRing total={todos.length} completed={completedCount} />
          <div className="flex-1 grid grid-cols-2 gap-2">
            <div className="bg-indigo-50 dark:bg-indigo-900/40 rounded-xl p-2 text-center">
              <div className="text-xl font-bold text-indigo-600 dark:text-indigo-300">{activeCount}</div>
              <div className="text-xs text-indigo-400 dark:text-indigo-400">未完了</div>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/40 rounded-xl p-2 text-center">
              <div className="text-xl font-bold text-purple-600 dark:text-purple-300">{completedCount}</div>
              <div className="text-xs text-purple-400 dark:text-purple-400">完了済み</div>
            </div>
          </div>
          <AnimatePresence>
            {allDone && (
              <motion.div
                key="party"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="text-3xl"
              >
                🎉
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex gap-2 mb-4"
        >
          <input
            className="flex-1 rounded-2xl border-2 border-indigo-100 dark:border-slate-600 bg-white/90 dark:bg-slate-800 px-4 py-3 text-gray-800 dark:text-slate-100 shadow-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900 transition placeholder:text-indigo-200 dark:placeholder:text-slate-500 font-medium"
            placeholder="新しいタスクを入力..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && addTodo()}
          />
          <motion.button
            onClick={addTodo}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            className="rounded-2xl px-5 py-3 font-bold text-white shadow-md"
            style={{ background: "linear-gradient(135deg,#818cf8,#c084fc)" }}
          >
            + 追加
          </motion.button>
        </motion.div>

        {/* Filter tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex gap-1 mb-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-1 shadow-sm border border-white dark:border-slate-700"
        >
          {filterLabels.map(({ key, label, emoji }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`relative flex-1 rounded-xl py-2 text-sm font-semibold transition-colors ${filter !== key ? "text-slate-400 dark:text-slate-500" : "text-white"}`}
            >
              {filter === key && (
                <motion.div
                  layoutId="filter-pill"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "linear-gradient(135deg,#818cf8,#c084fc)" }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{emoji} {label}</span>
            </button>
          ))}
        </motion.div>

        {/* Todo list */}
        <div className="space-y-2">
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.length === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="text-center py-12 text-indigo-300 dark:text-slate-500"
              >
                <div className="text-4xl mb-2">
                  {filter === "completed" ? "📭" : filter === "active" ? "✨" : "📝"}
                </div>
                <div className="text-sm font-medium">
                  {filter === "completed" ? "完了したタスクはありません" :
                   filter === "active" ? "未完了タスクはありません" :
                   "タスクを追加してみましょう"}
                </div>
              </motion.div>
            )}

            {filtered.map((todo) => (
              <motion.li
                key={todo.id}
                layout
                initial={{ opacity: 0, x: -20, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                className="group flex items-center gap-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/80 dark:border-slate-700/80 relative overflow-hidden"
              >
                {/* completion flash */}
                <AnimatePresence>
                  {justCompleted === todo.id && (
                    <motion.div
                      key="flash"
                      initial={{ opacity: 0.6 }}
                      animate={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 rounded-2xl pointer-events-none"
                      style={{ background: "linear-gradient(135deg,#c7d2fe,#e9d5ff)" }}
                    />
                  )}
                </AnimatePresence>

                <Checkbox checked={todo.completed} onChange={() => toggleTodo(todo.id)} />

                {editingId === todo.id ? (
                  <input
                    autoFocus
                    className="flex-1 rounded-xl border-2 border-indigo-200 dark:border-slate-500 px-2 py-1 text-sm text-gray-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-300 bg-indigo-50 dark:bg-slate-700"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitEdit(todo.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    onBlur={() => commitEdit(todo.id)}
                  />
                ) : (
                  <motion.span
                    layout
                    onDoubleClick={() => startEdit(todo)}
                    className={`flex-1 text-sm font-medium cursor-text select-none transition-colors ${
                      todo.completed ? "text-gray-300 dark:text-slate-500" : "text-gray-700 dark:text-slate-200"
                    }`}
                    animate={{ textDecoration: todo.completed ? "line-through" : "none" }}
                  >
                    {todo.text}
                  </motion.span>
                )}

                {/* action buttons */}
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  whileHover={{}}
                  className="flex gap-1 overflow-hidden"
                  style={{ opacity: 0 }}
                  variants={{ visible: { opacity: 1, width: "auto" } }}
                >
                </motion.div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => startEdit(todo)}
                    className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-slate-700 text-indigo-400 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-slate-600 hover:text-indigo-600 flex items-center justify-center text-xs transition-colors"
                    title="編集"
                  >
                    ✏️
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => deleteTodo(todo.id)}
                    className="w-7 h-7 rounded-lg bg-red-50 dark:bg-slate-700 text-red-300 dark:text-red-400 hover:bg-red-100 dark:hover:bg-slate-600 hover:text-red-500 flex items-center justify-center text-xs transition-colors"
                    title="削除"
                  >
                    🗑️
                  </motion.button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <AnimatePresence>
          {todos.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-between items-center mt-4 px-1 text-xs text-indigo-300 dark:text-slate-500"
            >
              <span>{activeCount} 件残っています</span>
              {completedCount > 0 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={clearCompleted}
                  className="text-purple-400 hover:text-red-400 font-semibold transition-colors"
                >
                  完了済みをまとめて削除
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
