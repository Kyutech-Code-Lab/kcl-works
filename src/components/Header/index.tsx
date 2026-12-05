"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import Logo from "../../../public/logo_ver2.png";
import styles from "./styles.module.css";

const links = [
  { href: "/events", label: "イベント" },
  { href: "/works", label: "作品" },
  { href: "/achievements", label: "活動実績" },
];

type Position = { left: number; width: number };

function liquidFrames(
  from: Position,
  to: Position,
  navWidth: number,
): Keyframe[] {
  const centerFrom = from.left + from.width / 2;
  const centerTo = to.left + to.width / 2;
  const travel = centerTo - centerFrom;
  const baseWidth = Math.max(from.width, to.width);
  const stretched = Math.min(navWidth - 8, baseWidth * 1.45);
  const middle = centerFrom + travel * 0.52;
  const rect = ({ left, width }: Position): Keyframe => ({
    left: `${left}px`,
    width: `${width}px`,
  });

  return [
    { ...rect(from), offset: 0, easing: "cubic-bezier(0.25, 0.15, 0.35, 1)" },
    {
      ...rect({
        left: Math.max(
          4,
          Math.min(middle - stretched / 2, navWidth - stretched - 4),
        ),
        width: stretched,
      }),
      offset: 0.42,
      easing: "cubic-bezier(0.2, 0.75, 0.3, 1)",
    },
    {
      ...rect({
        left: to.left + to.width * 0.055,
        width: to.width * 0.89,
      }),
      offset: 0.76,
      easing: "ease-out",
    },
    { ...rect(to), offset: 1 },
  ];
}

const Header = () => {
  const pathname = usePathname();
  const active = links.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  )?.href;
  const nav = useRef<HTMLElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const target = useRef<Position | null>(null);
  const motion = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const menu = nav.current;
    const pill = indicator.current;
    const selected = menu?.querySelector<HTMLAnchorElement>(
      '[aria-current="page"]',
    );
    if (!active || !menu || !pill || !selected) {
      motion.current?.cancel();
      target.current = null;
      if (menu) delete menu.dataset.indicator;
      return;
    }

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const place = (animate: boolean) => {
      const next = { left: selected.offsetLeft, width: selected.offsetWidth };
      if (!next.width) return;

      const last = target.current;
      const unchanged = last?.left === next.left && last.width === next.width;
      if (unchanged) return;

      // Start at the rendered position, even when the previous move was interrupted.
      const actual = pill.getBoundingClientRect();
      const from = {
        left: actual.left - menu.getBoundingClientRect().left,
        width: actual.width,
      };
      motion.current?.cancel();
      motion.current = null;
      target.current = next;
      pill.style.left = `${next.left}px`;
      pill.style.width = `${next.width}px`;
      menu.dataset.indicator = "ready";

      if (
        animate &&
        last &&
        from.width &&
        !preference.matches &&
        typeof pill.animate === "function"
      ) {
        const effect = pill.animate(
          liquidFrames(from, next, menu.clientWidth),
          { duration: 460 },
        );
        motion.current = effect;
        menu.dataset.moving = "true";
        effect.onfinish = () => {
          if (motion.current !== effect) return;
          motion.current = null;
          delete menu.dataset.moving;
        };
      } else {
        delete menu.dataset.moving;
      }
    };

    place(true);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => place(false));
    observer?.observe(menu);
    observer?.observe(selected);
    const stopMotion = () => {
      if (!preference.matches) return;
      motion.current?.cancel();
      motion.current = null;
      delete menu.dataset.moving;
    };
    preference.addEventListener("change", stopMotion);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", stopMotion);
    };
  }, [active]);

  return (
    <header className={styles.header}>
      <Link href="/">
        <Image src={Logo} alt="KCL Works Logo" className={styles.logo} />
      </Link>
      {pathname !== "/" && (
        <nav className={styles.nav} ref={nav} aria-label="サイト内メニュー">
          <span
            ref={indicator}
            className={styles.indicator}
            aria-hidden="true"
          />
          {links.map(({ href, label }) => (
            <Link
              aria-current={active === href ? "page" : undefined}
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
