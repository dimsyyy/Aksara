"use client";

import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import type { PeriodeGroup } from "@/lib/periode";
import styles from "@/app/(app)/dashboard/dashboard.module.css";

export function PeriodeFilter({
  groups,
  currentKey,
  basePath = "/dashboard",
}: {
  groups: PeriodeGroup[];
  currentKey: string;
  basePath?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("periode") ?? "");
    startTransition(() => {
      router.push(`${basePath}?periode=${encodeURIComponent(value)}`, {
        scroll: false,
      });
    });
  }

  return (
    <form
      method="get"
      action={basePath}
      className={styles.filter}
      onSubmit={handleSubmit}
    >
      <label htmlFor="periode" className={styles.filterLabel}>
        Periode
      </label>
      <div className={styles.filterRow}>
        <select
          id="periode"
          name="periode"
          key={currentKey}
          className={styles.select}
          defaultValue={currentKey}
        >
          {groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
          {currentKey === "bulan_lalu" ? (
            <option value="bulan_lalu">Bulan lalu</option>
          ) : null}
        </select>
        <button
          type="submit"
          className={styles.filterButton}
          disabled={pending}
          aria-busy={pending}
        >
          {pending ? "Memuat..." : "Terapkan"}
        </button>
      </div>
    </form>
  );
}
