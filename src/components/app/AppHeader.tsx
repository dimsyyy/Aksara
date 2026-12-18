import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { ROLE_LABELS, type Role } from "@/lib/roles";
import styles from "./app-header.module.css";

type AppHeaderProps = {
  user: { name: string; username: string };
  usaha?: { nama: string; role: Role } | null;
};

export function AppHeader({ user, usaha = null }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <Link
        className={styles.brand}
        href={usaha ? "/dashboard" : "/usaha"}
        aria-label="Aksara"
      >
        <span className={styles.brandMark} aria-hidden="true">
          A
        </span>
        <span className={styles.brandName}>Aksara</span>
      </Link>

      <div className={styles.actions}>
        {usaha ? (
          <div className={styles.usaha}>
            <span className={styles.usahaName}>{usaha.nama}</span>
            <span className={styles.roleBadge}>
              {ROLE_LABELS[usaha.role]}
            </span>
          </div>
        ) : (
          <span className={styles.user} title={`@${user.username}`}>
            {user.name}
          </span>
        )}

        {usaha ? (
          <Link className={styles.switchLink} href="/usaha">
            Ganti usaha
          </Link>
        ) : null}

        <form action={logoutAction}>
          <button type="submit" className={styles.logout}>
            Keluar
          </button>
        </form>
      </div>
    </header>
  );
}
