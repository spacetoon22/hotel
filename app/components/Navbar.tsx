"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/hebergement", label: "Hébergement" },
  { href: "/restaurants", label: "Restaurants & Bars" },
  { href: "/spa", label: "SPA" },
  { href: "/activites", label: "Activités" },
  { href: "/evenements", label: "Événements" },
  { href: "/galerie", label: "Galerie" },
  { href: "/aqua park", label: "Aqua Park" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link href="/">✦ Aqua Mirage</Link>
      </div>

      {/* Desktop links */}
      <ul className="navbar-links">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={pathname === link.href ? "active" : ""}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      <Link href="/login" className="navbar-btn">Réserver</Link>

      {/* Mobile burger */}
      <button className="burger" onClick={() => setOpen(!open)}>☰</button>

      {open && (
        <ul className="navbar-mobile">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
          <li><Link href="/login">Réserver</Link></li>
        </ul>
      )}
    </nav>
  );
}