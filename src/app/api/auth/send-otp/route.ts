import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { demoUsersStore } from "@/lib/demo-store";
import { isSmtpConfigured, sendOtpEmail } from "@/lib/mailer";
import { saveEmailOtp } from "@/lib/otp-store";

const sendOtpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const name = parsed.data.name.trim();

    if (await isDatabaseAvailable()) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
    } else if (demoUsersStore.has(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    await saveEmailOtp(email, otp);

    if (!isSmtpConfigured()) {
      console.warn(`[SMTP not configured] Verification OTP for ${email}: ${otp}`);
      return NextResponse.json(
        {
          error:
            "SMTP is not configured yet. Add SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS in your environment variables.",
        },
        { status: 500 }
      );
    }

    await sendOtpEmail(email, name, otp);
    return NextResponse.json({ sent: true, message: `Verification OTP sent to ${email}` });
  } catch (err) {
    console.error("Send OTP error:", err);
    const msg = err instanceof Error ? err.message : "Failed to send verification email";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
