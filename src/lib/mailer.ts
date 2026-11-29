import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export async function sendOtpEmail(toEmail: string, toName: string, otp: string): Promise<void> {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");
  const from = process.env.SMTP_FROM?.trim() || `"SkillBridge AI" <${user}>`;

  if (!user || !pass) {
    throw new Error("SMTP_HOST, SMTP_USER, and SMTP_PASS must be configured in environment variables.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: `${otp} is your SkillBridge AI verification code`,
    text: `Hi ${toName},\n\nYour SkillBridge AI email verification code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, please ignore this email.\n\n— SkillBridge AI`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 12px; background: #ffffff; color: #09090b;">
        <h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 600;">Verify your email</h2>
        <p style="margin: 0 0 20px; font-size: 14px; color: #52525b;">
          Hi ${toName}, enter this 6-digit verification code to complete your SkillBridge AI registration:
        </p>
        <div style="background: #f4f4f5; border-radius: 8px; padding: 16px; text-align: center; letter-spacing: 6px; font-size: 28px; font-weight: 700; color: #2563eb; margin-bottom: 20px;">
          ${otp}
        </div>
        <p style="margin: 0; font-size: 12px; color: #71717a;">
          This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}
