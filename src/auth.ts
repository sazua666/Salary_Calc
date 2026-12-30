import NextAuth, { AuthError } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/server/credentials";
import { logFailure, RequestError } from "@/lib/server/errors";
import { verifyPassword } from "@/lib/server/password";
import { clientAddress, enforceRateLimit } from "@/lib/server/rate-limit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  trustHost: process.env.AUTH_TRUST_HOST ? process.env.AUTH_TRUST_HOST === "true" : undefined,
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  logger: {
    error(error) {
      // A wrong password is expected. Compare the type, since production builds shorten class names.
      if (!(error instanceof AuthError && error.type === "CredentialsSignin")) logFailure("auth.error", error);
    },
  },
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(raw, request) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        const address = clientAddress(request.headers);
        try {
          await enforceRateLimit("login-address", address, address === "shared" ? 120 : 30, 900);
          await enforceRateLimit("login-account", email, 8, 900);
        } catch (error) {
          if (error instanceof RequestError && error.status === 429) return null;
          throw error;
        }
        const user = await db.user.findUnique({ where: { email }, select: { id: true, email: true, passwordHash: true } });
        const verified = await verifyPassword(password, user?.passwordHash);
        return user && verified ? { id: user.id, email: user.email } : null;
      },
    }),
  ],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
