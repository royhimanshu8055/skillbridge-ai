import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { demoUsersStore } from "@/lib/demo-store";
import { isSmtpConfigured, sendOtpEmail } from "@/lib/mailer";
import { saveEmailOtp } from "@/lib/otp-store";

const loginOtpSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    let userName = "User";
    let found = false;

    if (await isDatabaseAvailable()) {
      const user = await prisma.user.findUnique({
        where: { email },
        select: { name: true, isActive: true },
      });
      if (user && user.isActive) {
        found = true;
        userName = user.name;
      }
    } else {
      const demo = demoUsersStore.get(email);
      if (demo) {
        found = true;
        userName = demo.name;
      }
    }

    if (!found) {
      return NextResponse.json(
        { error: "No account found with this email. Please sign up first." },
        { status: 404 }
      );
    }

    if (!isSmtpConfigured()) {
      return NextResponse.json(
        { error: "SMTP is not configured. Add SMTP_HOST, SMTP_USER, and SMTP_PASS in .env." },
        { status: 500 }
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    await saveEmailOtp(`login:${email}`, otp);
    await sendOtpEmail(email, userName, otp);

    return NextResponse.json({ sent: true, message: `Login code sent to ${email}` });
  } catch (err) {
    console.error("Login OTP error:", err);
    const msg = err instanceof Error ? err.message : "Failed to send login code";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
