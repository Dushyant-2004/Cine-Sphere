import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db, Users } from "./db";
import { credentials, env } from "./validation";
import { limit } from "./limit";
export const auth: NextAuthOptions = {
  secret: env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 86400 },
  callbacks: {
    session({ session, token }) {
      if (session.user) session.user.id = token.sub;
      return session;
    },
  },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "Email",
      credentials: { email: {}, password: {} },
      async authorize(input) {
        if (!env.NEXTAUTH_SECRET) throw Error("Authentication requires setup");
        const parsed = credentials.safeParse(input);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        limit("login:" + email, 20);
        await db();
        const u = await Users.findOne({ email });
        if (!u || !(await compare(password, u.hash))) return null;
        return { id: String(u._id), email: u.email };
      },
    }),
  ],
};
export async function viewer() {
  if (!env.NEXTAUTH_SECRET) return null;
  const session = await getServerSession(auth);
  if (!session?.user?.id) return null;
  await db();
  const u = await Users.findById(session.user.id);
  return u
    ? { id: String(u._id), email: u.email, admin: u.role === "admin" }
    : null;
}
