import "server-only";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient, isAuthApiError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const sessionCookie = "salarycalc-session";
const sessionSeconds = 8 * 60 * 60;

function setting(name: "SUPABASE_URL" | "SUPABASE_PUBLISHABLE_KEY" | "SUPABASE_SECRET_KEY") {
  const value = process.env[name];
  if (!value) throw new Error(name + " is required");
  return value;
}

type CookieStore = {
  getAll: () => { name: string; value: string }[];
  setAll: (items: { name: string; value: string; options: CookieOptions }[], headers: Record<string, string>) => void;
};

/** Reads and writes the visitor's session cookie. Create one per request. */
export function sessionClient({ getAll, setAll }: CookieStore) {
  return createServerClient(setting("SUPABASE_URL"), setting("SUPABASE_PUBLISHABLE_KEY"), {
    cookieOptions: { name: sessionCookie, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll,
      // The library asks for 400 days. A removed cookie keeps its maxAge of 0.
      setAll: (items, headers) => setAll(items.map((item) => (
        { ...item, options: { ...item.options, maxAge: item.options.maxAge ? sessionSeconds : 0 } }
      )), headers),
    },
  });
}

export async function visitorSession() {
  const store = await cookies();
  return sessionClient({
    getAll: () => store.getAll(),
    setAll: (items) => {
      try {
        for (const { name, value, options } of items) store.set(name, value, options);
      } catch {
        // Pages cannot write cookies while rendering. src/proxy.ts has already refreshed the session.
      }
    },
  });
}

const noStorage = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

/** Keeps its session in memory only, for steps that must not sign the visitor in. */
export const oneOffClient = () => createClient(setting("SUPABASE_URL"), setting("SUPABASE_PUBLISHABLE_KEY"), noStorage);

/** Full access to Supabase Auth. Used only to remove a deleted account. */
export const adminClient = () => createClient(setting("SUPABASE_URL"), setting("SUPABASE_SECRET_KEY"), noStorage);

/** True when Supabase refused the request itself, as opposed to being unreachable, broken or busy. */
export function isRefused(error: unknown) {
  return !isAuthRetryableFetchError(error) && isAuthApiError(error) && error.status >= 400 && error.status < 500 && error.status !== 429;
}
