import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";
import styles from "@/components/auth/auth-ui.module.css";
import { getSession } from "@/lib/auth";

const TITLE = "Buat akun pemilik";
const DESCRIPTION = "Satu akun untuk mengelola banyak usaha";

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <RegisterContent />
    </Suspense>
  );
}

async function RegisterContent() {
  await io();
  const session = await getSession();
  if (session) redirect(session.activeUsahaId ? "/dashboard" : "/usaha");

  return (
    <AuthCard title={TITLE} description={DESCRIPTION}>
      <RegisterForm />
    </AuthCard>
  );
}

function RegisterFallback() {
  return (
    <AuthCard title={TITLE} description={DESCRIPTION}>
      <p className={styles.note}>Memuat formulir...</p>
    </AuthCard>
  );
}
