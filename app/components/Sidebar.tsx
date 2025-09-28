"use client";

type SectionKey = "insights" | "add" | "transactions" | "categories" | "profile";

interface SidebarProps {
  active: SectionKey;
  onChange: (section: SectionKey) => void;
}

export default function Sidebar({ active, onChange }: SidebarProps) {


  return (
    <aside className="hidden sm:block w-56 border-r border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] h-full overflow-y-auto">
      <nav className="p-3">
        <button
          onClick={() => onChange("insights")}
          className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 rounded ${
            active === "insights"
              ? "text-[var(--primary)] dark:text-[var(--primary)]"
              : "text-[var(--text-primary)] dark:text-[var(--text-primary)]"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Insights
        </button>
        <button
          onClick={() => onChange("add")}
          className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 rounded mt-1 ${
            active === "add"
              ? "text-[var(--primary)] dark:text-[var(--primary)]"
              : "text-[var(--text-primary)] dark:text-[var(--text-primary)]"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Transaction
        </button>
        <button
          onClick={() => onChange("transactions")}
          className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 rounded mt-1 ${
            active === "transactions"
              ? "text-[var(--primary)] dark:text-[var(--primary)]"
              : "text-[var(--text-primary)] dark:text-[var(--text-primary)]"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Transactions
        </button>
        <button
          onClick={() => onChange("categories")}
          className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 rounded mt-1 ${
            active === "categories"
              ? "text-[var(--primary)] dark:text-[var(--primary)]"
              : "text-[var(--text-primary)] dark:text-[var(--text-primary)]"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          Categories
        </button>
        <button
          onClick={() => onChange("profile")}
          className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 rounded mt-1 ${
            active === "profile"
              ? "text-[var(--primary)] dark:text-[var(--primary)]"
              : "text-[var(--text-primary)] dark:text-[var(--text-primary)]"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          Profile
        </button>

      </nav>
    </aside>
  );
}


