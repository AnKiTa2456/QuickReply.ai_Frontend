import { NavLink, Route, Routes, Navigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import LibraryPage from "@/pages/LibraryPage";
import AddPaperPage from "@/pages/AddPaperPage";
import AnalyticsPage from "@/pages/AnalyticsPage";

const NAV_ITEMS = [
  { to: "/library", label: "Paper Library" },
  { to: "/add", label: "Add Paper" },
  { to: "/analytics", label: "Analytics" },
];

function App() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-6 py-4">
          <h1 className="text-lg font-semibold tracking-tight">Research Paper Tracker</h1>
          <nav className="flex gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/library" replace />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/add" element={<AddPaperPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
