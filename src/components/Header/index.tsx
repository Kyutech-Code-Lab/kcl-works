"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "../../../public/logo_ver2.png";
import styles from "./styles.module.css";

const links = [
  { href: "/events", label: "イベント" },
  { href: "/works", label: "作品" },
  { href: "/achievements", label: "活動実績" },
];

const Header = () => {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <Link href="/">
        <Image src={Logo} alt="KCL Works Logo" className={styles.logo} />
      </Link>
      {pathname !== "/" && (
        <nav className={styles.nav} aria-label="サイト内メニュー">
          {links.map(({ href, label }) => (
            <Link
              aria-current={
                pathname === href || pathname.startsWith(`${href}/`)
                  ? "page"
                  : undefined
              }
              key={href}
              href={href}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
