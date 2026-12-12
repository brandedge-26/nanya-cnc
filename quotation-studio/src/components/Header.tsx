"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Quotation Studio", id: "studio-link" },
  { href: "/machine-lineup", label: "Machine lineup" },
  { href: "/how-it-works", label: "How it works" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="header">
      <Link href="/" className="brand" aria-label="NANYA CNC home">
        <img src="/nanya-logo.png" alt="NANYA CNC" />
      </Link>
      <nav className="topnav" aria-label="Main navigation">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            id={item.id}
            className={pathname === item.href ? "active" : undefined}
          >
            {item.label}
            {item.id === "studio-link" && (
              <>
                <span className="studio-edition">03</span>
                <span className="nav-dot"></span>
              </>
            )}
          </Link>
        ))}
      </nav>
      <div className="header-right">
        <button
          className="replay-intro"
          data-action="intro"
          aria-label="Replay studio introduction"
          title="Replay studio introduction"
        >
          <svg viewBox="0 0 24 24">
            <path d="m9 5 11 7-11 7V5ZM3 5v14" />
          </svg>
        </button>
        <span className="save-state">
          <i></i>
          <span id="save-label">Workspace ready</span>
        </span>
        <button
          className="icon-button new-quote"
          data-action="reset"
          aria-label="Start a new quotation"
          title="New quotation"
        >
          <svg viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
    </header>
  );
}
