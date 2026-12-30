import { NextResponse, type NextRequest } from "next/server";
import { sessionClient, sessionCookie } from "@/lib/server/supabase";

/** Renews an expired session before the page runs, because pages cannot write cookies. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!request.cookies.getAll().some(({ name }) => name.startsWith(sessionCookie))) return response;
  const supabase = sessionClient({
    getAll: () => request.cookies.getAll(),
    setAll: (items, headers) => {
      for (const { name, value } of items) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of items) response.cookies.set(name, value, options);
      for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
    },
  });
  await supabase.auth.getClaims();
  return response;
}

// Only the paths that check who is signed in.
export const config = {
  matcher: ["/", "/salary-calculator", "/login", "/account", "/dashboard/:path*", "/api/account/:path*", "/api/calculations/:path*", "/api/admin/:path*"],
};
