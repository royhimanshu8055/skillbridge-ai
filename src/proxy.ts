import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getRoleHomePath } from "@/lib/utils";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await auth();
  const role = session?.user?.role;

  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup");
  const isStudentRoute = pathname.startsWith("/dashboard");
  const isOfficerRoute = pathname.startsWith("/officer");
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAuthPage && session?.user) {
    return NextResponse.redirect(new URL(getRoleHomePath(role), request.url));
  }

  if ((isStudentRoute || isOfficerRoute || isAdminRoute) && !session?.user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isOfficerRoute && role !== "OFFICER" && role !== "ADMIN") {
    return NextResponse.redirect(new URL(getRoleHomePath(role), request.url));
  }

  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL(getRoleHomePath(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/officer/:path*", "/admin/:path*", "/login", "/signup"],
};
