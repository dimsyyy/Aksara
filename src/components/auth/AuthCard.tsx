import type { ReactNode } from "react";
import styles from "./auth-ui.module.css";

type AuthCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <section className={styles.card} aria-labelledby="auth-title">
      <header className={styles.cardHeader}>
        <h2 id="auth-title" className={styles.title}>
          {title}
        </h2>
        <p className={styles.description}>{description}</p>
      </header>
      {children}
    </section>
  );
}
