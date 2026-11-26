import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import User from "./models/user.model";
import connectDb from "./lib/db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        try {
          if (
            typeof credentials?.email !== "string" ||
            typeof credentials?.password !== "string"
          ) {
            return null;
          }

          await connectDb();

          const email = credentials.email.trim().toLowerCase();
          const user = await User.findOne({ email });

          // no user, or a Google-only account without a password
          if (!user || !user.password) return null;

          const isMatch = await bcrypt.compare(credentials.password, user.password);
          if (!isMatch) return null;

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (error) {
          console.error("Authentication error:", error);
          return null;
        }
      },
    }),

    // needs AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET in .env.local
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDb();
        const email = user.email?.toLowerCase();
        if (!email) return false;

        let dbUser = await User.findOne({ email });
        if (!dbUser) {
          dbUser = await User.create({ name: user.name ?? email, email });
        }
        user.id = dbUser._id.toString();
        user.role = dbUser.role;
      }
      return true;
    },

    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.role = user.role;
      }

      // when the client calls useSession().update(), re-read the role from the DB
      if (trigger === "update" && token.id) {
        await connectDb();
        const dbUser = await User.findById(token.id);
        if (dbUser) token.role = dbUser.role;
      }

      return token;
    },

    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.name = token.name as string;
        session.user.email = token.email as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 10 * 24 * 60 * 60,
  },

  secret: process.env.AUTH_SECRET,
});