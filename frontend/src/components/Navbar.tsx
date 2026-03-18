import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { meApi } from "../api/auth";

type CurrentUser = {
  user_id: number;
  username: string;
  role: string;
};

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const loadMe = async () => {
      if (!token) {
        setCurrentUser(null);
        return;
      }

      try {
        const res = await meApi();
        setCurrentUser(res.data);
      } catch {
        setCurrentUser(null);
      }
    };

    loadMe();
  }, [token]);

  const navItems = [
    { to: "/", label: "Challenges" },
    { to: "/scoreboard", label: "Scoreboard" },
    ...(currentUser?.role === "admin" ? [{ to: "/admin", label: "Admin" }] : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    setCurrentUser(null);
    setMenuOpen(false);
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-black/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10 text-sm font-bold text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.15)]">
              #
            </div>

            <div>
              <div className="text-lg font-bold tracking-wide text-white">SecureCTF</div>
              <div className="text-xs text-zinc-500">attack · defend · solve</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-4 py-2 text-sm transition ${
                  isActive(item.to)
                    ? "bg-blue-600 text-white"
                    : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {token ? (
              <>
                <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">
                  {currentUser ? `${currentUser.username} · ${currentUser.role}` : "Logged in"}
                </div>
                <button
                  onClick={handleLogout}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-200 transition hover:border-red-500/40 hover:text-red-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white transition hover:bg-blue-500"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 md:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        {menuOpen && (
          <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-3 md:hidden">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg px-4 py-3 text-sm transition ${
                    isActive(item.to)
                      ? "bg-blue-600 text-white"
                      : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-3 border-t border-zinc-800 pt-3">
              {token ? (
                <div className="space-y-2">
                  <div className="rounded-lg border border-zinc-800 bg-black px-4 py-3 text-sm text-zinc-400">
                    {currentUser ? `${currentUser.username} · ${currentUser.role}` : "Logged in"}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-left text-sm text-zinc-200 hover:border-red-500/40 hover:text-red-300"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-blue-600 px-4 py-3 text-sm text-white hover:bg-blue-500"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}