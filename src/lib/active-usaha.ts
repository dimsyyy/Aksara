import { io } from "next/cache";
import { redirect } from "next/navigation";
import { getSession, type Session } from "./auth";
import { getUsahaMembership } from "./usaha";
import type { UsahaMembership } from "./usaha-meta";

export type ActiveUsahaContext = {
  session: Session;
  usaha: UsahaMembership;
};

export async function requireActiveUsaha(): Promise<ActiveUsahaContext> {
  await io();
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.activeUsahaId) redirect("/usaha");

  const usaha = await getUsahaMembership(session.id, session.activeUsahaId);
  if (!usaha) redirect("/usaha");

  return { session, usaha };
}
