"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  Bookmark,
  CalendarDays,
  Compass,
  Flag,
  Library,
  Menu,
  MessageCircle,
  Moon,
  PenLine,
  Quote,
  Scale,
  Sun,
  Users,
  Waypoints,
  X,
  CircleUser,
} from "lucide-react";
import { setThemeAction } from "@/app/actions";

const NAV = [
  { href: "/today", label: "Today", icon: Quote },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/journal", label: "My Journal", icon: PenLine },
  { href: "/mentor", label: "AI Mentor", icon: MessageCircle },
  { href: "/models", label: "Mental Models", icon: Waypoints },
  { href: "/challenges", label: "Intellectual Challenges", icon: Flag },
  { href: "/thinkers", label: "Thinkers", icon: Users },
  { href: "/library", label: "Reading Library", icon: Library },
  { href: "/perspectives", label: "Contrasting Perspectives", icon: Scale },
  { href: "/saved", label: "Saved Insights", icon: Bookmark },
  { href: "/reviews", label: "Weekly & Monthly Reviews", icon: CalendarDays },
  { href: "/profile", label: "My Profile", icon: CircleUser },
];

const TABS = [
  { href: "/today", label: "Today", icon: Quote },
  { href: "/journal", label: "Journal", icon: PenLine },
  { href: "/mentor", label: "Mentor", icon: MessageCircle },
  { href: "/explore", label: "Explore", icon: Compass },
];

function paintTheme(next: string) {
  const dark = next === "dark" || (next === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("dp-theme", next);
}

function current(pathname: string, href: string) {
  if (href === "/today") return pathname === "/today" || pathname.startsWith("/thoughts");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Shell({
  name,
  unread,
  theme,
  children,
}: {
  name: string;
  unread: number;
  theme: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(theme);

  useEffect(() => {
    paintTheme(theme);
    setMode(theme);
  }, [theme]);

  function applyTheme(next: string) {
    paintTheme(next);
    setMode(next);
    const data = new FormData();
    data.set("theme", next);
    void setThemeAction(data);
  }

  const links = (onNavigate?: () => void) =>
    NAV.map((item) => {
      const Icon = item.icon;
      const active = current(pathname, item.href);
      return (
        <Link key={item.href} href={item.href} className="nav-link" aria-current={active ? "page" : undefined} onClick={onNavigate}>
          <Icon aria-hidden />
          {item.label}
        </Link>
      );
    });

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/today" className="brand">
          <strong>Mind Capital</strong>
          <span>Think deeper. Lead better. See differently.</span>
        </Link>
        <nav className="nav-list" aria-label="Primary">
          {links()}
        </nav>
        <div className="sidebar-foot">
          <span className="small muted">{name}</span>
          <button className="icon-btn" type="button" aria-label={mode === "dark" ? "Use light mode" : "Use dark mode"} onClick={() => applyTheme(mode === "dark" ? "light" : "dark")}>
            {mode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <button className="icon-btn menu-button" type="button" aria-label="Open menu" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <p className="kicker" style={{ margin: 0 }}>Mind Capital</p>
          <Link href="/notifications" className="icon-btn" aria-label={unread ? `${unread} unread notifications` : "Notifications"}>
            <Bell />
            {unread > 0 ? <span className="badge">{unread}</span> : null}
          </Link>
        </header>
        {children}
      </div>
      <nav className="tabbar" aria-label="Mobile">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = current(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
              <Icon size={18} aria-hidden />
              {item.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => setOpen(true)} style={{ background: "transparent", border: 0, color: "var(--muted)", display: "grid", justifyItems: "center", fontSize: "0.68rem" }}>
          <Menu size={18} aria-hidden />
          Menu
        </button>
      </nav>
      <div className={`mobile-menu${open ? " open" : ""}`}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <strong className="serif" style={{ fontSize: "1.8rem" }}>Menu</strong>
          <button className="icon-btn" type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <nav className="nav-list" style={{ marginTop: "1rem" }} aria-label="All sections">
          {links(() => setOpen(false))}
        </nav>
      </div>
    </div>
  );
}
