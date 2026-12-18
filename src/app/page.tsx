import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";

async function HomeRedirect() {
  const session = await getSession();
  redirect(session ? "/dashboard" : "/login");
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeRedirect />
    </Suspense>
  );
}
