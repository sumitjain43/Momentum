import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { loginSchema } from "@/features/auth/validation";
import { verifyCredentials } from "@/services/user-service";

const providers = [
  Credentials({
    name: "Email and Password",
    credentials: {
      identifier: { label: "Email or phone", type: "text" },
      password: { label: "Password", type: "password" }
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;
      const user = await verifyCredentials(parsed.data.identifier, parsed.data.password);
      if (!user) return null;
      return { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role };
    }
  })
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers,
  callbacks: {
    authorized({ auth: session, request }) {
      const protectedPrefixes = ["/dashboard", "/profile", "/settings", "/billing", "/admin", "/ai", "/referrals", "/support"];
      const isProtected = protectedPrefixes.some((prefix) => request.nextUrl.pathname === prefix || request.nextUrl.pathname.startsWith(`${prefix}/`));
      return isProtected ? Boolean(session?.user) : true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.image = user.image;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role || "user";
        session.user.image = token.image || session.user.image;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login"
  }
});
