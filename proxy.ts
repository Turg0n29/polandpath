import createMiddleware from "next-intl/middleware";
import { type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const handleI18n = createMiddleware(routing);

function defaultPassport(pathname: string) {
  if (pathname === "/zh-cn" || pathname.startsWith("/zh-cn/")) return "cn";
  return "tw";
}

export function proxy(request: NextRequest) {
  const response = handleI18n(request);
  const requested = request.nextUrl.searchParams.get("passport");
  const saved = request.cookies.get("pp_passport")?.value;
  const passport =
    requested === "tw" || requested === "cn"
      ? requested
      : saved === "tw" || saved === "cn"
        ? null
        : defaultPassport(request.nextUrl.pathname);

  if (passport) {
    response.cookies.set("pp_passport", passport, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
