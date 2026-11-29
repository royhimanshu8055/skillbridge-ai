import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  dbStatusCache: { ok: boolean; checkedAt: number } | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Checks PostgreSQL reachability with a short 15s cache so offline Demo Mode
 * stays fast and avoids noisy repeated connection errors in the dev terminal.
 */
export async function isDatabaseAvailable(): Promise<boolean> {
  const now = Date.now();
  const cached = globalForPrisma.dbStatusCache;
  if (cached && now - cached.checkedAt < 15_000) {
    return cached.ok;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    globalForPrisma.dbStatusCache = { ok: true, checkedAt: now };
    return true;
  } catch {
    globalForPrisma.dbStatusCache = { ok: false, checkedAt: now };
    return false;
  }
}
