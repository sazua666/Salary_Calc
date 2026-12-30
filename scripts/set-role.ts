import "dotenv/config";
import { z } from "zod";
import { db } from "../src/lib/server/db";

async function main() {
  const email = z.string().trim().toLowerCase().max(254).pipe(z.email()).parse(process.argv[2]);
  const role = z.enum(["ADMIN", "USER"]).parse(process.argv[3]?.toUpperCase());
  const changed = await db.user.updateMany({ where: { email }, data: { role } });
  if (!changed.count) throw new Error("Account not found. Sign in with it once first.");
  console.log("Updated account role to " + role + ".");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error && error.message === "Account not found. Sign in with it once first."
    ? error.message : "Role update failed. Check the database connection and arguments.");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
