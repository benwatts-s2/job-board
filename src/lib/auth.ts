import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) {
          throw new Error("Admin credentials not configured");
        }

        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const emailMatch =
          (credentials.email as string).toLowerCase() ===
          adminEmail.toLowerCase();

        // Support both plain text (dev) and bcrypt hashed passwords
        let passwordMatch = false;
        if (adminPassword.startsWith("$2")) {
          passwordMatch = await bcrypt.compare(
            credentials.password as string,
            adminPassword
          );
        } else {
          passwordMatch = credentials.password === adminPassword;
        }

        if (emailMatch && passwordMatch) {
          return {
            id: "admin",
            email: adminEmail,
            name: "Admin",
          };
        }

        return null;
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.isAdmin = true;
      return token;
    },
    async session({ session, token }) {
      if (token.isAdmin) session.user.isAdmin = true;
      return session;
    },
  },
});
