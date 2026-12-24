import styles from "./finance-backdrop.module.css";

type FinanceBackdropProps = {
  tone?: "auth" | "app";
};

export function FinanceBackdrop({ tone = "app" }: FinanceBackdropProps) {
  return (
    <div
      className={`${styles.layer} ${tone === "auth" ? styles.auth : styles.app}`}
      aria-hidden="true"
      data-print-hide
    >
      <div className={styles.photoFrame}>
        <picture>
          <source
            media="(max-width: 920px)"
            srcSet="/images/bg-finance-potrait.webp"
          />
          <img
            className={styles.photo}
            src="/images/bg-finance-landscape.webp"
            alt=""
            fetchPriority="high"
          />
        </picture>
      </div>
      <div className={styles.scrim} />
    </div>
  );
}
