"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SHELVES = [
  { href: "/explore", label: "Themes" },
  { href: "/thinkers", label: "Thinkers" },
  { href: "/models", label: "Models" },
  { href: "/library", label: "Books" },
  { href: "/perspectives", label: "Perspectives" },
  { href: "/challenges", label: "Challenges" },
];

export function LibraryNav() {
  const pathname = usePathname();
  return (
    <nav className="subnav" aria-label="Library">
      {SHELVES.map((item) => {
        const active = item.href === "/library"
          ? pathname === "/library" || (pathname.startsWith("/library/") && !pathname.startsWith("/library/books"))
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

const MEMBER = [
  { href: "/profile", label: "Card" },
  { href: "/profile/appearance", label: "Appearance" },
  { href: "/saved", label: "Saved" },
  { href: "/reviews", label: "Reviews" },
  { href: "/notifications", label: "Notices" },
];

export function MemberNav() {
  const pathname = usePathname();
  return (
    <nav className="subnav" aria-label="Membership">
      {MEMBER.map((item) => {
        const active = pathname === item.href || (item.href !== "/profile" && pathname.startsWith(`${item.href}/`));
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
