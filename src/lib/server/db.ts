import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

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
