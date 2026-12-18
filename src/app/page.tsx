import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";

async function HomeRedirect() {
  await io();
  const session = await getSession();
  if (!session) redirect("/login");
  redirect(session.activeUsahaId ? "/dashboard" : "/usaha");
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeRedirect />
    </Suspense>
  );
}
