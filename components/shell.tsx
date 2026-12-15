"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, BookOpen, Library, MessageCircle, Moon, PenLine, Sun, UserRound } from "lucide-react";
import { setThemeAction } from "@/app/actions";
import { InstallHint } from "@/components/install-hint";
import { Portrait } from "@/components/portrait";
import { LegalFooter } from "@/components/legal-footer";

const NAV = [
  { href: "/today", label: "Today" },
  { href: "/explore", label: "Library" },
  { href: "/journal", label: "Journal" },
  { href: "/mentor", label: "Mentor" },
  { href: "/profile", label: "Member" },
];

function paintTheme(next: string) {
  const dark = next === "dark" || (next === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("dp-theme", next);
}

function current(pathname: string, href: string) {
  if (href === "/today") return pathname === "/today" || pathname.startsWith("/thoughts") || pathname.startsWith("/archive");
  if (href === "/explore") {
    return ["/explore", "/thinkers", "/models", "/library", "/perspectives", "/challenges"].some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
  }
  if (href === "/profile") {
    return ["/profile", "/saved", "/reviews", "/notifications", "/admin"].some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Crest({ size = 28 }: { size?: number }) {
  return <span className="crest" style={{ width: size, height: size }} aria-hidden />;
}

export function Lockup({ width = 220 }: { width?: number }) {
  return (
    <span className="lockup" style={{ width }}>
      <img className="for-light" src="/brand/lockup-burgundy.png" alt="Mind Capital" />
      <img className="for-dark" src="/brand/lockup-ivory.png" alt="" />
    </span>
  );
}

export function Shell({
  greeting,
  unread,
  theme,
  name,
  hasPhoto,
  children,
}: {
  greeting: string;
  unread: number;
  theme: string;
  name: string;
  hasPhoto: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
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

  return (
    <div className="app-shell">
      <header className="mast">
        <Link href="/today" className="mast-brand">
          <Crest />
          <span>Mind Capital</span>
        </Link>
        <nav className="mast-nav" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(pathname, item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mast-side">
          <p className="greeting">{greeting}</p>
          <Portrait name={name} src={hasPhoto ? "/api/avatar" : null} size={28} />
          <Link href="/notifications" className="icon-btn" aria-label={unread ? `${unread} unread notices` : "Notices"}>
            <Bell size={16} />
            {unread > 0 ? <span className="dot" /> : null}
          </Link>
          <button className="icon-btn" type="button" aria-label={mode === "dark" ? "Use light mode" : "Use dark mode"} onClick={() => applyTheme(mode === "dark" ? "light" : "dark")}>
            {mode === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>
      <div className="app-main">{children}</div>
      <LegalFooter />
      <InstallHint />
      <nav className="tabbar" aria-label="Mobile">
        <Link href="/today" aria-current={current(pathname, "/today") ? "page" : undefined}><BookOpen size={16} aria-hidden />Today</Link>
        <Link href="/explore" aria-current={current(pathname, "/explore") ? "page" : undefined}><Library size={16} aria-hidden />Library</Link>
        <Link href="/journal" aria-current={current(pathname, "/journal") ? "page" : undefined}><PenLine size={16} aria-hidden />Journal</Link>
        <Link href="/mentor" aria-current={current(pathname, "/mentor") ? "page" : undefined}><MessageCircle size={16} aria-hidden />Mentor</Link>
        <Link href="/profile" aria-current={current(pathname, "/profile") ? "page" : undefined}><UserRound size={16} aria-hidden />Member</Link>
      </nav>
    </div>
  );
}
