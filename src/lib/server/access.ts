import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { RequestError } from "./errors";

export async function currentUser() {
  const id = (await auth())?.user?.id;
  if (!id) return null;
  return db.user.findUnique({ where: { id }, select: { id: true, email: true, role: true } });
}

export async function requirePageUser(path: string) {
  const user = await currentUser();
  if (!user) redirect("/login?next=" + encodeURIComponent(path));
  return user;
}

export async function requireUser(admin = false) {
  const user = await currentUser();
  if (!user) throw new RequestError(401, "Sign in to continue.");
  if (admin && user.role !== "ADMIN") throw new RequestError(403, "Admin access required.");
  return user;
}
