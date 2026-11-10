"use client";

import Link from "next/link";

const NAV_LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#experience", label: "Experience" },
  { href: "/#projects", label: "Projects" },
  { href: "/#skills", label: "Skills" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="site-header">
      <nav className="nav-container" aria-label="Main navigation">
        <Link className="nav-brand" href="/">
          FA<span className="brand-dot">.</span>
        </Link>
        <div className="nav-center">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              className="nav-link"
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
