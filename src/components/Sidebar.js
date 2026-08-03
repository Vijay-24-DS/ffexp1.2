"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const navItems = [
    { href: "/", icon: "🏠", label: "Home", match: (p) => p === "/" },
    { href: "#", icon: "🔍", label: "Search", match: () => false },
    { href: "#", icon: "🧭", label: "Explore", match: () => false },
    { href: "#", icon: "💬", label: "Messages", match: () => false },
    { href: "#", icon: "❤️", label: "Notifications", match: () => false },
    { href: "/upload", icon: "➕", label: "Create", match: (p) => p === "/upload" },
    { href: "/profile", icon: "👤", label: "Profile", match: (p) => p.startsWith("/profile") },
  ];

  return (
    <nav className={styles.sidebar}>
      <Link href="/" className={styles.logo}>
        Spicy
      </Link>
      <div className={styles.navLinks}>
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`${styles.navItem} ${item.match(pathname) ? styles.active : ""}`}
          >
            <span className={styles.icon}>{item.icon}</span>
            <span className={styles.label}>{item.label}</span>
          </Link>
        ))}

        <div style={{ flex: 1 }}></div>

        <Link
          href="/settings"
          className={`${styles.navItem} ${pathname === "/settings" ? styles.active : ""}`}
        >
          <span className={styles.icon}>⚙️</span>
          <span className={styles.label}>Settings</span>
        </Link>
      </div>
    </nav>
  );
}
