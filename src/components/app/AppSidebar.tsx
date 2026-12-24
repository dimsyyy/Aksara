"use client";

import gsap from "gsap";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { logoutAction } from "@/app/actions/auth";
import { ROLE_LABELS, type Role } from "@/lib/roles";
import styles from "./app-sidebar.module.css";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/transaksi", label: "Transaksi" },
  { href: "/data", label: "Data" },
  { href: "/laporan", label: "Laporan" },
  { href: "/akun", label: "Bagan Akun" },
  { href: "/pengaturan", label: "Pengaturan" },
];

type SidebarBodyProps = {
  user: { name: string; username: string };
  usaha: { nama: string; role: Role };
  layoutKey: string;
  onNavigate?: () => void;
  closeButton?: ReactNode;
  navRef?: RefObject<HTMLElement | null>;
};

function SidebarBody({
  user,
  usaha,
  layoutKey,
  onNavigate,
  closeButton,
  navRef,
}: SidebarBodyProps) {
  const pathname = usePathname();

  return (
    <>
      <div className={styles.top}>
        <Link
          className={styles.brand}
          href="/dashboard"
          aria-label="Aksara"
          onClick={onNavigate}
        >
          <span className={styles.brandMark} aria-hidden="true">
            A
          </span>
          <span className={styles.brandName}>Aksara</span>
        </Link>
        {closeButton}
      </div>

      <div className={styles.usaha}>
        <p className={styles.usahaLabel}>Usaha aktif</p>
        <p className={styles.usahaName}>{usaha.nama}</p>
        <div className={styles.usahaMeta}>
          <span className={styles.roleBadge}>{ROLE_LABELS[usaha.role]}</span>
          <Link
            className={styles.switchLink}
            href="/usaha"
            onClick={onNavigate}
          >
            Ganti usaha
          </Link>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Navigasi usaha" ref={navRef}>
        <p className={styles.navLabel}>Menu usaha</p>
        <ul className={styles.navList}>
          {LINKS.filter(
            (link) => link.href !== "/laporan" || usaha.role === "pemilik",
          ).map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  {active ? (
                    <motion.span
                      layoutId={`sidebar-active-${layoutKey}`}
                      className={styles.activeBg}
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ) : null}
                  <span className={styles.navText}>{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.account}>
        <div className={styles.user}>
          <span className={styles.userName}>{user.name}</span>
          <span className={styles.userHandle}>@{user.username}</span>
        </div>
        <form action={logoutAction}>
          <button type="submit" className={styles.logout}>
            Keluar
          </button>
        </form>
      </div>
    </>
  );
}

export function AppSidebar({
  user,
  usaha,
}: {
  user: { name: string; username: string };
  usaha: { nama: string; role: Role };
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = desktopNavRef.current;
    if (!root) return;

    const items = root.querySelectorAll<HTMLElement>("li");
    const media = gsap.matchMedia();
    media.add(
      "(min-width: 901px) and (prefers-reduced-motion: no-preference)",
      () => {
        const tween = gsap.from(items, {
          opacity: 0,
          x: -10,
          duration: 0.35,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
        return () => {
          tween.kill();
        };
      },
    );

    return () => media.revert();
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const closeDrawer = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  const closeForNavigation = useCallback(() => {
    setOpen(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <aside className={styles.sidebar} data-print-hide>
        <SidebarBody
          user={user}
          usaha={usaha}
          layoutKey="desktop"
          navRef={desktopNavRef}
        />
      </aside>

      <header className={styles.mobileBar} data-print-hide>
        <Link className={styles.brand} href="/dashboard" aria-label="Aksara">
          <span className={styles.brandMark} aria-hidden="true">
            A
          </span>
          <span className={styles.brandName}>Aksara</span>
        </Link>
        <div className={styles.mobileActions}>
          <span className={styles.mobileUsaha}>{usaha.nama}</span>
          <button
            ref={triggerRef}
            type="button"
            className={styles.menuButton}
            onClick={() => setOpen(true)}
            aria-label="Buka menu navigasi"
            aria-expanded={open}
            aria-controls="app-sidebar-drawer"
          >
            <span className={styles.menuIcon} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="drawer-layer"
            id="app-sidebar-drawer"
            className={styles.drawerLayer}
            data-print-hide
            initial="closed"
            animate="open"
            exit="closed"
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            variants={{
              open: { opacity: 1 },
              closed: { opacity: 0 },
            }}
          >
            <motion.div
              className={styles.backdrop}
              aria-hidden="true"
              onClick={closeDrawer}
              variants={{
                open: { opacity: 1 },
                closed: { opacity: 0 },
              }}
            />
            <motion.aside
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-label="Menu navigasi usaha"
              variants={{
                open: { x: 0 },
                closed: { x: "-100%" },
              }}
            >
              <SidebarBody
                user={user}
                usaha={usaha}
                layoutKey="mobile"
                onNavigate={closeForNavigation}
                closeButton={
                  <button
                    ref={closeRef}
                    type="button"
                    className={styles.closeButton}
                    onClick={closeDrawer}
                    aria-label="Tutup menu navigasi"
                  >
                    Tutup
                  </button>
                }
              />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
