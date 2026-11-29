import { isDatabaseAvailable, prisma } from "@/lib/prisma";

interface PendingOtpEntry {
  otp: string;
  expiresAt: number;
}

const globalForOtp = globalThis as unknown as {
  pendingOtps: Map<string, PendingOtpEntry> | undefined;
};

const memoryOtps: Map<string, PendingOtpEntry> =
  globalForOtp.pendingOtps ?? new Map<string, PendingOtpEntry>();

if (!globalForOtp.pendingOtps) {
  globalForOtp.pendingOtps = memoryOtps;
}

export async function saveEmailOtp(email: string, otp: string): Promise<void> {
  const key = `otp:${email.toLowerCase().trim()}`;
  const expiresAt = Date.now() + 10 * 60 * 1000;

  memoryOtps.set(key, { otp, expiresAt });

  if (await isDatabaseAvailable()) {
    try {
      await prisma.verificationToken.deleteMany({ where: { identifier: key } });
      await prisma.verificationToken.create({
        data: {
          identifier: key,
          token: otp,
          expires: new Date(expiresAt),
        },
      });
    } catch {
      // Memory fallback already stored
    }
  }
}

export async function verifyAndConsumeEmailOtp(email: string, otp: string): Promise<boolean> {
  const key = `otp:${email.toLowerCase().trim()}`;
  const cleanOtp = otp.trim();

  if (await isDatabaseAvailable()) {
    try {
      const record = await prisma.verificationToken.findUnique({
        where: { identifier_token: { identifier: key, token: cleanOtp } },
      });
      if (record) {
        if (record.expires.getTime() < Date.now()) {
          await prisma.verificationToken.deleteMany({ where: { identifier: key } });
          return false;
        }
        await prisma.verificationToken.deleteMany({ where: { identifier: key } });
        memoryOtps.delete(key);
        return true;
      }
    } catch {
      // Check memory fallback
    }
  }

  const mem = memoryOtps.get(key);
  if (!mem) return false;
  if (mem.expiresAt < Date.now() || mem.otp !== cleanOtp) return false;
  memoryOtps.delete(key);
  return true;
}
