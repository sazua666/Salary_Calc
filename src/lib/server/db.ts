import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & { salaryPrisma?: PrismaClient };

function createClient() {
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 5000,
      max: 5,
    }),
  });
}

// Shared because Next.js can load this module more than once, and each client opens its own connections.
export const db = (globalForPrisma.salaryPrisma ??= createClient());

/** True when a value that must be unique is already in use. */
export const isDuplicate = (error: unknown) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
