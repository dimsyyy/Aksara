"use client";

import { MotionConfig, motion } from "motion/react";
import { selectUsahaAction } from "@/app/actions/usaha";
import { ROLE_LABELS } from "@/lib/roles";
import {
  formatMulaiUsaha,
  JENIS_USAHA_LABELS,
  type UsahaMembership,
} from "@/lib/usaha-meta";
import styles from "./usaha-ui.module.css";

type UsahaListProps = {
  items: UsahaMembership[];
};

export function UsahaList({ items }: UsahaListProps) {
  return (
    <MotionConfig reducedMotion="user">
      <ul className={styles.list}>
        {items.map((usaha, index) => (
          <motion.li
            key={usaha.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              delay: index * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <form action={selectUsahaAction}>
              <input type="hidden" name="usahaId" value={usaha.id} />
              <button
                type="submit"
                className={styles.usahaCard}
                aria-label={`Buka ${usaha.nama}, ${JENIS_USAHA_LABELS[usaha.jenis]}, mulai ${formatMulaiUsaha(usaha.tahunMulai, usaha.bulanMulai)}, sebagai ${ROLE_LABELS[usaha.role]}`}
              >
                <span className={styles.usahaAvatar} aria-hidden="true">
                  {usaha.nama.charAt(0).toUpperCase()}
                </span>
                <span className={styles.usahaInfo}>
                  <span className={styles.usahaName}>{usaha.nama}</span>
                  <span className={styles.usahaMeta}>
                    {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai{" "}
                    {formatMulaiUsaha(usaha.tahunMulai, usaha.bulanMulai)} ·{" "}
                    {ROLE_LABELS[usaha.role]}
                  </span>
                </span>
                <span className={styles.usahaAction} aria-hidden="true">
                  Masuk →
                </span>
              </button>
            </form>
          </motion.li>
        ))}
      </ul>
    </MotionConfig>
  );
}
