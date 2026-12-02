import React, { useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { resolveAvatarUrl } from "@/api/memberProfileApi";
import { useBorrowCart } from "@/context/BorrowCartContext";
import NotificationBell from "@/components/common/NotificationBell";

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useBorrowCart();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const kbdRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleFocus = () => {
    if (kbdRef.current) {
      kbdRef.current.classList.add("border-primary", "text-primary");
    }
  };

  const handleBlur = () => {
    if (kbdRef.current) {
      kbdRef.current.classList.remove("border-primary", "text-primary");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* TopNavBar */}
      <header className="fixed top-0 w-full h-[72px] bg-background border-b border-border z-50">
        <div className="flex justify-between items-center px-6 lg:px-16 max-w-7xl mx-auto w-full h-full gap-6">
          {/* Brand */}
          <Link to="/home" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-primary/20 rounded flex items-center justify-center text-primary">
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                book_2
              </span>
            </div>
            <span className="text-xl md:text-2xl font-bold text-primary whitespace-nowrap font-serif">
              Library System
            </span>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl relative group hidden md:block">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-muted-foreground">
              <span className="material-symbols-outlined">search</span>
            </div>
            <input
              ref={searchInputRef}
              onFocus={handleFocus}
              onBlur={handleBlur}
              type="text"
              placeholder="Search books, authors, ISBN, categories..."
              className="w-full h-[48px] pl-12 pr-20 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <kbd
                ref={kbdRef}
                className="px-2 py-1 bg-background text-xs rounded border border-border text-muted-foreground font-mono transition-colors"
              >
                Ctrl + K
              </kbd>
            </div>
          </div>

          {/* Trailing Actions & Profile */}
          <div className="flex items-center gap-6 shrink-0">
            <div className="flex items-center gap-2">
              <NotificationBell />
              <Link
                to="/favorites"
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors group"
              >
                <span className="material-symbols-outlined text-muted-foreground group-hover:text-primary">
                  favorite
                </span>
              </Link>
              <button className="w-10 h-10 hidden sm:flex items-center justify-center rounded-full hover:bg-muted transition-colors group">
                <span className="material-symbols-outlined text-muted-foreground group-hover:text-primary">
                  book_2
                </span>
              </button>
              <Link
                to="/borrow-request"
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors relative group block lg:hidden"
              >
                <span className="material-symbols-outlined text-muted-foreground group-hover:text-primary">
                  shopping_bag
                </span>
                {cart?.length > 0 && (
                  <span className="absolute top-2 right-2 flex items-center justify-center w-3 h-3 bg-primary text-[9px] font-bold text-primary-foreground rounded-full border-2 border-background">
                    {cart.length}
                  </span>
                )}
              </Link>
            </div>

            <div className="h-8 w-[1px] bg-border mx-1 hidden sm:block"></div>

            <button
              onClick={handleLogout}
              className="text-xs font-bold text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-md hover:bg-destructive/10"
            >
              Logout
            </button>

            <Link
              to="/profile"
              className="flex items-center gap-3 group"
              aria-label="Open member profile"
            >
              <div className="text-right hidden xl:block">
                <p className="text-sm font-bold text-foreground">
                  {user?.fullName || user?.email || "Guest"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user?.role || "Not signed in"}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full border border-border bg-muted flex items-center justify-center text-sm font-bold text-primary overflow-hidden">
                {user?.avatarUrl ? (
                  <img
                    src={resolveAvatarUrl(user.avatarUrl)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (user?.fullName || user?.email || "?")[0].toUpperCase()
                )}
              </div>
              <span className="material-symbols-outlined text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-y-0.5">
                expand_more
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Sub-navigation Bar */}
      <nav className="fixed top-[72px] w-full bg-background border-b border-border z-40 h-[48px] overflow-x-auto">
        <div className="flex items-center px-6 lg:px-16 max-w-7xl mx-auto h-full gap-8 min-w-max">
          <NavLink
            to="/home"
            className={({ isActive }) =>
              `${isActive ? "text-primary font-bold border-b-2 border-primary" : "text-muted-foreground font-medium"} pb-1 text-sm hover:text-primary transition-colors duration-200 h-full flex items-center mt-1`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/book"
            className={({ isActive }) =>
              `${isActive ? "text-primary font-bold border-b-2 border-primary" : "text-muted-foreground font-medium"} pb-1 text-sm hover:text-primary transition-colors duration-200 h-full flex items-center mt-1`
            }
          >
            Book
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `${isActive ? "text-primary font-bold border-b-2 border-primary" : "text-muted-foreground font-medium"} pb-1 text-sm hover:text-primary transition-colors duration-200 h-full flex items-center mt-1`
            }
          >
            History
          </NavLink>
          <NavLink
            to="/my-library"
            className={({ isActive }) =>
              `${isActive ? "text-primary font-bold border-b-2 border-primary" : "text-muted-foreground font-medium"} pb-1 text-sm hover:text-primary transition-colors duration-200 h-full flex items-center mt-1`
            }
          >
            Reservation
          </NavLink>

          <NavLink
            to="/borrow-request"
            className={({ isActive }) =>
              `${isActive ? "text-primary font-bold border-b-2 border-primary" : "text-muted-foreground font-medium"} pb-1 text-sm hover:text-primary transition-colors duration-200 h-full flex items-center mt-1 gap-2 relative`
            }
          >
            <div className="relative hidden lg:flex items-center">
              <span className="material-symbols-outlined text-[20px]">
                shopping_bag
              </span>
              {cart?.length > 0 && (
                <span className="absolute -top-1 -right-1.5 flex items-center justify-center w-3 h-3 bg-primary text-[9px] font-bold text-primary-foreground rounded-full border border-background">
                  {cart.length}
                </span>
              )}
            </div>
            Borrow Request
          </NavLink>
        </div>
      </nav>
    </>
  );
}
