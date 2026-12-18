import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import styles from "@/components/auth/auth-ui.module.css";
import { getSession } from "@/lib/auth";

type LoginSearchParams = Promise<{ registered?: string }>;

const TITLE = "Masuk ke Aksara";
const DESCRIPTION = "Masuk dengan username dan password akun Anda";

export default function LoginPage({
  searchParams,
}: {
  searchParams: LoginSearchParams;
}) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: LoginSearchParams;
}) {
  await io();
  const session = await getSession();
  if (session) redirect(session.activeUsahaId ? "/dashboard" : "/usaha");

  const params = await searchParams;
  const registered = params.registered === "1";

  return (
    <AuthCard title={TITLE} description={DESCRIPTION}>
      <LoginForm registered={registered} />
    </AuthCard>
  );
}

function LoginFallback() {
  return (
    <AuthCard title={TITLE} description={DESCRIPTION}>
      <p className={styles.note}>Memuat formulir...</p>
    </AuthCard>
  );
}
