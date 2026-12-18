"use client";

import { MotionConfig, motion } from "motion/react";
import { formatCompactRupiah, formatRupiah } from "@/lib/format";
import type { ChartPoint } from "@/lib/periode";
import styles from "./keuangan-chart.module.css";

type KeuanganChartProps = {
  points: ChartPoint[];
  caption: string;
  bucketLabel: string;
};

export function KeuanganChart({
  points,
  caption,
  bucketLabel,
}: KeuanganChartProps) {
  const maxValue = Math.max(
    1,
    ...points.map((point) => Math.max(point.pendapatan, point.pengeluaran)),
  );
  const hasData = points.some(
    (point) => point.pendapatan > 0 || point.pengeluaran > 0,
  );
  const labelStep = Math.max(1, Math.ceil(points.length / 7));

  return (
    <div className={styles.wrap}>
      <div className={styles.legend} aria-hidden="true">
        <span className={styles.legendItem}>
          <span className={`${styles.swatch} ${styles.income}`} />
          Pendapatan
        </span>
        <span className={styles.legendItem}>
          <span className={`${styles.swatch} ${styles.expense}`} />
          Pengeluaran
        </span>
      </div>

      {hasData ? (
        <MotionConfig reducedMotion="user">
          <div className={styles.chart}>
            <div className={styles.yAxis} aria-hidden="true">
              <span>{formatCompactRupiah(maxValue)}</span>
              <span>{formatCompactRupiah(maxValue / 2)}</span>
              <span>Rp0</span>
            </div>

            <div
              className={styles.plot}
              role="img"
              aria-label={`Grafik keuangan ${bucketLabel}. ${points
                .filter((point) => point.pendapatan > 0 || point.pengeluaran > 0)
                .map(
                  (point) =>
                    `${point.label}: pendapatan ${formatRupiah(point.pendapatan)}, pengeluaran ${formatRupiah(point.pengeluaran)}`,
                )
                .join("; ")}`}
            >
              <span className={`${styles.gridLine} ${styles.gridTop}`} />
              <span className={`${styles.gridLine} ${styles.gridMid}`} />
              {points.map((point, index) => (
                <div
                  key={point.key}
                  className={styles.group}
                  title={`${point.label} — Pendapatan ${formatRupiah(
                    point.pendapatan,
                  )}; Pengeluaran ${formatRupiah(point.pengeluaran)}`}
                >
                  <motion.span
                    className={`${styles.bar} ${styles.income}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.015,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      height: barHeight(point.pendapatan, maxValue),
                    }}
                  />
                  <motion.span
                    className={`${styles.bar} ${styles.expense}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.015 + 0.03,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      height: barHeight(point.pengeluaran, maxValue),
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className={styles.axis} aria-hidden="true">
            {points.map((point, index) => {
              const show =
                index === 0 ||
                index === points.length - 1 ||
                index % labelStep === 0;
              return (
                <span
                  key={point.key}
                  className={`${styles.axisLabel} ${
                    show ? "" : styles.axisLabelHidden
                  }`}
                >
                  {point.label}
                </span>
              );
            })}
          </div>
        </MotionConfig>
      ) : (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Belum ada transaksi</p>
          <p className={styles.emptyCopy}>
            Grafik akan terisi setelah transaksi dicatat pada periode ini.
          </p>
        </div>
      )}

      <p className={styles.caption}>{caption}</p>
    </div>
  );
}

function barHeight(value: number, maxValue: number) {
  if (value <= 0) return "0%";
  return `${Math.max((value / maxValue) * 100, 1)}%`;
}
