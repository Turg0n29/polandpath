import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const pending: { name: string; value: string; options: CookieOptions }[] = [];
  const headers: Record<string, string> = {};
  if (!url || !key) return { pending, headers };

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headerBag) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        pending.splice(0, pending.length, ...cookiesToSet);
        Object.assign(headers, headerBag);
      },
    },
  });

  await supabase.auth.getClaims();
  return { pending, headers };
}
