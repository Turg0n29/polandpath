import { NextResponse, type NextRequest } from "next/server";
import { safeResetPath } from "@/lib/reset-path";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const next = safeResetPath(request.nextUrl.searchParams.get("next"));
  const code = request.nextUrl.searchParams.get("code");
  const failed = new URL(next ?? "/zh-tw/reset-password", request.nextUrl.origin);
  failed.searchParams.set("error", "link");

  if (!code || !next) return NextResponse.redirect(failed);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(failed);

  return NextResponse.redirect(new URL(next, request.nextUrl.origin));
}
