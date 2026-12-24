import type { ReactNode } from "react";
import type { Role } from "@/lib/roles";
import { AppSidebar } from "./AppSidebar";
import styles from "./app-shell.module.css";

export function AppShell({
  user,
  usaha,
  children,
}: {
  user: { name: string; username: string };
  usaha: { nama: string; role: Role };
  children: ReactNode;
}) {
  return (
    <>
      <AppSidebar user={user} usaha={usaha} />
      <div className={styles.shell}>{children}</div>
    </>
  );
}
