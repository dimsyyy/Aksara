import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/app/AppShell";
import { FinanceBackdrop } from "@/components/layout/FinanceBackdrop";
import { requireActiveUsaha } from "@/lib/active-usaha";
import styles from "./app-layout.module.css";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <FinanceBackdrop />
      <Suspense
        fallback={<div className={styles.frameFallback} aria-hidden="true" />}
      >
        <AppFrame>{children}</AppFrame>
      </Suspense>
    </div>
  );
}

async function AppFrame({ children }: { children: ReactNode }) {
  const { session, usaha } = await requireActiveUsaha();

  return (
    <AppShell user={session} usaha={{ nama: usaha.nama, role: usaha.role }}>
      {children}
    </AppShell>
  );
}
