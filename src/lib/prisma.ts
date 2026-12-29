import { PrismaClient } from "@prisma/client";

function testUrl() {
  const u = new URL(process.env.DATABASE_URL!);
  u.searchParams.set("schema", "prueba");
  return u.toString();
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: testUrl(),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
