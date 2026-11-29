"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export async function loginWithOtpAction(email: string, otp: string) {
  try {
    await signIn("credentials", {
      email,
      otp,
      redirectTo: "/dashboard",
    });
    return { error: null };
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid or expired code" };
    }
    throw error;
  }
}
